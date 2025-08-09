# NFT Mint Tools Bot - Documentation

## 📋 Table of Contents
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Example Files](#example-files)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Legal Disclaimer](#legal-disclaimer)

## 🚀 Installation

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn package manager
- A web3 wallet with private keys
- RPC endpoint access (Infura, Alchemy, etc.)

### Setup
```bash
# Clone or download the project
git clone <repository-url>
cd nft-mint-bot

# Install dependencies
npm install

# Create necessary directories
mkdir logs config

# Copy example files
cp examples/.env.example .env
cp examples/wallets.txt.example wallets.txt
cp examples/config.json.example config/user-config.json

# Make executable (Linux/Mac)
chmod +x src/index.js
```

## ⚙️ Configuration

### 1. Environment Variables (.env)
Create a `.env` file in the project root:

```bash
# Single wallet configuration
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Optional: Encryption password for wallet storage
WALLET_PASSWORD=your-secure-password-here

# RPC Configuration (optional - can be set via CLI)
DEFAULT_RPC_URL=https://mainnet.infura.io/v3/YOUR_API_KEY
DEFAULT_CHAIN_ID=1
```

### 2. Multiple Wallets (wallets.txt)
Format for `wallets.txt`:

```txt
# Lines starting with # are comments
# Format: private_key:label (label is optional)

0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef:Main Wallet
0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890:Secondary Wallet
0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba:Backup Wallet

# You can also use just the private key without a label
0xfedcba0987654321fedcba0987654321fedcba0987654321fedcba0987654321
```

### 3. Chain Configuration
Supported chains are configured in `config/chains.js`. Default supported chains:

| Chain | Chain ID | Name | Currency |
|-------|----------|------|----------|
| Ethereum | 1 | Ethereum Mainnet | ETH |
| Goerli | 5 | Goerli Testnet | ETH |
| Sepolia | 11155111 | Sepolia Testnet | ETH |
| Polygon | 137 | Polygon Mainnet | MATIC |
| Mumbai | 80001 | Mumbai Testnet | MATIC |
| BSC | 56 | BSC Mainnet | BNB |
| BSC Testnet | 97 | BSC Testnet | BNB |

## 🎮 Usage

### Starting the Application
```bash
# Using npm
npm start

# Using node directly
node src/index.js

# If installed globally
nft-mint-bot
```

### CLI Menu Navigation
The application provides an interactive CLI menu with the following options:

1. **Set Contract Address** - Configure the NFT contract address
2. **Set Mint Function Signature** - Define the minting function (e.g., `mint()`, `freemint()`, `mint(uint256)`)
3. **Set Mint Price & Amount** - Configure mint cost and quantity
4. **Set RPC & Gas Booster** - Network and gas settings
5. **Manage Wallets** - View and test wallet configurations
6. **Mint (Single Wallet)** - Mint using wallet from .env
7. **Mint (Multi-Wallet)** - Mint using wallets from wallets.txt
8. **Save Configuration** - Save current settings (with optional encryption)
9. **Load Configuration** - Load previously saved settings
10. **View Logs** - Check application logs
11. **Exit** - Close the application

### Example Mint Function Signatures
```javascript
// Free mint (no parameters)
freemint()

// Mint with quantity
mint(uint256)

// Mint with quantity and recipient
mint(uint256,address)

// Mint to specific address
mintTo(address)

// Public mint with payment
publicMint(uint256)
```

### Configuration Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| RPC URL | Blockchain node endpoint | `https://mainnet.infura.io/v3/YOUR_KEY` |
| Contract Address | NFT contract address | `0x1234...abcd` |
| Mint Function | Function signature | `mint(uint256)` |
| Mint Amount | Number of NFTs to mint | `1` |
| Mint Price | Cost per NFT (in ETH) | `0.01` |
| Gas Limit | Maximum gas for transaction | `100000` |
| EIP-1559 | Use modern gas pricing | `true/false` |
| Max Fee Per Gas | Maximum gas fee (gwei) | `auto` or `20` |
| Max Priority Fee | Priority fee (gwei) | `auto` or `2` |
| Retries/Wallet | Retry attempts per wallet | `3` |
| Multi Parallel | Enable concurrent minting | `true/false` |
| Concurrency | Parallel transaction limit | `2` |
| Gas Booster | Gas price multiplier | `1.1` |

## 📁 Example Files

### .env.example
```bash
# Main wallet private key (required for single wallet minting)
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef

# Optional encryption password
WALLET_PASSWORD=mySecurePassword123

# Default RPC settings (optional)
DEFAULT_RPC_URL=https://goerli.infura.io/v3/YOUR_API_KEY
DEFAULT_CHAIN_ID=5

# Logging level (optional)
LOG_LEVEL=info
```

### wallets.txt.example
```txt
# NFT Mint Tools Bot - Wallet Configuration
# Format: private_key:wallet_label
# Lines starting with # are ignored

# Example wallets (REPLACE WITH YOUR OWN!)
0x1111111111111111111111111111111111111111111111111111111111111111:Wallet 1
0x2222222222222222222222222222222222222222222222222222222222222222:Wallet 2
0x3333333333333333333333333333333333333333333333333333333333333333:Wallet 3

# You can also use private keys without labels
0x4444444444444444444444444444444444444444444444444444444444444444

# Maximum recommended: 100 wallets for optimal performance
```

### config.json.example
```json
{
  "rpcUrl": "https://goerli.infura.io/v3/YOUR_API_KEY",
  "contractAddress": "0x1234567890123456789012345678901234567890",
  "mintFunction": "freemint()",
  "mintAmount": 1,
  "mintPrice": "0.0",
  "gasLimit": 100000,
  "eip1559": true,
  "maxFeePerGas": "auto",
  "maxPriorityFee": "auto",
  "retriesPerWallet": 3,
  "multiParallel": true,
  "concurrency": 2,
  "gasBooster": 1.1,
  "chainId": 5,
  "delayBetweenTx": 1000,
  "useEncryption": true
}
```

## 🔒 Security

### Private Key Protection
- **Never commit private keys to version control**
- Private keys are only stored in memory during execution
- Use encryption for configuration files when possible
- Clear sensitive data from memory after use

### Wallet Security Best Practices
1. **Use testnet first** - Always test on Goerli/Sepolia before mainnet
2. **Limit funds** - Only keep necessary funds in minting wallets
3. **Backup safely** - Store wallet backups securely offline
4. **Monitor transactions** - Check all transactions before and after minting
5. **Use hardware wallets** - For large-scale operations, consider hardware wallet integration

### Encryption
The application supports AES-256-GCM encryption for:
- Configuration files
- Wallet storage (optional)
- Sensitive logs (private keys are never logged)

### Rate Limiting
- Configurable delays between transactions
- RPC endpoint rate limiting
- Concurrent transaction limits
- Automatic retry with exponential backoff

## 🔧 Troubleshooting

### Common Issues

#### 1. "Invalid private key" Error
```
Solution: Ensure private key is 64 characters (without 0x) or 66 characters (with 0x)
Example: 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

#### 2. "RPC Connection Failed"
```
Solutions:
- Check internet connection
- Verify RPC URL is correct
- Ensure API key is valid (if using Infura/Alchemy)
- Try a different RPC endpoint
```

#### 3. "Insufficient Funds"
```
Solutions:
- Check wallet balance covers mint price + gas fees
- Reduce gas limit or use lower gas price
- Add funds to the wallet
```

#### 4. "Transaction Failed" / "Gas Estimation Failed"
```
Solutions:
- Increase gas limit
- Check contract is mintable (not paused/sold out)
- Verify function signature is correct
- Try with lower concurrency
```

#### 5. "Contract Function Not Found"
```
Solutions:
- Check function signature spelling
- Verify contract ABI matches function
- Use correct parameter types (uint256, address, etc.)
```

### Debug Mode
Enable detailed logging by setting environment variable:
```bash
LOG_LEVEL=debug npm start
```

### Testing on Testnet
Always test your configuration on testnet first:

1. **Goerli Testnet Setup:**
   ```json
   {
     "rpcUrl": "https://goerli.infura.io/v3/YOUR_KEY",
     "chainId": 5
   }
   ```

2. **Get testnet ETH:**
   - Goerli: https://goerlifaucet.com/
   - Sepolia: https://sepoliafaucet.com/

3. **Test contract interaction:**
   - Deploy a test contract first
   - Verify all functions work as expected
   - Check gas estimates and transaction success

## 📊 Result Output

### result.txt Format
The application saves minting results in CSV format:

```csv
Address,Network,TxHash,Status,GasUsed,Timestamp,Error
0x1234...abcd,Goerli Testnet,0xabc123...,success,65432,2024-01-15T10:30:00.000Z,
0x5678...efgh,Goerli Testnet,,failed,,2024-01-15T10:30:05.000Z,Insufficient funds
```

### Log Files
- `logs/combined.log` - All application logs
- `logs/error.log` - Error logs only
- Logs are rotated automatically (5MB max, 5 files retained)

## 🔄 Upgrade Guide

### Version 1.0.0 to 1.1.0
1. Update dependencies: `npm update`
2. Check configuration compatibility
3. Review new features in changelog

## 🚨 Legal Disclaimer

### ⚠️ IMPORTANT LEGAL NOTICE

This software is provided for legitimate NFT minting operations only. By using this tool, you acknowledge and agree that:

#### ✅ PERMITTED USES:
- Minting NFTs on contracts you own or have explicit permission to use
- Testing and development on testnets
- Educational purposes with proper authorization
- Legitimate business operations

#### ❌ PROHIBITED USES:
- Attacking or exploiting third-party smart contracts
- Unauthorized access to wallets or contracts not owned by you
- Mass scanning or reconnaissance of blockchain networks
- Any activity that violates local, state, or federal laws
- Circumventing access controls or security measures

#### 📋 USER RESPONSIBILITIES:
1. **Ownership Verification**: You must verify you own or have permission to interact with target contracts
2. **Legal Compliance**: Ensure all activities comply with applicable laws and regulations
3. **Risk Management**: Understand and accept all financial and technical risks
4. **Responsible Use**: Use reasonable rate limits and respect network resources

#### 🛡️ SECURITY CONSIDERATIONS:
- Always test on testnets before mainnet operations
- Use minimal funds in operational wallets
- Implement proper security practices for private key management
- Monitor all transactions and results

#### ⚖️ LIABILITY DISCLAIMER:
The developers and contributors of this software are not liable for:
- Financial losses from transaction failures or errors
- Legal consequences of misuse
- Damages from software bugs or vulnerabilities
- Third-party service failures (RPC providers, etc.)

#### 📞 RESPONSIBLE DISCLOSURE:
If you discover security vulnerabilities, please report them responsibly to the maintainers rather than exploiting them.

**By proceeding to use this software, you confirm that you have read, understood, and agree to abide by these terms and conditions.**

## 🤝 Contributing

### Development Setup
```bash
# Clone the repository
git clone <repo-url>
cd nft-mint-bot

# Install dependencies
npm install

# Run tests
npm test

# Run in development mode
npm run dev
```

### Running Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- wallet.test.js
```

### Code Style
- Use ESLint for code formatting
- Follow existing code patterns
- Add tests for new features
- Update documentation

## 📞 Support

### Getting Help
1. Check the troubleshooting section
2. Review logs for error details
3. Test on testnet first
4. Check GitHub issues

### Reporting Issues
When reporting issues, please include:
- Operating system and Node.js version
- Complete error messages
- Configuration details (without private keys)
- Steps to reproduce the issue

### Feature Requests
Feature requests are welcome! Please:
- Check existing issues first
- Provide detailed use case descriptions
- Consider contributing the implementation

---

**Remember: Always test thoroughly on testnets before using on mainnet!**