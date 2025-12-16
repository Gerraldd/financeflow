import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest, asyncHandler, validateBody } from '../middleware';
import { userService } from '../services';
import { sendSuccess, sendError, sendNoContent } from '../utils';

const router = Router();

// All user routes require authentication
router.use(requireAuth as any);

// Validation schemas
const updateUserSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    avatarUrl: z.string().url().nullable().optional(),
});

/**
 * GET /api/users/me
 * Get current user profile
 */
router.get(
    '/me',
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const user = await userService.getById(req.user!.id);

        if (!user) {
            return sendError(res, 'User not found', 404);
        }

        // Remove sensitive data
        const { passwordHash, ...userWithoutPassword } = user;

        return sendSuccess(res, userWithoutPassword);
    })
);

/**
 * PATCH /api/users/me
 * Update current user profile
 */
router.patch(
    '/me',
    validateBody(updateUserSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const updated = await userService.update(req.user!.id, req.body);

        if (!updated) {
            return sendError(res, 'Failed to update user', 500);
        }

        const { passwordHash, ...userWithoutPassword } = updated;

        return sendSuccess(res, userWithoutPassword, 200, 'Profile updated successfully');
    })
);

/**
 * DELETE /api/users/me
 * Delete current user account
 */
router.delete(
    '/me',
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const deleted = await userService.delete(req.user!.id);

        if (!deleted) {
            return sendError(res, 'Failed to delete account', 500);
        }

        return sendNoContent(res);
    })
);

/**
 * POST /api/users/reset-data
 * Reset user data based on type
 */
router.post(
    '/reset-data',
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { type = 'all' } = req.body || {};

        // Validate type parameter
        const validTypes = ['transactions', 'categories', 'uploads', 'all'];
        if (!validTypes.includes(type)) {
            return sendError(res, 'Invalid reset type. Must be one of: transactions, categories, uploads, all', 400);
        }

        await userService.resetData(req.user!.id, type);

        const messages: Record<string, string> = {
            transactions: 'All transactions have been deleted successfully',
            categories: 'All categories have been deleted successfully',
            uploads: 'All uploads have been deleted successfully',
            all: 'All data has been reset successfully'
        };

        return sendSuccess(res, null, 200, messages[type]);
    })
);

export default router;
