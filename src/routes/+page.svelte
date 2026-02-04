<script lang="ts">
	import { onMount } from 'svelte';
	import { BASESCAN_URL } from '$lib/contract';

	let address = '';
	let amount = '100';
	let status: 'idle' | 'pending' | 'success' | 'error' = 'idle';
	let txHash = '';
	let errorMessage = '';

	let operatorAddress = '';
	let operatorBalance = '';

	onMount(async () => {
		try {
			const response = await fetch('/api/operator');
			if (response.ok) {
				const data = await response.json();
				operatorAddress = data.address;
				operatorBalance = data.balance;
			}
		} catch (err) {
			console.error('Failed to fetch operator info:', err);
		}
	});

	async function handleClaim() {
		if (!address.trim()) {
			errorMessage = 'Please enter an address';
			status = 'error';
			return;
		}

		status = 'pending';
		errorMessage = '';
		txHash = '';

		try {
			const response = await fetch('/api/mint', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					address: address.trim(),
					amount: Number(amount)
				})
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || 'Request failed');
			}

			txHash = data.hash;
			status = 'success';
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'An error occurred';
			status = 'error';
		}
	}
</script>

<svelte:head>
	<title>Testnet Island Faucet</title>
	<meta name="description" content="Claim testnet tokens on Base Sepolia" />
</svelte:head>

<main class="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4">
	<div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md shadow-2xl border border-white/20">
		<div class="text-center mb-8">
			<h1 class="text-3xl font-bold text-white mb-2">Testnet Island Faucet</h1>
			<p class="text-blue-200 text-sm">Claim tokens on Base Sepolia</p>
		</div>

		<div class="space-y-6">
			<div>
				<label for="address" class="block text-sm font-medium text-blue-200 mb-2">
					Recipient Address
				</label>
				<input
					id="address"
					type="text"
					bind:value={address}
					placeholder="0x..."
					disabled={status === 'pending'}
					class="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent disabled:opacity-50 font-mono text-sm"
				/>
			</div>

			<div>
				<label for="amount" class="block text-sm font-medium text-blue-200 mb-2">
					Amount
				</label>
				<input
					id="amount"
					type="number"
					bind:value={amount}
					min="1"
					max="10000"
					disabled={status === 'pending'}
					class="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent disabled:opacity-50"
				/>
			</div>

			<button
				on:click={handleClaim}
				disabled={status === 'pending'}
				class="w-full py-3 px-4 rounded-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
			>
				{#if status === 'pending'}
					<span class="flex items-center justify-center gap-2">
						<svg class="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
							<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
						</svg>
						Processing...
					</span>
				{:else}
					Claim Tokens
				{/if}
			</button>

			{#if status === 'success' && txHash}
				<div class="p-4 rounded-lg bg-green-500/20 border border-green-500/30">
					<p class="text-green-300 text-sm font-medium mb-2">Transaction submitted!</p>
					<a
						href="{BASESCAN_URL}/tx/{txHash}"
						target="_blank"
						rel="noopener noreferrer"
						class="text-green-200 text-xs font-mono break-all hover:text-green-100 underline"
					>
						{txHash}
					</a>
				</div>
			{/if}

			{#if status === 'error' && errorMessage}
				<div class="p-4 rounded-lg bg-red-500/20 border border-red-500/30">
					<p class="text-red-300 text-sm">{errorMessage}</p>
				</div>
			{/if}
		</div>

		<div class="mt-8 pt-6 border-t border-white/10 space-y-3">
			{#if operatorAddress}
				<div class="text-center">
					<p class="text-white/50 text-xs mb-1">Operator</p>
					<a
						href="{BASESCAN_URL}/address/{operatorAddress}"
						target="_blank"
						rel="noopener noreferrer"
						class="text-blue-300 text-xs font-mono hover:text-blue-200 underline"
					>
						{operatorAddress.slice(0, 6)}...{operatorAddress.slice(-4)}
					</a>
				</div>
				<div class="text-center">
					<p class="text-white/50 text-xs mb-1">Gas Balance</p>
					<p class="text-white text-sm font-medium">
						{Number(operatorBalance).toFixed(4)} ETH
					</p>
				</div>
			{/if}
			<p class="text-white/50 text-xs text-center">
				Network: Base Sepolia
			</p>
		</div>
	</div>
</main>
