import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createPublicClient, http, formatEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { chain } from '$lib/contract';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async () => {
	try {
		const privateKey = env.PRIVATE_KEY;
		const rpcUrl = env.RPC_URL;

		if (!privateKey || !rpcUrl) {
			return json({ error: 'Server not configured' }, { status: 500 });
		}

		const formattedPrivateKey = privateKey.startsWith('0x')
			? (privateKey as `0x${string}`)
			: (`0x${privateKey}` as `0x${string}`);

		const account = privateKeyToAccount(formattedPrivateKey);

		const publicClient = createPublicClient({
			chain,
			transport: http(rpcUrl)
		});

		const balance = await publicClient.getBalance({ address: account.address });

		return json({
			address: account.address,
			balance: formatEther(balance)
		});
	} catch (error) {
		console.error('Operator info error:', error);
		return json({ error: 'Failed to fetch operator info' }, { status: 500 });
	}
};
