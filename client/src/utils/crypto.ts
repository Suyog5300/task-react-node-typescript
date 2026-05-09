import CryptoJS from 'crypto-js';

// This key is used for Level-1 encryption on the frontend.
// Level-2 encryption is applied by the backend before storing.
const FRONTEND_KEY = 'FrontendKey32CharactersLongXXXXX!';

/**
 * Encrypt a single field (Level 1 - frontend encryption)
 */
export const encryptField = (value: string): string => {
  if (!value) return value;
  return CryptoJS.AES.encrypt(value, FRONTEND_KEY).toString();
};

/**
 * Decrypt a single field (Level 1 - frontend decryption)
 * Used when reading data returned by the backend (which has already stripped Level 2).
 */
export const decryptField = (cipherText: string): string => {
  if (!cipherText) return cipherText;
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return cipherText;
  }
};

/**
 * Encrypt all fields of a student object before sending to backend.
 */
export const encryptStudentPayload = (data: Record<string, string>): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const key of Object.keys(data)) {
    result[key] = encryptField(data[key]);
  }
  return result;
};

/**
 * Decrypt all fields received from backend (backend has stripped Level 2,
 * data is still Level-1 encrypted when it arrives here).
 */
export const decryptStudentResponse = (data: Record<string, string>): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const key of Object.keys(data)) {
    result[key] = decryptField(data[key]);
  }
  return result;
};
