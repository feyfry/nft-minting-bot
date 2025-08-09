import crypto from 'node:crypto';

export class CryptoUtils {
    constructor() {
        this.algorithm = 'aes-256-gcm';
        this.keyLength = 32;
        this.ivLength = 16;
        this.tagLength = 16;
    }

    encrypt(text, password) {
        try {
            const salt = crypto.randomBytes(32);
            const key = crypto.pbkdf2Sync(password, salt, 100000, this.keyLength, 'sha256');
            const iv = crypto.randomBytes(this.ivLength);

            const cipher = crypto.createCipher(this.algorithm, key);
            cipher.setAutoPadding(true);

            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');

            const tag = cipher.getAuthTag();

            return {
                encrypted,
                salt: salt.toString('hex'),
                iv: iv.toString('hex'),
                tag: tag.toString('hex')
            };
        } catch (error) {
            throw new Error(`Encryption failed: ${error.message}`);
        }
    }

    decrypt(encryptedData, password) {
        try {
            const {
                encrypted,
                salt,
                iv,
                tag
            } = encryptedData;

            const saltBuffer = Buffer.from(salt, 'hex');
            const key = crypto.pbkdf2Sync(password, saltBuffer, 100000, this.keyLength, 'sha256');
            const ivBuffer = Buffer.from(iv, 'hex');
            const tagBuffer = Buffer.from(tag, 'hex');

            const decipher = crypto.createDecipher(this.algorithm, key);
            decipher.setAuthTag(tagBuffer);

            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            throw new Error(`Decryption failed: ${error.message}`);
        }
    }

    generateSecureRandom(length = 32) {
        return crypto.randomBytes(length).toString('hex');
    }

    hash(data, algorithm = 'sha256') {
        return crypto.createHash(algorithm).update(data).digest('hex');
    }
}