import inquirer from 'inquirer';
import chalk from 'chalk';
import Table from 'cli-table3';
import ora from 'ora';
import {
    ethers
} from 'ethers';
import {
    NetworkManager
} from '../core/network.js';
import {
    WalletManager
} from '../core/wallet.js';
import {
    MintingEngine
} from '../core/minting.js';

export class CLIMenu {
    constructor(configManager, logger) {
        this.config = configManager;
        this.logger = logger;
        this.network = new NetworkManager(logger);
        this.wallet = new WalletManager(logger);
        this.minting = new MintingEngine(this.network, logger);
    }

    async start() {
        while (true) {
            await this.showMainMenu();
        }
    }

    async showMainMenu() {
        console.clear();

        // Display current configuration
        await this.displayCurrentConfig();

        const {
            action
        } = await inquirer.prompt([{
            type: 'list',
            name: 'action',
            message: 'Select an action:',
            choices: [{
                    name: '1️⃣  Set Contract Address',
                    value: 'contract'
                },
                {
                    name: '2️⃣  Set Mint Function Signature',
                    value: 'function'
                },
                {
                    name: '3️⃣  Set Mint Price & Amount',
                    value: 'price'
                },
                {
                    name: '4️⃣  Set RPC & Gas Booster',
                    value: 'rpc'
                },
                {
                    name: '5️⃣  Manage Wallets',
                    value: 'wallets'
                },
                {
                    name: '6️⃣  Mint (Single Wallet)',
                    value: 'mintSingle'
                },
                {
                    name: '7️⃣  Mint (Multi-Wallet)',
                    value: 'mintMulti'
                },
                {
                    name: '💾  Save Configuration',
                    value: 'save'
                },
                {
                    name: '📁  Load Configuration',
                    value: 'load'
                },
                {
                    name: '📋  View Logs',
                    value: 'logs'
                },
                {
                    name: '❌  Exit',
                    value: 'exit'
                }
            ]
        }]);

        await this.handleMenuAction(action);
    }

    async displayCurrentConfig() {
        const config = this.config.getAll();

        const table = new Table({
            head: ['Setting', 'Value'],
            colWidths: [25, 50]
        });

        table.push(
            ['RPC URL', config.rpcUrl || chalk.red('Not set')],
            ['Contract Address', config.contractAddress || chalk.red('Not set')],
            ['Mint Function', config.mintFunction],
            ['Mint Amount', config.mintAmount.toString()],
            ['Mint Price', `${config.mintPrice} ETH`],
            ['Gas Limit', config.gasLimit.toString()],
            ['EIP-1559', config.eip1559 ? chalk.green('Enabled') : chalk.red('Disabled')],
            ['Max Fee Per Gas', config.maxFeePerGas],
            ['Max Priority Fee', config.maxPriorityFee],
            ['Retries/Wallet', config.retriesPerWallet.toString()],
            ['Multi Parallel', config.multiParallel ? chalk.green('Enabled') : chalk.red('Disabled')],
            ['Concurrency', config.concurrency.toString()],
            ['Gas Booster', config.gasBooster.toString()],
            ['Chain ID', config.chainId.toString()]
        );

        console.log(chalk.cyan.bold('\n📊 Current Configuration'));
        console.log(table.toString());
    }

    async handleMenuAction(action) {
        switch (action) {
            case 'contract':
                await this.setContractAddress();
                break;
            case 'function':
                await this.setMintFunction();
                break;
            case 'price':
                await this.setPriceAndAmount();
                break;
            case 'rpc':
                await this.setRPCAndGas();
                break;
            case 'wallets':
                await this.manageWallets();
                break;
            case 'mintSingle':
                await this.mintSingle();
                break;
            case 'mintMulti':
                await this.mintMultiple();
                break;
            case 'save':
                await this.saveConfig();
                break;
            case 'load':
                await this.loadConfig();
                break;
            case 'logs':
                await this.viewLogs();
                break;
            case 'exit':
                console.log(chalk.green('\n👋 Thanks for using NFT Mint Tools Bot!'));
                process.exit(0);
                break;
        }
    }

    async setContractAddress() {
        const {
            address
        } = await inquirer.prompt([{
            type: 'input',
            name: 'address',
            message: 'Enter contract address:',
            validate: (input) => {
                if (!input.startsWith('0x') || input.length !== 42) {
                    return 'Please enter a valid Ethereum address (0x...)';
                }
                return true;
            }
        }]);

        this.config.set('contractAddress', address);
        console.log(chalk.green('✅ Contract address updated!'));
        await this.pause();
    }

