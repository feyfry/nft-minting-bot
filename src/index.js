import {
    fileURLToPath
} from 'url';
import {
    dirname
} from 'path';
import chalk from 'chalk';
import figlet from 'figlet';
import {
    CLIMenu
} from './cli/menu.js';
import {
    Logger
} from './utils/logger.js';
import {
    ConfigManager
} from './core/config.js';

const __dirname = dirname(fileURLToPath(
    import.meta.url));
const logger = new Logger();

// Legal disclaimer and safety check
const LEGAL_DISCLAIMER = `
${chalk.yellow.bold('⚠️  LEGAL DISCLAIMER & SAFETY NOTICE ⚠️')}

This tool is designed for legitimate NFT minting on contracts YOU OWN.
By using this software, you confirm that:

${chalk.green('✓')} You are the legitimate owner of the smart contracts you're interacting with
${chalk.green('✓')} You have the legal right to mint NFTs on these contracts
${chalk.green('✓')} You will not use this tool for unauthorized access or exploitation
${chalk.green('✓')} You understand the risks of blockchain transactions

${chalk.red.bold('PROHIBITED USES:')}
${chalk.red('✗')} Attacking or exploiting third-party contracts
${chalk.red('✗')} Unauthorized access to wallets or contracts
${chalk.red('✗')} Mass scanning or brute force attacks
${chalk.red('✗')} Any illegal or unethical activities

Press Ctrl+C to exit if you do not agree with these terms.
`;

async function showWelcome() {
    console.clear();

    // ASCII Art Header
    const title = figlet.textSync('NFT Mint Bot', {
        font: 'ANSI Shadow',
        horizontalLayout: 'fitted'
    });

    console.log(chalk.cyan(title));
    console.log(chalk.gray('Multi-Chain NFT Minting Automation Tool v1.0.0'));
    console.log(chalk.gray('='.repeat(60)));

    // Legal disclaimer
    console.log(LEGAL_DISCLAIMER);

    // Wait for user acknowledgment
    const inquirer = await import('inquirer');
    const {
        agree
    } = await inquirer.default.prompt([{
        type: 'confirm',
        name: 'agree',
        message: 'Do you agree to use this tool responsibly and legally?',
        default: false
    }]);

    if (!agree) {
        console.log(chalk.red('\n❌ User declined terms. Exiting...'));
        process.exit(0);
    }
}

async function main() {
    try {
        await showWelcome();

        logger.info('Starting NFT Mint Tools Bot');

        const configManager = new ConfigManager();
        await configManager.load();

        const cli = new CLIMenu(configManager, logger);
        await cli.start();

    } catch (error) {
        logger.error('Fatal error:', error);
        console.log(chalk.red(`\n❌ Fatal error: ${error.message}`));
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log(chalk.yellow('\n\n👋 Goodbye! Thanks for using NFT Mint Tools Bot.'));
    process.exit(0);
});

process.on('uncaughtException', (error) => {
    logger.error('Uncaught exception:', error);
    console.log(chalk.red(`\n💥 Uncaught exception: ${error.message}`));
    process.exit(1);
});

main();