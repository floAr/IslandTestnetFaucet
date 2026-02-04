import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createWalletClient, createPublicClient, http, isAddress, parseUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { CONTRACT_ADDRESS, CONTRACT_ABI, chain } from '$lib/contract';
import { env } from '$env/dynamic/private';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { address, amount } = await request.json();

		// Validate address
		if (!address || typeof address !== 'string') {
			return json({ error: 'Address is required' }, { status: 400 });
		}

		if (!isAddress(address)) {
			return json({ error: 'Invalid Ethereum address' }, { status: 400 });
		}

		// Validate amount
		const parsedAmount = Number(amount);
		if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > 10000) {
			return json({ error: 'Amount must be between 1 and 10000' }, { status: 400 });
		}

		// Get environment variables
		const privateKey = env.PRIVATE_KEY;
		const rpcUrl = env.RPC_URL;

		if (!privateKey) {
			console.error('PRIVATE_KEY not configured');
			return json({ error: 'Server configuration error' }, { status: 500 });
		}

		if (!rpcUrl) {
			console.error('RPC_URL not configured');
			return json({ error: 'Server configuration error' }, { status: 500 });
		}

		// Ensure private key has 0x prefix
		const formattedPrivateKey = privateKey.startsWith('0x')
			? (privateKey as `0x${string}`)
			: (`0x${privateKey}` as `0x${string}`);

		// Create account from private key
		const account = privateKeyToAccount(formattedPrivateKey);

		// Create clients
		const publicClient = createPublicClient({
			chain,
			transport: http(rpcUrl)
		});

		const walletClient = createWalletClient({
			account,
			chain,
			transport: http(rpcUrl)
		});

		// Convert amount to wei (assuming 18 decimals)
		const amountInWei = parseUnits(parsedAmount.toString(), 18);

		// Simulate the transaction first to catch errors
		await publicClient.simulateContract({
			address: CONTRACT_ADDRESS,
			abi: CONTRACT_ABI,
			functionName: 'mintTo',
			args: [address as `0x${string}`, amountInWei],
			account
		});

		// Send transaction
		const hash = await walletClient.writeContract({
			address: CONTRACT_ADDRESS,
			abi: CONTRACT_ABI,
			functionName: 'mintTo',
			args: [address as `0x${string}`, amountInWei]
		});

		return json({ hash });
	} catch (error) {
		console.error('Mint error:', error);

		// Extract meaningful error message
		let errorMessage = 'Transaction failed';
		if (error instanceof Error) {
			if (error.message.includes('insufficient funds')) {
				errorMessage = 'Faucet wallet has insufficient funds for gas';
			} else if (error.message.includes('nonce')) {
				errorMessage = 'Transaction nonce error, please try again';
			} else {
				errorMessage = error.message.slice(0, 200);
			}
		}

		return json({ error: errorMessage }, { status: 500 });
	}
};
