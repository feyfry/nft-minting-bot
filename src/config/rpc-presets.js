// src/config/rpc-presets.js
export const RPC_PRESETS = {
    // Ethereum Networks
    1: {
        name: 'Ethereum Mainnet',
        currency: 'ETH',
        rpcs: [
            'https://mainnet.infura.io/v3/YOUR_KEY',
            'https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY',
            'https://ethereum.publicnode.com',
            'https://rpc.ankr.com/eth'
        ],
        gasConfig: {
            defaultGasPrice: '30000000000', // 30 gwei
            gasBooster: 1.2,
            eip1559: true
        }
    },

    5: {
        name: 'Goerli Testnet',
        currency: 'ETH',
        rpcs: [
            'https://goerli.infura.io/v3/YOUR_KEY',
            'https://eth-goerli.g.alchemy.com/v2/YOUR_KEY',
            'https://ethereum-goerli.publicnode.com',
            'https://rpc.ankr.com/eth_goerli'
        ],
        gasConfig: {
            defaultGasPrice: '10000000000', // 10 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    11155111: {
        name: 'Sepolia Testnet',
        currency: 'ETH',
        rpcs: [
            'https://sepolia.infura.io/v3/YOUR_KEY',
            'https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY',
            'https://ethereum-sepolia.publicnode.com',
            'https://rpc.ankr.com/eth_sepolia'
        ],
        gasConfig: {
            defaultGasPrice: '10000000000', // 10 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    // Polygon Networks
    137: {
        name: 'Polygon Mainnet',
        currency: 'MATIC',
        rpcs: [
            'https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY',
            'https://polygon.llamarpc.com',
            'https://polygon.rpc.blxrbdn.com',
            'https://rpc.ankr.com/polygon'
        ],
        gasConfig: {
            defaultGasPrice: '40000000000', // 40 gwei
            gasBooster: 1.2,
            eip1559: true
        }
    },

    80001: {
        name: 'Mumbai Testnet',
        currency: 'MATIC',
        rpcs: [
            'https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY',
            'https://polygon-testnet.public.blastapi.io',
            'https://rpc.ankr.com/polygon_mumbai'
        ],
        gasConfig: {
            defaultGasPrice: '10000000000', // 10 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    // BSC Networks
    56: {
        name: 'BSC Mainnet',
        currency: 'BNB',
        rpcs: [
            'https://bsc-dataseed.binance.org/',
            'https://bsc-dataseed1.defibit.io/',
            'https://bsc.publicnode.com',
            'https://rpc.ankr.com/bsc'
        ],
        gasConfig: {
            defaultGasPrice: '5000000000', // 5 gwei
            gasBooster: 1.1,
            eip1559: false
        }
    },

    97: {
        name: 'BSC Testnet',
        currency: 'BNB',
        rpcs: [
            'https://data-seed-prebsc-1-s1.binance.org:8545/',
            'https://data-seed-prebsc-2-s1.binance.org:8545/',
            'https://bsc-testnet.publicnode.com'
        ],
        gasConfig: {
            defaultGasPrice: '10000000000', // 10 gwei
            gasBooster: 1.1,
            eip1559: false
        }
    },

    // Monad Testnet (Special case)
    10143: {
        name: 'Monad Testnet',
        currency: 'MON',
        rpcs: [
            'https://monad-testnet.g.alchemy.com/v2/YOUR_KEY',
            'https://rpc.testnet.monad.xyz', // If exists
        ],
        gasConfig: {
            defaultGasPrice: '100000000000', // 100 gwei (high for Monad)
            gasBooster: 2.0, // Higher booster for Monad
            eip1559: false // Monad might not support EIP-1559
        }
    },

    // Base Networks
    8453: {
        name: 'Base Mainnet',
        currency: 'ETH',
        rpcs: [
            'https://base-mainnet.g.alchemy.com/v2/YOUR_KEY',
            'https://mainnet.base.org',
            'https://base.publicnode.com'
        ],
        gasConfig: {
            defaultGasPrice: '1000000000', // 1 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    84532: {
        name: 'Base Sepolia',
        currency: 'ETH',
        rpcs: [
            'https://base-sepolia.g.alchemy.com/v2/YOUR_KEY',
            'https://sepolia.base.org'
        ],
        gasConfig: {
            defaultGasPrice: '1000000000', // 1 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    // Arbitrum Networks
    42161: {
        name: 'Arbitrum One',
        currency: 'ETH',
        rpcs: [
            'https://arb-mainnet.g.alchemy.com/v2/YOUR_KEY',
            'https://arbitrum.publicnode.com',
            'https://rpc.ankr.com/arbitrum'
        ],
        gasConfig: {
            defaultGasPrice: '100000000', // 0.1 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    },

    421614: {
        name: 'Arbitrum Sepolia',
        currency: 'ETH',
        rpcs: [
            'https://arb-sepolia.g.alchemy.com/v2/YOUR_KEY',
            'https://sepolia-rollup.arbitrum.io/rpc'
        ],
        gasConfig: {
            defaultGasPrice: '100000000', // 0.1 gwei
            gasBooster: 1.1,
            eip1559: true
        }
    }
};

// Helper function to get RPC presets
export function getRPCPresets(chainId) {
    return RPC_PRESETS[chainId] || null;
}

// Helper function to get gas config for chain
export function getGasConfig(chainId) {
    const preset = RPC_PRESETS[chainId];
    return preset ? preset.gasConfig : {
        defaultGasPrice: '20000000000', // 20 gwei fallback
        gasBooster: 1.2,
        eip1559: true
    };
}

// Helper function to replace API key placeholder
export function formatRPCUrl(rpcTemplate, apiKey) {
    return rpcTemplate.replace('YOUR_KEY', apiKey);
}