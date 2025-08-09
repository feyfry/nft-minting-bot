export class Validator {
    static isValidAddress(address) {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    }

    static isValidPrivateKey(privateKey) {
        return /^0x[a-fA-F0-9]{64}$/.test(privateKey) || /^[a-fA-F0-9]{64}$/.test(privateKey);
    }

    static isValidRPC(url) {
        try {
            new URL(url);
            return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('wss://');
        } catch {
            return false;
        }
    }

    static isValidChainId(chainId) {
        return Number.isInteger(chainId) && chainId > 0;
    }

    static isValidGasValue(value) {
        return typeof value === 'number' && value > 0;
    }

    static isValidFunctionSignature(signature) {
        return /^[a-zA-Z_][a-zA-Z0-9_]*\(.*\)$/.test(signature);
    }
}