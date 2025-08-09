import {
    ethers
} from 'ethers';

export class MintingEngine {
    constructor(networkManager, logger) {
        this.network = networkManager;
        this.logger = logger;
        this.results = [];
    }

    async mintSingle(config, wallet) {
        try {
            const provider = this.network.getProvider(config.chainId);
            if (!provider) {
                throw new Error('Provider not initialized. Please set RPC URL first.');
            }

            // Create signer and contract... (existing code)
            const signer = new ethers.Wallet(wallet.privateKey, provider);
            const contract = new ethers.Contract(config.contractAddress, this.getABI(config.mintFunction), signer);

            // Build transaction
            const transaction = await this.buildTransaction(config, contract, signer);

            this.logger.info(`Minting with wallet: ${wallet.address}`);

            // Send transaction with retry logic
            const txHash = await this.sendTransactionWithRetry(signer, transaction, config.retriesPerWallet);
            this.logger.info(`Transaction sent with hash: ${txHash}`);

            // CRITICAL FIX: Properly wait for confirmation and check status
            this.logger.info('Waiting for transaction confirmation...');
            const receipt = await this.network.waitForTransaction(provider, txHash, 1);

            // CRITICAL FIX: Properly check transaction status
            const isSuccess = receipt && receipt.status === 1;
            const status = isSuccess ? 'success' : 'failed';

            this.logger.info(`Transaction confirmed: ${status.toUpperCase()}`);
            this.logger.info(`Block Number: ${receipt.blockNumber}`);
            this.logger.info(`Gas Used: ${receipt.gasUsed.toString()}`);

            if (!isSuccess) {
                this.logger.error(`Transaction REVERTED - Status: ${receipt.status}`);
            }

            const result = {
                address: wallet.address,
                network: this.network.getChainInfo(config.chainId).name,
                txHash: txHash,
                status: status, // 'success' or 'failed'
                gasUsed: receipt ? receipt.gasUsed.toString() : 'Unknown',
                blockNumber: receipt ? receipt.blockNumber : null,
                effectiveGasPrice: receipt ? receipt.effectiveGasPrice?.toString() : null,
                timestamp: new Date().toISOString(),
                revertReason: !isSuccess ? 'Contract execution reverted' : null
            };

            this.results.push(result);

            if (isSuccess) {
                this.logger.info(`✅ Mint successful: ${txHash}`);
            } else {
                this.logger.error(`❌ Mint failed - Transaction reverted: ${txHash}`);
            }

            return result;

        } catch (error) {
            const failedResult = {
                address: wallet?.address || 'Unknown',
                network: this.network.getChainInfo(config.chainId).name,
                txHash: null,
                status: 'failed',
                error: error.message,
                timestamp: new Date().toISOString(),
                revertReason: error.message
            };

            this.results.push(failedResult);
            this.logger.error(`❌ Mint failed for ${wallet?.address || 'Unknown'}: ${error.message}`);

            return failedResult;
        }
    }

    async mintMultiple(config, wallets) {
        const results = [];
        const concurrency = config.multiParallel ? config.concurrency : 1;

        // Process wallets in batches
        for (let i = 0; i < wallets.length; i += concurrency) {
            const batch = wallets.slice(i, i + concurrency);

            const batchPromises = batch.map(async (wallet) => {
                try {
                    // Add delay between transactions
                    if (i > 0) {
                        await this.delay(config.delayBetweenTx);
                    }

                    return await this.mintSingle(config, wallet);
                } catch (error) {
                    this.logger.error(`Batch mint failed for ${wallet.address}: ${error.message}`);
                    return {
                        address: wallet.address,
                        network: this.network.getChainInfo(config.chainId).name,
                        txHash: null,
                        status: 'failed',
                        error: error.message,
                        timestamp: new Date().toISOString()
                    };
                }
            });

            const batchResults = await Promise.allSettled(batchPromises);
            results.push(...batchResults.map(r => r.value || r.reason));

            this.logger.info(`Completed batch ${Math.floor(i / concurrency) + 1}/${Math.ceil(wallets.length / concurrency)}`);
        }

        return results;
    }

