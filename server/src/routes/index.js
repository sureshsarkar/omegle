import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createSession, iceConfig, health } from '../controllers/sessionController.js';

const router = Router();

const sessionLimiter = rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: true, legacyHeaders: false });
const apiLimiter = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false });

router.get('/health', health);
router.post('/session', sessionLimiter, createSession);
router.get('/ice', apiLimiter, iceConfig);

export default router;
