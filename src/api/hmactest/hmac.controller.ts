// controllers/HmacController.ts
import { Request, Response } from 'express';
import HmacService from './hmac.service';

class HmacController {
  // Method to create HMAC
  public createHmac(req: Request, res: Response): void {
      const { timestamp, nonce, signature } = HmacService.generateHmac();
    res.status(200).json({ timestamp, nonce, signature });
  }

  // Method to verify HMAC
  public verifyHmac(req: Request, res: Response): void {
    const { timestamp, nonce, signature } = req.headers;
    const { data } = req.body;

    if (!timestamp || !nonce || !signature) {
      res.status(400).json({ error: 'Missing timestamp, nonce, or signature in headers' });
      return;
    }

    const isValid = HmacService.verifyHmac(timestamp as string, nonce as string, signature as string);
    if (isValid) {
      res.status(200).json({ message: 'HMAC verification successful' });
    } else {
      res.status(403).json({ error: 'Invalid HMAC signature' });
    }
  }
}

export default new HmacController();
