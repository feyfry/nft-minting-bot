import fs from 'fs/promises';
import {
    ethers
} from 'ethers';
import {
    CryptoUtils
} from '../utils/crypto.js';

export class WalletManager {
    constructor(logger) {
        this.logger = logger;
        this.crypto = new CryptoUtils();
        this.wallets = [];
    }

    async loadSingleWallet() {
        try {
            const envContent = await fs.readFile('.env', 'utf8');
            const lines = envContent.split('\n');

            for (const line of lines) {
                const [key, value] = line.split('=');
                if (key && key.trim() === 'PRIVATE_KEY' && value) {
                    const privateKey = value.trim().replace(/"/g, '');
                    const wallet = new ethers.Wallet(privateKey);
                    return {
                        address: wallet.address,
                        privateKey: privateKey,
                        label: 'Main Wallet'
                    };
                }
            }

            throw new Error('PRIVATE_KEY not found in .env file');
        } catch (error) {
            throw new Error(`Failed to load wallet from .env: ${error.message}`);
        }
    }

    async loadMultipleWallets(filePath = './wallets.txt') {
        try {
            const content = await fs.readFile(filePath, 'utf8');
            const lines = content.split('\n').filter(line => line.trim());

            const wallets = [];
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line.startsWith('#') || !line) continue;

                let privateKey, label = `Wallet ${i + 1}`;

                // Check if line has format: privatekey:label
                if (line.includes(':')) {
                    [privateKey, label] = line.split(':');
                    privateKey = privateKey.trim();
                    label = label.trim();
                } else {
                    privateKey = line;
                }

                try {
                    const wallet = new ethers.Wallet(privateKey);
                    wallets.push({
                        address: wallet.address,
                        privateKey: privateKey,
                        label: label
                    });
                } catch (error) {
                    this.logger.warn(`Invalid private key on line ${i + 1}: ${error.message}`);
                }
            }

            return wallets;
        } catch (error) {
            throw new Error(`Failed to load wallets: ${error.message}`);
        }
    }

    async createEncryptedWallet(privateKey, password) {
        try {
            const wallet = new ethers.Wallet(privateKey);
            const encryptedWallet = await wallet.encrypt(password);

            return {
                address: wallet.address,
                encrypted: encryptedWallet,
                isEncrypted: true
            };
        } catch (error) {
            throw new Error(`Failed to encrypt wallet: ${error.message}`);
        }
    }

    async decryptWallet(encryptedWallet, password) {
        try {
            const wallet = await ethers.Wallet.fromEncryptedJson(encryptedWallet, password);
            return {
                address: wallet.address,
                privateKey: wallet.privateKey,
                isEncrypted: false
            };
        } catch (error) {
            throw new Error(`Failed to decrypt wallet: ${error.message}`);
        }
    }

    validatePrivateKey(privateKey) {
        try {
            new ethers.Wallet(privateKey);
            return true;
        } catch {
            return false;
        }
    }

    generateWallet() {
        const wallet = ethers.Wallet.createRandom();
        return {
            address: wallet.address,
            privateKey: wallet.privateKey,
            mnemonic: wallet.mnemonic.phrase
        };
    }
}