    async buildTransaction(config, contract, signer) {
        try {
            // Validate signer
            if (!signer || !signer.provider) {
                throw new Error('Invalid signer or provider not connected');
            }

            // Get gas data with better error handling
            const gasData = await this.network.getCurrentGasPrice(
                signer.provider,
                config.eip1559,
                config.chainId
            );

            // Parse function signature and build transaction
            const functionName = this.parseFunctionName(config.mintFunction);
            const args = this.parseFunctionArgs(config.mintFunction, config);

            this.logger.info(`Building transaction for function: ${functionName} with args: ${JSON.stringify(args)}`);

            let transaction = {
                to: config.contractAddress,
                data: contract.interface.encodeFunctionData(functionName, args),
                gasLimit: BigInt(config.gasLimit)
            };

            // Add payment if required
            if (config.mintPrice && config.mintPrice !== '0.0') {
                const value = ethers.parseEther(config.mintPrice.toString());
                transaction.value = value;
                this.logger.info(`Adding payment: ${config.mintPrice} ETH`);
            }

            // Set gas parameters
            if (config.eip1559 && gasData.maxFeePerGas && gasData.maxPriorityFeePerGas) {
                transaction.maxFeePerGas = config.maxFeePerGas === 'auto' ?
                    gasData.maxFeePerGas :
                    ethers.parseUnits(config.maxFeePerGas.toString(), 'gwei');

                transaction.maxPriorityFeePerGas = config.maxPriorityFee === 'auto' ?
                    gasData.maxPriorityFeePerGas :
                    ethers.parseUnits(config.maxPriorityFee.toString(), 'gwei');

                this.logger.info(`Using EIP-1559: maxFee=${ethers.formatUnits(transaction.maxFeePerGas, 'gwei')} gwei, priority=${ethers.formatUnits(transaction.maxPriorityFeePerGas, 'gwei')} gwei`);
            } else {
                transaction.gasPrice = gasData.gasPrice;
                this.logger.info(`Using legacy gas price: ${ethers.formatUnits(transaction.gasPrice, 'gwei')} gwei`);
            }

            // Apply gas booster
            if (config.gasBooster && config.gasBooster !== 1) {
                if (transaction.maxFeePerGas) {
                    transaction.maxFeePerGas = BigInt(Math.floor(Number(transaction.maxFeePerGas) * config.gasBooster));
                }
                if (transaction.gasPrice) {
                    transaction.gasPrice = BigInt(Math.floor(Number(transaction.gasPrice) * config.gasBooster));
                }
                this.logger.info(`Applied gas booster: ${config.gasBooster}x`);
            }

            return transaction;
        } catch (error) {
            this.logger.error(`Failed to build transaction: ${error.message}`);
            throw error;
        }
    }

    async sendTransactionWithRetry(signer, transaction, maxRetries = 3) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                this.logger.info(`Transaction attempt ${attempt}/${maxRetries}`);

                // Validate signer before sending
                if (!signer || typeof signer.sendTransaction !== 'function') {
                    throw new Error('Invalid signer: sendTransaction method not available');
                }

                // Get latest nonce to avoid conflicts
                const nonce = await signer.getNonce();
                transaction.nonce = nonce;

                // Send transaction
                const tx = await signer.sendTransaction(transaction);
                this.logger.info(`Transaction sent successfully: ${tx.hash}`);
                return tx.hash;

            } catch (error) {
                this.logger.warn(`Transaction attempt ${attempt} failed: ${error.message}`);

                // Check if this is a non-retryable error
                if (this.isNonRetryableError(error) || attempt === maxRetries) {
                    throw error;
                }

                // Wait before retry with exponential backoff
                const backoffDelay = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
                this.logger.info(`Waiting ${backoffDelay}ms before retry...`);
                await this.delay(backoffDelay);
            }
        }
    }

    isNonRetryableError(error) {
        const nonRetryablePatterns = [
            'insufficient funds',
            'nonce too low',
            'already known',
            'replacement transaction underpriced',
            'execution reverted',
            'invalid address',
            'contract not found',
            'invalid private key'
        ];

        const errorMessage = error.message.toLowerCase();
        return nonRetryablePatterns.some(pattern => errorMessage.includes(pattern));
    }

    parseFunctionName(signature) {
        return signature.split('(')[0];
    }

    parseFunctionArgs(signature, config) {
        const args = [];
        const match = signature.match(/\((.*)\)/);

        if (match && match[1]) {
            const params = match[1].split(',').map(p => p.trim());

            for (const param of params) {
                if (param.includes('uint256')) {
                    args.push(BigInt(config.mintAmount));
                } else if (param.includes('address')) {
                    args.push(config.contractAddress); // or recipient address
                }
                // Add more parameter types as needed
            }
        }

        return args;
    }

    getABI(functionSignature) {
        // Generate minimal ABI based on function signature
        const functionName = this.parseFunctionName(functionSignature);
        const match = functionSignature.match(/\((.*)\)/);
        const inputs = [];

        if (match && match[1]) {
            const params = match[1].split(',').map(p => p.trim());
            params.forEach((param, index) => {
                if (param.includes('uint256')) {
                    inputs.push({
                        name: `param${index}`,
                        type: 'uint256'
                    });
                } else if (param.includes('address')) {
                    inputs.push({
                        name: `param${index}`,
                        type: 'address'
                    });
                }
                // Add more types as needed
            });
        }

        return [{
            name: functionName,
            type: 'function',
            inputs: inputs,
            outputs: [],
            stateMutability: 'payable'
        }];
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async saveResults(filename = 'result.txt') {
        try {
            const fs = await import('fs/promises');

            // Create CSV format
            const header = 'Address,Network,TxHash,Status,GasUsed,Timestamp,Error\n';
            const rows = this.results.map(r =>
                `${r.address},${r.network},${r.txHash || ''},${r.status},${r.gasUsed || ''},${r.timestamp},${r.error || ''}`
            ).join('\n');

            await fs.writeFile(filename, header + rows);
            this.logger.info(`Results saved to ${filename}`);
        } catch (error) {
            this.logger.error(`Failed to save results: ${error.message}`);
        }
    }

    getResults() {
        return this.results;
    }

    clearResults() {
        this.results = [];
    }
}