import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest, asyncHandler, validateBody, validateQuery, validateParams } from '../middleware';
import { categoryService } from '../services';
import { sendSuccess, sendCreated, sendNoContent, sendError } from '../utils';
import { categoryTypeSchema, uuidSchema } from '../types';

const router = Router();

// All category routes require authentication
router.use(requireAuth as any);

// Validation schemas
const listCategoriesQuerySchema = z.object({
    type: categoryTypeSchema.optional(),
});

const categoryParamsSchema = z.object({
    id: uuidSchema,
});

const createCategorySchema = z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(255).optional(),
    icon: z.string().max(50).optional(),
    color: z.string().max(50).optional(),
    type: categoryTypeSchema,
});

const updateCategorySchema = z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(255).optional(),
    icon: z.string().max(50).optional(),
    color: z.string().max(50).optional(),
});

/**
 * GET /api/categories
 * List user categories (includes defaults)
 */
router.get(
    '/',
    validateQuery(listCategoriesQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const categories = await categoryService.list({
            userId: req.user!.id,
            type: req.query.type as any,
        });

        return sendSuccess(res, categories);
    })
);

/**
 * GET /api/categories/:id
 * Get single category
 */
router.get(
    '/:id',
    validateParams(categoryParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const category = await categoryService.getById(req.params.id, req.user!.id);

        if (!category) {
            return sendError(res, 'Category not found', 404);
        }

        return sendSuccess(res, category);
    })
);

/**
 * POST /api/categories
 * Create a new category
 */
router.post(
    '/',
    validateBody(createCategorySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const category = await categoryService.create({
            userId: req.user!.id,
            ...req.body,
        });

        return sendCreated(res, category, 'Category created successfully');
    })
);

/**
 * PATCH /api/categories/:id
 * Update a category
 */
router.patch(
    '/:id',
    validateParams(categoryParamsSchema),
    validateBody(updateCategorySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const category = await categoryService.update(
            req.params.id,
            req.user!.id,
            req.body
        );

        if (!category) {
            return sendError(res, 'Category not found or cannot be modified', 404);
        }

        return sendSuccess(res, category, 200, 'Category updated successfully');
    })
);

/**
 * DELETE /api/categories/:id
 * Delete a category
 */
router.delete(
    '/:id',
    validateParams(categoryParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const deleted = await categoryService.delete(req.params.id, req.user!.id);

        if (!deleted) {
            return sendError(res, 'Category not found or cannot be deleted', 404);
        }

        return sendNoContent(res);
    })
);

export default router;
