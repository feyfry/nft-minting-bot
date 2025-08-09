// src/core/network.js - Enhanced Version
import {
    ethers
} from 'ethers';
import {
    getRPCPresets,
    getGasConfig
} from '../config/rpc-presets.js';

export class NetworkManager {
    constructor(logger) {
        this.logger = logger;
        this.providers = new Map();
        this.chains = {
            1: {
                name: 'Ethereum Mainnet',
                currency: 'ETH'
            },
            5: {
                name: 'Goerli Testnet',
                currency: 'ETH'
            },
            11155111: {
                name: 'Sepolia Testnet',
                currency: 'ETH'
            },
            137: {
                name: 'Polygon Mainnet',
                currency: 'MATIC'
            },
            80001: {
                name: 'Mumbai Testnet',
                currency: 'MATIC'
            },
            56: {
                name: 'BSC Mainnet',
                currency: 'BNB'
            },
            97: {
                name: 'BSC Testnet',
                currency: 'BNB'
            },
            42161: {
                name: 'Arbitrum One',
                currency: 'ETH'
            },
            421614: {
                name: 'Arbitrum Sepolia',
                currency: 'ETH'
            },
            10: {
                name: 'Optimism',
                currency: 'ETH'
            },
            11155420: {
                name: 'Optimism Sepolia',
                currency: 'ETH'
            },
            43114: {
                name: 'Avalanche C-Chain',
                currency: 'AVAX'
            },
            43113: {
                name: 'Avalanche Fuji',
                currency: 'AVAX'
            },
            250: {
                name: 'Fantom Opera',
                currency: 'FTM'
            },
            4002: {
                name: 'Fantom Testnet',
                currency: 'FTM'
            },
            25: {
                name: 'Cronos Mainnet',
                currency: 'CRO'
            },
            338: {
                name: 'Cronos Testnet',
                currency: 'CRO'
            },
            1313161554: {
                name: 'Aurora Mainnet',
                currency: 'ETH'
            },
            1313161555: {
                name: 'Aurora Testnet',
                currency: 'ETH'
            },
            10143: {
                name: 'Monad Testnet',
                currency: 'MON'
            },
            8453: {
                name: 'Base Mainnet',
                currency: 'ETH'
            },
            84532: {
                name: 'Base Sepolia',
                currency: 'ETH'
            }
        };
    }

