import * as crypto from 'crypto';

// Configuration constants
const ENCRYPTION_IV = '0123456789ABCDEF';
const ENCRYPTION_KEY = 'azaanClockKey123';
const ENCRYPTION_METHOD = 'aes-128-cbc';

interface EncryptionConfig {
  iv: string;
  key: string;
  method: string;
}

function getConfig(): EncryptionConfig {
  return {
    iv: ENCRYPTION_IV,
    key: ENCRYPTION_KEY,
    method: ENCRYPTION_METHOD
  };
}

function decryptMasjidId(encryptedString: string): string {
  // Get configuration
  const config = getConfig();
  const { iv, key, method } = config;

  if (!method || !key || !iv) {
    throw new Error("Encryption config missing");
  }

  try {
    // Decode the encrypted string from base64
    const decodedData = Buffer.from(encryptedString, 'base64');

    // Create decipher
    const decipher = crypto.createDecipheriv(method, key, iv);

    // Disable automatic padding (equivalent to OPENSSL_ZERO_PADDING)
    decipher.setAutoPadding(false);

    // Decrypt the data
    let decryptedData = decipher.update(decodedData);
    decryptedData = Buffer.concat([decryptedData, decipher.final()]);

    // Convert to string and return
    return decryptedData.toString('utf8');

  } catch (error) {
    throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export { decryptMasjidId };