    async setMintFunction() {
        const {
            signature
        } = await inquirer.prompt([{
            type: 'input',
            name: 'signature',
            message: 'Enter mint function signature:',
            default: this.config.get('mintFunction'),
            validate: (input) => {
                if (!input.includes('(') || !input.includes(')')) {
                    return 'Please enter a valid function signature (e.g., mint(uint256))';
                }
                return true;
            }
        }]);

        this.config.set('mintFunction', signature);
        console.log(chalk.green('✅ Mint function updated!'));
        await this.pause();
    }

    async setPriceAndAmount() {
        const answers = await inquirer.prompt([{
                type: 'number',
                name: 'amount',
                message: 'Enter mint amount:',
                default: this.config.get('mintAmount'),
                validate: (input) => input > 0 || 'Amount must be greater than 0'
            },
            {
                type: 'input',
                name: 'price',
                message: 'Enter mint price (in ETH):',
                default: this.config.get('mintPrice'),
                validate: (input) => {
                    const num = parseFloat(input);
                    return !isNaN(num) && num >= 0 || 'Please enter a valid price';
                }
            }
        ]);

        this.config.set('mintAmount', answers.amount);
        this.config.set('mintPrice', answers.price);
        console.log(chalk.green('✅ Price and amount updated!'));
        await this.pause();
    }

    async setRPCAndGas() {
        console.clear();
        console.log(chalk.cyan.bold('\n🌐 RPC & Gas Configuration\n'));

        // First, ask if user wants to use preset or custom RPC
        const {
            rpcMode
        } = await inquirer.prompt([{
            type: 'list',
            name: 'rpcMode',
            message: 'How would you like to configure RPC?',
            choices: [{
                    name: '🚀 Quick Setup (Choose from presets)',
                    value: 'preset'
                },
                {
                    name: '⚙️  Manual Setup (Enter custom RPC)',
                    value: 'manual'
                },
                {
                    name: '🔧 Advanced Setup (Full configuration)',
                    value: 'advanced'
                }
            ]
        }]);

        if (rpcMode === 'preset') {
            await this.setRPCFromPreset();
        } else if (rpcMode === 'manual') {
            await this.setRPCManual();
        } else {
            await this.setRPCAdvanced();
        }
    }

    async setRPCFromPreset() {
        // Import RPC presets
        const {
            RPC_PRESETS,
            formatRPCUrl
        } = await import('../config/rpc-presets.js');

        console.log(chalk.blue('\n📋 Available Networks:\n'));

        // Create choices from available presets
        const networkChoices = Object.entries(RPC_PRESETS).map(([chainId, config]) => ({
            name: `${config.name} (Chain ID: ${chainId}) - ${config.currency}`,
            value: chainId
        }));

        const {
            selectedChainId
        } = await inquirer.prompt([{
            type: 'list',
            name: 'selectedChainId',
            message: 'Select a network:',
            choices: [
                ...networkChoices,
                new inquirer.Separator(),
                {
                    name: '🔙 Back to manual setup',
                    value: 'manual'
                }
            ]
        }]);

        if (selectedChainId === 'manual') {
            return await this.setRPCManual();
        }

        const chainConfig = RPC_PRESETS[selectedChainId];
        const chainId = parseInt(selectedChainId);

        // Show available RPC endpoints
        console.log(chalk.green(`\n✅ Selected: ${chainConfig.name}\n`));
        console.log(chalk.yellow('📡 Available RPC Endpoints:\n'));

        chainConfig.rpcs.forEach((rpc, index) => {
            console.log(`${index + 1}. ${rpc}`);
        });

        const {
            rpcChoice,
            apiKey
        } = await inquirer.prompt([{
                type: 'list',
                name: 'rpcChoice',
                message: 'Select RPC endpoint:',
                choices: chainConfig.rpcs.map((rpc, index) => ({
                    name: rpc.includes('YOUR_KEY') ? `${rpc} (Requires API Key)` : rpc,
                    value: index
                }))
            },
            {
                type: 'input',
                name: 'apiKey',
                message: 'Enter your API key (if required):',
                when: (answers) => chainConfig.rpcs[answers.rpcChoice].includes('YOUR_KEY'),
                validate: (input) => input.length > 0 || 'API key is required for this endpoint'
            }
        ]);

        let selectedRPC = chainConfig.rpcs[rpcChoice];
        if (apiKey) {
            selectedRPC = formatRPCUrl(selectedRPC, apiKey);
        }

        // Apply recommended gas settings
        const gasConfig = chainConfig.gasConfig;

        // Set configuration
        this.config.set('rpcUrl', selectedRPC);
        this.config.set('chainId', chainId);
        this.config.set('eip1559', gasConfig.eip1559);
        this.config.set('gasBooster', gasConfig.gasBooster);

        // Show recommended settings
        console.log(chalk.green('\n✅ Network configured successfully!\n'));
        console.log(chalk.blue('📊 Applied Recommended Settings:\n'));
        console.log(`Chain ID: ${chainId}`);
        console.log(`RPC URL: ${selectedRPC}`);
        console.log(`EIP-1559: ${gasConfig.eip1559 ? 'Enabled' : 'Disabled'}`);
        console.log(`Gas Booster: ${gasConfig.gasBooster}x`);
        console.log(`Recommended Gas: ${ethers.formatUnits(gasConfig.defaultGasPrice, 'gwei')} gwei`);

        // Test connection
        const spinner = ora('🔄 Testing RPC connection...').start();
        try {
            await this.network.createProvider(selectedRPC, chainId);
            spinner.succeed('✅ RPC connection successful!');

            // Show gas estimation test
            const gasTest = ora('🔍 Testing gas estimation...').start();
            try {
                const provider = this.network.getProvider(chainId);
                const gasData = await this.network.getCurrentGasPrice(provider, gasConfig.eip1559, chainId);

                if (gasData.gasPrice) {
                    gasTest.succeed(`✅ Gas estimation successful! Current: ${ethers.formatUnits(gasData.gasPrice, 'gwei')} gwei`);
                } else if (gasData.maxFeePerGas) {
                    gasTest.succeed(`✅ EIP-1559 gas estimation successful! Max Fee: ${ethers.formatUnits(gasData.maxFeePerGas, 'gwei')} gwei`);
                }
            } catch (gasError) {
                gasTest.warn(`⚠️  Gas estimation failed, will use defaults: ${gasError.message}`);
            }

        } catch (error) {
            spinner.fail(`❌ RPC connection failed: ${error.message}`);

            const {
                retry
            } = await inquirer.prompt([{
                type: 'confirm',
                name: 'retry',
                message: 'Would you like to try a different RPC endpoint?',
                default: true
            }]);

            if (retry) {
                return await this.setRPCFromPreset();
            }
        }

        await this.pause();
    }

