// middleware/serverAuthMiddleware.ts
import { Request, Response, NextFunction } from 'express';
import config from "../config/config";
import HmacService from '../../api/hmactest/hmac.service';

// const API_KEY = process.env.API_SECRET_KEY || 'your-api-key';
const API_KEY = config.apiSecreteKey || 'your-api-key';

export function serverAuthMiddleware(req: Request, res: Response, next: NextFunction) {
    const receivedApiKey = req.headers['x-api-key'] as string;
    const receivedSignature = req.headers['x-auth-token'] as string;
    const timestamp = req.headers['x-timestamp'] as string;
    const nonce = req.headers['x-nonce'] as string;
    // const { data } = req.body; // Include request payload in signature generation

    // Check for missing headers
    if (!receivedApiKey || !receivedSignature || !timestamp || !nonce) {
        return res.status(401).json({ message: 'Unauthorized: Missing authentication headers' });
    }

    // Validate API Key
    if (receivedApiKey !== API_KEY) {
        return res.status(403).json({ message: 'Forbidden: Invalid API Key' });
    }

    // Verify HMAC signature, timestamp, and nonce
    const isValid = HmacService.verifyHmac(timestamp, nonce, receivedSignature);
    if (!isValid) {
        return res.status(403).json({ message: 'Forbidden: Invalid or expired HMAC signature' });
    }

    // If all checks pass, proceed to the next middleware or route handler
    next();
}
