import fs from 'fs/promises';
import path from 'path';
import {
    CryptoUtils
} from '../utils/crypto.js';

export class ConfigManager {
    constructor() {
        this.configPath = './config/user-config.json';
        this.defaultConfig = {
            rpcUrl: '',
            contractAddress: '',
            mintFunction: 'mint()',
            mintAmount: 1,
            mintPrice: '0.0',
            gasLimit: 100000,
            eip1559: true,
            maxFeePerGas: 'auto',
            maxPriorityFee: 'auto',
            retriesPerWallet: 3,
            multiParallel: true,
            concurrency: 2,
            gasBooster: 1.1,
            chainId: 1,
            delayBetweenTx: 1000,
            useEncryption: true
        };
        this.config = {
            ...this.defaultConfig
        };
        this.crypto = new CryptoUtils();
    }

    async load() {
        try {
            const data = await fs.readFile(this.configPath, 'utf8');
            const savedConfig = JSON.parse(data);

            if (savedConfig.encrypted) {
                const inquirer = await import('inquirer');
                const {
                    password
                } = await inquirer.default.prompt([{
                    type: 'password',
                    name: 'password',
                    message: 'Enter decryption password:',
                    mask: '*'
                }]);

                try {
                    savedConfig.data = this.crypto.decrypt(savedConfig.data, password);
                    this.config = {
                        ...this.defaultConfig,
                        ...JSON.parse(savedConfig.data)
                    };
                } catch (error) {
                    throw new Error('Invalid decryption password');
                }
            } else {
                this.config = {
                    ...this.defaultConfig,
                    ...savedConfig
                };
            }
        } catch (error) {
            // Use default config if file doesn't exist or is corrupted
            console.log('Using default configuration');
        }
    }

    async save(encrypt = false, password = null) {
        try {
            await fs.mkdir(path.dirname(this.configPath), {
                recursive: true
            });

            let saveData;
            if (encrypt && password) {
                const encryptedData = this.crypto.encrypt(JSON.stringify(this.config), password);
                saveData = {
                    encrypted: true,
                    data: encryptedData
                };
            } else {
                saveData = this.config;
            }

            await fs.writeFile(this.configPath, JSON.stringify(saveData, null, 2));
        } catch (error) {
            throw new Error(`Failed to save configuration: ${error.message}`);
        }
    }

    get(key) {
        return this.config[key];
    }

    set(key, value) {
        this.config[key] = value;
    }

    getAll() {
        return {
            ...this.config
        };
    }

    reset() {
        this.config = {
            ...this.defaultConfig
        };
    }
}