    async setRPCManual() {
        console.log(chalk.blue('\n⚙️  Manual RPC Configuration\n'));

        const answers = await inquirer.prompt([{
                type: 'input',
                name: 'rpcUrl',
                message: 'Enter RPC URL:',
                default: this.config.get('rpcUrl'),
                validate: (input) => {
                    try {
                        new URL(input);
                        return true;
                    } catch {
                        return 'Please enter a valid URL';
                    }
                }
            },
            {
                type: 'number',
                name: 'chainId',
                message: 'Enter Chain ID:',
                default: this.config.get('chainId'),
                validate: (input) => Number.isInteger(input) && input > 0 || 'Please enter a valid chain ID'
            }
        ]);

        // Check if we have presets for this chain ID
        const {
            getGasConfig
        } = await import('../config/rpc-presets.js');
        const gasConfig = getGasConfig(answers.chainId);

        if (gasConfig && gasConfig.defaultGasPrice !== '20000000000') {
            console.log(chalk.yellow(`\n💡 Detected ${this.network.getChainInfo(answers.chainId).name}`));
            console.log(chalk.blue('🎯 Recommended settings for this network:'));
            console.log(`   EIP-1559: ${gasConfig.eip1559 ? 'Enabled' : 'Disabled'}`);
            console.log(`   Gas Booster: ${gasConfig.gasBooster}x`);
            console.log(`   Default Gas: ${ethers.formatUnits(gasConfig.defaultGasPrice, 'gwei')} gwei\n`);

            const {
                useRecommended
            } = await inquirer.prompt([{
                type: 'confirm',
                name: 'useRecommended',
                message: 'Apply recommended settings?',
                default: true
            }]);

            if (useRecommended) {
                this.config.set('eip1559', gasConfig.eip1559);
                this.config.set('gasBooster', gasConfig.gasBooster);
            }
        }

        const gasAnswers = await inquirer.prompt([{
                type: 'number',
                name: 'gasLimit',
                message: 'Enter gas limit:',
                default: this.config.get('gasLimit')
            },
            {
                type: 'confirm',
                name: 'eip1559',
                message: 'Use EIP-1559?',
                default: this.config.get('eip1559'),
                when: () => !gasConfig || gasConfig.eip1559 !== false
            },
            {
                type: 'number',
                name: 'gasBooster',
                message: 'Enter gas booster multiplier:',
                default: this.config.get('gasBooster')
            }
        ]);

        // Apply configuration
        Object.keys({
            ...answers,
            ...gasAnswers
        }).forEach(key => {
            this.config.set(key, {
                ...answers,
                ...gasAnswers
            } [key]);
        });

        // Test connection
        const spinner = ora('Testing RPC connection...').start();
        try {
            await this.network.createProvider(answers.rpcUrl, answers.chainId);
            spinner.succeed('RPC connection successful!');
        } catch (error) {
            spinner.fail(`RPC connection failed: ${error.message}`);
        }

        await this.pause();
    }

