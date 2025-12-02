// services/HmacService.ts
import crypto from 'crypto';
import config from '../../common/config/config';
// import config from '../config/config';

const HMAC_SECRET = config.hmacSecretKey || '';
const API_KEY = config.apiSecreteKey || '';  // Optional client identifier

// console.log("HMAC_SECRET", HMAC_SECRET);
// console.log("API_KEY", API_KEY);
const MAX_TIMESTAMP_DIFF = 5 * 60 * 1000; // 5 minutes in milliseconds

class HmacService {
    // Generate HMAC with timestamp and nonce
    public generateHmac(): { timestamp: string; nonce: string; signature: string } {
        const timestamp = Date.now().toString(); // Use Unix timestamp for easier comparison
        const nonce = crypto.randomBytes(12).toString('base64'); // Shorter nonce in base64 format
        // console.log(data);


        // Generate HMAC by directly hashing data with timestamp, API_KEY, nonce, and HMAC_SECRET
        const signature = this.createHmacSignature(timestamp, nonce);

        return { timestamp, nonce, signature };
    }

    // Verify HMAC with timestamp, nonce, and signature
    public verifyHmac(timestamp: string, nonce: string, receivedSignature: string): boolean {
        // Verify timestamp validity and ensure it's within allowed range
        if (!this.isTimestampValid(timestamp)) {
            console.error('Timestamp difference too large. Possible replay attack.');
            return false;
        }

        // Verify HMAC signature matches
        const expectedSignature = this.createHmacSignature(timestamp, nonce);
        return expectedSignature === receivedSignature;
    }

    // Helper method to generate the HMAC signature
    private createHmacSignature(timestamp: string, nonce: string): string {
        const hmac = crypto.createHmac('sha256', HMAC_SECRET);
        hmac.update(`${timestamp}:${API_KEY}:${nonce}`);
        return hmac.digest('base64'); // Base64 encoding for shorter signature
    }

    // Helper method to check timestamp validity
    private isTimestampValid(timestamp: string): boolean {
        const currentTime = Date.now();
        const requestTime = parseInt(timestamp, 10); // Parse timestamp as integer for faster comparison

        return Math.abs(currentTime - requestTime) <= MAX_TIMESTAMP_DIFF;
    }
}

export default new HmacService();