    async createProvider(rpcUrl, chainId) {
        try {
            this.logger.info(`Attempting to connect to ${rpcUrl} (Chain ID: ${chainId})`);

            // Create provider with timeout configuration
            const provider = new ethers.JsonRpcProvider(rpcUrl, {
                chainId: chainId,
                name: this.chains[chainId]?.name || 'Unknown Chain'
            });

            // Set timeout for requests
            provider.pollingInterval = 4000;

            // Test connection with timeout
            const networkPromise = provider.getNetwork();
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Connection timeout')), 10000)
            );

            const network = await Promise.race([networkPromise, timeoutPromise]);

            // Verify chain ID matches (with some tolerance for testnets)
            if (Number(network.chainId) !== chainId) {
                this.logger.warn(`Chain ID mismatch. Expected: ${chainId}, Got: ${Number(network.chainId)}`);
                // Don't throw error for testnets, just warn
            }

            // Test basic functionality
            await provider.getBlockNumber();

            this.providers.set(chainId, provider);
            this.logger.info(`Successfully connected to ${this.chains[chainId]?.name || 'Chain ' + chainId}`);

            return provider;
        } catch (error) {
            this.logger.error(`Failed to connect to RPC: ${error.message}`);
            throw new Error(`Failed to connect to RPC: ${error.message}`);
        }
    }

    getProvider(chainId) {
        return this.providers.get(chainId);
    }

    async estimateGas(provider, transaction) {
        try {
            return await provider.estimateGas(transaction);
        } catch (error) {
            this.logger.warn(`Gas estimation failed: ${error.message}`);
            return BigInt(100000); // Fallback gas limit
        }
    }

    async getCurrentGasPrice(provider, useEIP1559 = true, chainId = null) {
        try {
            // Get chain-specific gas config
            const gasConfig = chainId ? getGasConfig(chainId) : null;

            if (useEIP1559 && (!gasConfig || gasConfig.eip1559 !== false)) {
                // Try to get EIP-1559 fee data first
                try {
                    const feeData = await provider.getFeeData();
                    if (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas) {
                        this.logger.info(`Got EIP-1559 gas data: maxFee=${ethers.formatUnits(feeData.maxFeePerGas, 'gwei')} gwei`);
                        return {
                            maxFeePerGas: feeData.maxFeePerGas,
                            maxPriorityFeePerGas: feeData.maxPriorityFeePerGas,
                            gasPrice: feeData.gasPrice
                        };
                    }
                } catch (eip1559Error) {
                    this.logger.warn(`EIP-1559 not supported, falling back to legacy gas pricing: ${eip1559Error.message}`);
                }
            }

            // Fallback to legacy gas pricing
            try {
                const gasPrice = await provider.getGasPrice();
                this.logger.info(`Got legacy gas price: ${ethers.formatUnits(gasPrice, 'gwei')} gwei`);
                return {
                    gasPrice
                };
            } catch (legacyError) {
                this.logger.warn(`Legacy gas pricing failed, using chain defaults: ${legacyError.message}`);

                // Use chain-specific defaults or fallback
                const defaultGasPrice = gasConfig ?
                    BigInt(gasConfig.defaultGasPrice) :
                    BigInt(20000000000); // 20 gwei fallback

                this.logger.info(`Using default gas price for chain ${chainId}: ${ethers.formatUnits(defaultGasPrice, 'gwei')} gwei`);

                return useEIP1559 && gasConfig?.eip1559 !== false ?
                    {
                        maxFeePerGas: defaultGasPrice * BigInt(2),
                        maxPriorityFeePerGas: defaultGasPrice / BigInt(10),
                        gasPrice: defaultGasPrice
                    } :
                    {
                        gasPrice: defaultGasPrice
                    };
            }
        } catch (error) {
            this.logger.warn(`All gas price estimation methods failed: ${error.message}`);

            // Chain-specific emergency fallbacks
            let emergencyGasPrice;
            if (chainId === 10143) { // Monad testnet
                emergencyGasPrice = BigInt(100000000000); // 100 gwei for Monad
            } else if (chainId === 137) { // Polygon
                emergencyGasPrice = BigInt(40000000000); // 40 gwei for Polygon
            } else {
                emergencyGasPrice = BigInt(20000000000); // 20 gwei default
            }

            this.logger.info(`Using emergency gas price: ${ethers.formatUnits(emergencyGasPrice, 'gwei')} gwei`);

            return useEIP1559 ?
                {
                    maxFeePerGas: emergencyGasPrice * BigInt(2),
                    maxPriorityFeePerGas: emergencyGasPrice / BigInt(10),
                    gasPrice: emergencyGasPrice
                } :
                {
                    gasPrice: emergencyGasPrice
                };
        }
    }

    async waitForTransaction(provider, txHash, confirmations = 1) {
        try {
            this.logger.info(`Waiting for transaction ${txHash} with ${confirmations} confirmations...`);

            // Wait for transaction with timeout
            const receipt = await Promise.race([
                provider.waitForTransaction(txHash, confirmations),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Transaction timeout')), 60000) // 60 second timeout
                )
            ]);

            if (!receipt) {
                throw new Error('Transaction receipt not found');
            }

            this.logger.info(`Transaction confirmed in block ${receipt.blockNumber}`);
            return receipt;

        } catch (error) {
            this.logger.error(`Transaction wait failed: ${error.message}`);
            throw new Error(`Transaction failed: ${error.message}`);
        }
    }

    getChainInfo(chainId) {
        return this.chains[chainId] || {
            name: 'Unknown Chain',
            currency: 'ETH'
        };
    }

    // New method: Get available RPC endpoints for a chain
    getAvailableRPCs(chainId) {
        const preset = getRPCPresets(chainId);
        return preset ? preset.rpcs : [];
    }

    // New method: Get recommended gas settings for a chain
    getRecommendedGasSettings(chainId) {
        const gasConfig = getGasConfig(chainId);
        return {
            gasPrice: gasConfig.defaultGasPrice,
            gasBooster: gasConfig.gasBooster,
            eip1559: gasConfig.eip1559
        };
    }
}