    async setRPCAdvanced() {
        console.log(chalk.blue('\n🔧 Advanced RPC Configuration\n'));

        // Full manual configuration with all options
        const answers = await inquirer.prompt([{
                type: 'input',
                name: 'rpcUrl',
                message: 'Enter RPC URL:',
                default: this.config.get('rpcUrl')
            },
            {
                type: 'number',
                name: 'chainId',
                message: 'Enter Chain ID:',
                default: this.config.get('chainId')
            },
            {
                type: 'number',
                name: 'gasLimit',
                message: 'Enter gas limit:',
                default: this.config.get('gasLimit')
            },
            {
                type: 'confirm',
                name: 'eip1559',
                message: 'Use EIP-1559?',
                default: this.config.get('eip1559')
            },
            {
                type: 'input',
                name: 'maxFeePerGas',
                message: 'Max fee per gas (gwei, or "auto"):',
                default: this.config.get('maxFeePerGas'),
                when: (answers) => answers.eip1559
            },
            {
                type: 'input',
                name: 'maxPriorityFee',
                message: 'Max priority fee (gwei, or "auto"):',
                default: this.config.get('maxPriorityFee'),
                when: (answers) => answers.eip1559
            },
            {
                type: 'number',
                name: 'gasBooster',
                message: 'Enter gas booster multiplier:',
                default: this.config.get('gasBooster')
            },
            {
                type: 'number',
                name: 'delayBetweenTx',
                message: 'Delay between transactions (ms):',
                default: this.config.get('delayBetweenTx')
            }
        ]);

        // Apply configuration
        Object.keys(answers).forEach(key => {
            this.config.set(key, answers[key]);
        });

        // Test connection
        const spinner = ora('Testing RPC connection...').start();
        try {
            await this.network.createProvider(answers.rpcUrl, answers.chainId);
            spinner.succeed('RPC connection successful!');
        } catch (error) {
            spinner.fail(`RPC connection failed: ${error.message}`);
        }

        await this.pause();
    }

    async manageWallets() {
        const {
            action
        } = await inquirer.prompt([{
            type: 'list',
            name: 'action',
            message: 'Wallet management:',
            choices: [{
                    name: 'View .env wallet',
                    value: 'viewSingle'
                },
                {
                    name: 'Test wallets.txt',
                    value: 'testMulti'
                },
                {
                    name: 'Generate new wallet',
                    value: 'generate'
                },
                {
                    name: 'Back to main menu',
                    value: 'back'
                }
            ]
        }]);

        switch (action) {
            case 'viewSingle':
                await this.viewSingleWallet();
                break;
            case 'testMulti':
                await this.testMultipleWallets();
                break;
            case 'generate':
                await this.generateWallet();
                break;
            case 'back':
                return;
        }
    }

    async viewSingleWallet() {
        try {
            const wallet = await this.wallet.loadSingleWallet();
            console.log(chalk.green('\n✅ Single wallet loaded successfully!'));
            console.log(`Address: ${wallet.address}`);
            console.log(`Label: ${wallet.label}`);
        } catch (error) {
            console.log(chalk.red(`❌ Error: ${error.message}`));
        }
        await this.pause();
    }

    async testMultipleWallets() {
        try {
            const wallets = await this.wallet.loadMultipleWallets();
            console.log(chalk.green(`\n✅ Loaded ${wallets.length} wallets successfully!`));

            wallets.slice(0, 5).forEach((wallet, index) => {
                console.log(`${index + 1}. ${wallet.address} (${wallet.label})`);
            });

            if (wallets.length > 5) {
                console.log(`... and ${wallets.length - 5} more wallets`);
            }
        } catch (error) {
            console.log(chalk.red(`❌ Error: ${error.message}`));
        }
        await this.pause();
    }

