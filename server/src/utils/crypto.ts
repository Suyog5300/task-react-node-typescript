import CryptoJS from 'crypto-js';

const BACKEND_KEY = process.env.BACKEND_ENCRYPTION_KEY || 'BackendSecretKey32CharactersLong!';
const FRONTEND_KEY = process.env.FRONTEND_ENCRYPTION_KEY || 'FrontendKey32CharactersLongXXXXX!';

export const encryptField = (plainText: string): string => {
  return CryptoJS.AES.encrypt(plainText, BACKEND_KEY).toString();
};

export const decryptField = (cipherText: string): string => {
  const bytes = CryptoJS.AES.decrypt(cipherText, BACKEND_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

// Used only during login — strips the frontend's L1 encryption
export const decryptFrontendField = (cipherText: string): string => {
  const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};