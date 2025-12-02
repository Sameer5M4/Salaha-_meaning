// routes/hmacRoutes.ts
import { Router } from 'express';
import HmacController from './hmac.controller';

const router = Router();

// Route to create HMAC
router.post('/create-hmac', HmacController.createHmac);

// Route to verify HMAC
router.post('/verify-hmac', HmacController.verifyHmac);

export default router;
