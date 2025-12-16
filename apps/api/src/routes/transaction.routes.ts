import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest, asyncHandler, validateBody, validateQuery, validateParams } from '../middleware';
import { transactionService } from '../services';
import { sendSuccess, sendCreated, sendNoContent, sendError, sendPaginated } from '../utils';
import { paginationSchema } from '../utils/pagination';
import { transactionTypeSchema, transactionStatusSchema, uuidSchema, dateSchema, amountSchema } from '../types';

const router = Router();

// All transaction routes require authentication
router.use(requireAuth as any);

// Validation schemas
const listTransactionsQuerySchema = paginationSchema.extend({
    type: transactionTypeSchema.optional(),
    categoryId: uuidSchema.optional(),
    status: transactionStatusSchema.optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    search: z.string().max(100).optional(),
});

const transactionParamsSchema = z.object({
    id: uuidSchema,
});

const createTransactionSchema = z.object({
    categoryId: uuidSchema.optional(),
    type: transactionTypeSchema,
    amount: amountSchema,
    description: z.string().max(500).optional(),
    transactionDate: dateSchema,
    status: transactionStatusSchema.optional(),
    receiptId: uuidSchema.optional(),
});

const updateTransactionSchema = z.object({
    categoryId: uuidSchema.optional(),
    amount: amountSchema.optional(),
    description: z.string().max(500).optional(),
    transactionDate: dateSchema.optional(),
    status: transactionStatusSchema.optional(),
    receiptId: uuidSchema.nullable().optional(),
});

/**
 * GET /api/transactions
 * List transactions with pagination and filters
 */
router.get(
    '/',
    validateQuery(listTransactionsQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const result = await transactionService.list({
            userId: req.user!.id,
            page: req.query.page as any,
            limit: req.query.limit as any,
            type: req.query.type as any,
            categoryId: req.query.categoryId as any,
            status: req.query.status as any,
            startDate: req.query.startDate as any,
            endDate: req.query.endDate as any,
            search: req.query.search as any,
        });

        return sendPaginated(res, result.data, result.pagination);
    })
);

/**
 * GET /api/transactions/:id
 * Get single transaction
 */
router.get(
    '/:id',
    validateParams(transactionParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const transaction = await transactionService.getById(req.params.id, req.user!.id);

        if (!transaction) {
            return sendError(res, 'Transaction not found', 404);
        }

        return sendSuccess(res, transaction);
    })
);

/**
 * POST /api/transactions
 * Create a new transaction
 */
router.post(
    '/',
    validateBody(createTransactionSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const transaction = await transactionService.create({
            userId: req.user!.id,
            ...req.body,
        });

        return sendCreated(res, transaction, 'Transaction created successfully');
    })
);

/**
 * PATCH /api/transactions/:id
 * Update a transaction
 */
router.patch(
    '/:id',
    validateParams(transactionParamsSchema),
    validateBody(updateTransactionSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const transaction = await transactionService.update(
            req.params.id,
            req.user!.id,
            req.body
        );

        if (!transaction) {
            return sendError(res, 'Transaction not found', 404);
        }

        return sendSuccess(res, transaction, 200, 'Transaction updated successfully');
    })
);

/**
 * DELETE /api/transactions/:id
 * Delete a transaction
 */
router.delete(
    '/:id',
    validateParams(transactionParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const deleted = await transactionService.delete(req.params.id, req.user!.id);

        if (!deleted) {
            return sendError(res, 'Transaction not found', 404);
        }

        return sendNoContent(res);
    })
);

export default router;