    async generateWallet() {
        const newWallet = this.wallet.generateWallet();

        console.log(chalk.green('\n✅ New wallet generated!'));
        console.log(`Address: ${newWallet.address}`);
        console.log(`Private Key: ${newWallet.privateKey}`);
        console.log(`Mnemonic: ${newWallet.mnemonic}`);
        console.log(chalk.yellow('\n⚠️  Save these credentials securely!'));

        await this.pause();
    }

    async mintSingle() {
        try {
            // Verify configuration
            if (!this.config.get('contractAddress') || !this.config.get('rpcUrl')) {
                console.log(chalk.red('❌ Please configure contract address and RPC URL first'));
                await this.pause();
                return;
            }

            // Load wallet
            const wallet = await this.wallet.loadSingleWallet();

            // Confirm ownership
            const {
                confirm
            } = await inquirer.prompt([{
                type: 'confirm',
                name: 'confirm',
                message: `Confirm you own the contract at ${this.config.get('contractAddress')}?`,
                default: false
            }]);

            if (!confirm) {
                console.log(chalk.yellow('❌ Operation cancelled'));
                await this.pause();
                return;
            }

            // Initialize provider
            await this.network.createProvider(this.config.get('rpcUrl'), this.config.get('chainId'));

            // Start minting
            const spinner = ora('Minting NFT...').start();
            const result = await this.minting.mintSingle(this.config.getAll(), wallet);

            if (result.status === 'success') {
                spinner.succeed(`Mint successful! TX: ${result.txHash}`);
            } else {
                spinner.fail(`Mint failed: ${result.error}`);
            }

            // Save results
            await this.minting.saveResults();

        } catch (error) {
            console.log(chalk.red(`❌ Error: ${error.message}`));
        }

        await this.pause();
    }

    async mintMultiple() {
        try {
            // Verify configuration
            if (!this.config.get('contractAddress') || !this.config.get('rpcUrl')) {
                console.log(chalk.red('❌ Please configure contract address and RPC URL first'));
                await this.pause();
                return;
            }

            // Load wallets
            const wallets = await this.wallet.loadMultipleWallets();
            console.log(chalk.blue(`📝 Loaded ${wallets.length} wallets`));

            // Confirm ownership
            const {
                confirm
            } = await inquirer.prompt([{
                type: 'confirm',
                name: 'confirm',
                message: `Confirm you own the contract and want to mint with ${wallets.length} wallets?`,
                default: false
            }]);

            if (!confirm) {
                console.log(chalk.yellow('❌ Operation cancelled'));
                await this.pause();
                return;
            }

            // Initialize provider
            await this.network.createProvider(this.config.get('rpcUrl'), this.config.get('chainId'));

            // Start minting
            const spinner = ora('Starting multi-wallet minting...').start();

            const results = await this.minting.mintMultiple(this.config.getAll(), wallets);

            const successful = results.filter(r => r.status === 'success').length;
            const failed = results.length - successful;

            spinner.succeed(`Minting completed! ${successful} successful, ${failed} failed`);

            // Display summary
            console.log(chalk.green(`\n📊 Summary:`));
            console.log(`✅ Successful: ${successful}`);
            console.log(`❌ Failed: ${failed}`);
            console.log(`📊 Total: ${results.length}`);

            // Save results
            await this.minting.saveResults();
            console.log(chalk.blue('💾 Results saved to result.txt'));

        } catch (error) {
            console.log(chalk.red(`❌ Error: ${error.message}`));
        }

        await this.pause();
    }

    async saveConfig() {
        const {
            encrypt
        } = await inquirer.prompt([{
            type: 'confirm',
            name: 'encrypt',
            message: 'Encrypt configuration file?',
            default: true
        }]);

        let password = null;
        if (encrypt) {
            const answers = await inquirer.prompt([{
                type: 'password',
                name: 'password',
                message: 'Enter encryption password:',
                mask: '*'
            }]);
            password = answers.password;
        }

        try {
            await this.config.save(encrypt, password);
            console.log(chalk.green('✅ Configuration saved!'));
        } catch (error) {
            console.log(chalk.red(`❌ Error saving config: ${error.message}`));
        }

        await this.pause();
    }

    async loadConfig() {
        try {
            await this.config.load();
            console.log(chalk.green('✅ Configuration loaded!'));
        } catch (error) {
            console.log(chalk.red(`❌ Error loading config: ${error.message}`));
        }

        await this.pause();
    }

    async viewLogs() {
        console.log(chalk.blue('\n📋 Recent Activity (last 10 entries)'));
        console.log('Check the logs directory for detailed logs');
        await this.pause();
    }

    async pause() {
        await inquirer.prompt([{
            type: 'input',
            name: 'continue',
            message: 'Press Enter to continue...'
        }]);
    }
}