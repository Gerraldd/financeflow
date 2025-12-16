import { Router } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '../config/auth';

const router = Router();

// Better Auth handles all auth routes automatically
// Routes: /api/auth/sign-up, /api/auth/sign-in, /api/auth/sign-out, /api/auth/session, etc.
router.all('/*', toNodeHandler(auth));

export default router;
