# NFT Mint Tools Bot - Technical Specification

## Overview
Command-Line Interface (CLI) application for automated NFT minting on multiple blockchain networks. Designed for legitimate use on user-owned contracts with comprehensive security and compliance features.

## Core Features

### 1. Interactive CLI Menu System
- Arrow key navigation or numeric selection
- Real-time configuration display
- Menu options:
  1. Set Contract Address
  2. Set Mint Function Signature
  3. Set Mint Price & Amount
  4. Set RPC & Gas Booster
  5. Manage Wallets
  6. Single Wallet Mint
  7. Multi-Wallet Mint
  8. Save/Load Configuration
  9. View Logs
  10. Exit

### 2. Multi-Chain Support
- **Primary**: EVM-compatible chains (Ethereum, Polygon, BSC, Arbitrum, Optimism)
- **Testnet Support**: Goerli, Sepolia, Mumbai, BSC Testnet
- Configurable RPC endpoints with fallback pools
- Chain-specific gas optimization

### 3. Configuration Management
```javascript
{
  rpcUrl: "https://mainnet.infura.io/v3/YOUR_KEY",
  contractAddress: "0x...",
  mintFunction: "freemint()",
  mintAmount: 1,
  mintPrice: "0.0",
  gasLimit: 21000,
  eip1559: true,
  maxFeePerGas: "auto", // or manual value in gwei
  maxPriorityFee: "auto",
  retriesPerWallet: 3,
  multiParallel: true,
  concurrency: 2,
  gasBooster: 1.1
}
```

### 4. Wallet Management
- **Single Mode**: `.env` file with encrypted storage
- **Multi Mode**: `wallets.txt` with encryption support
- In-memory handling of sensitive data
- Optional passphrase-based encryption for disk storage

### 5. Security & Compliance
- Owner verification prompts before minting
- Rate limiting and throttling
- Audit logging (no sensitive data in logs)
- Private key encryption
- Testnet testing requirements

### 6. Transaction Handling
- EIP-1559 gas estimation
- Retry logic with exponential backoff
- Parallel processing with concurrency limits
- Transaction status monitoring
- Result export to `result.txt`

## Architecture

### Directory Structure
```
nft-mint-bot/
├── src/
│   ├── core/
│   │   ├── config.js       # Configuration management
│   │   ├── wallet.js       # Wallet operations
│   │   ├── network.js      # Network/RPC handling
│   │   └── minting.js      # Minting engine
│   ├── cli/
│   │   ├── menu.js         # Interactive CLI
│   │   └── prompts.js      # User input handling
│   ├── utils/
│   │   ├── crypto.js       # Encryption utilities
│   │   ├── logger.js       # Logging system
│   │   └── validator.js    # Input validation
│   └── index.js            # Main entry point
├── config/
│   ├── chains.js           # Chain configurations
│   └── defaults.js         # Default settings
├── tests/
├── examples/
│   ├── .env.example
│   ├── wallets.txt.example
│   └── config.json.example
├── package.json
└── README.md
```

### Technology Stack
- **Runtime**: Node.js 18+ with ES modules
- **Blockchain**: ethers.js v6
- **CLI**: inquirer.js for interactive menus
- **Encryption**: node:crypto for AES encryption
- **Logging**: winston for structured logging
- **Testing**: jest for unit tests

### Flow Diagram
```
Start CLI → Load Config → Display Menu → User Selection
    ↓
Configuration/Wallet Management → Validation → Confirmation
    ↓
Minting Process → Parallel Execution → Retry Logic → Results
    ↓
Export Results → Logging → End
```

## Security Considerations

### Data Protection
- Private keys never stored in plaintext
- Memory cleanup after operations
- Encrypted configuration files
- Secure random number generation

### Rate Limiting
- Configurable delays between transactions
- RPC endpoint rate limiting
- Concurrent transaction limits
- Gas price optimization

### Compliance Features
- Contract ownership verification
- User consent prompts
- Audit trail logging
- Testnet validation requirements

## Error Handling
- Network connection failures
- Invalid contract addresses
- Insufficient funds
- Gas estimation errors
- RPC rate limits
- Transaction failures

## Extensibility
- Modular chain support
- Pluggable function signatures
- Configurable retry strategies
- Custom gas estimation
- Third-party integration hooks

## Performance Targets
- Support for 100+ wallets in multi-mode
- Concurrent processing (2-10 parallel transactions)
- Memory usage < 100MB for typical operations
- Response time < 2s for menu navigation

## Legal & Ethical Compliance
- Explicit ownership verification
- Usage agreement prompts
- Anti-abuse measures
- Legal disclaimer integration
- Responsible disclosure guidelines