import { baseSepolia } from 'viem/chains';

export const CONTRACT_ADDRESS = '0x6fa093a6659abc336cb0dabed574ee57fba9430f' as const;

export const CONTRACT_ABI = [
	{
		inputs: [
			{ name: 'to', type: 'address' },
			{ name: 'amount', type: 'uint256' }
		],
		name: 'mintTo',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function'
	}
] as const;

export const chain = baseSepolia;

export const BASESCAN_URL = 'https://sepolia.basescan.org';
