import { Request, Response, NextFunction } from 'express';
import { auth } from '../config/auth';

export interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
        name: string;
        emailVerified: boolean;
        avatarUrl?: string | null;
    };
    session?: {
        id: string;
        userId: string;
        token: string;
        expiresAt: Date;
    };
}

/**
 * Middleware that requires authentication
 * Returns 401 if no valid session is found
 */
export const requireAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const session = await auth.api.getSession({
            headers: req.headers as Record<string, string>,
        });

        if (!session || !session.user) {
            return res.status(401).json({
                success: false,
                error: 'Authentication required',
            });
        }

        req.user = session.user as AuthenticatedRequest['user'];
        req.session = session.session as AuthenticatedRequest['session'];
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            error: 'Invalid session',
        });
    }
};

/**
 * Optional authentication middleware
 * Attaches user info if session exists, but doesn't require it
 */
export const optionalAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const session = await auth.api.getSession({
            headers: req.headers as Record<string, string>,
        });

        if (session?.user) {
            req.user = session.user as AuthenticatedRequest['user'];
            req.session = session.session as AuthenticatedRequest['session'];
        }
        next();
    } catch (error) {
        // Ignore auth errors for optional auth
        next();
    }
};
