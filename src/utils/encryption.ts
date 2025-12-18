import CryptoJS from 'crypto-js';

const KEY = process.env.UMI_APP_AES_KEY || 'default-secret-key';

export const encrypt = (data: string): string => {
    return CryptoJS.AES.encrypt(data, KEY).toString();
};

export const decrypt = (ciphertext: string): string => {
    try {
        const bytes = CryptoJS.AES.decrypt(ciphertext, KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    } catch (error) {
        console.error('Decryption failed:', error);
        return '';
    }
};
