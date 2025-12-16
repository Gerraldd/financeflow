import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest, asyncHandler, validateQuery } from '../middleware';
import { reportService, transactionService } from '../services';
import { sendSuccess, sendError } from '../utils';
import { dateSchema, exportFormatSchema } from '../types';
import { stringify } from 'csv-stringify/sync';

const router = Router();

// All report routes require authentication
router.use(requireAuth as any);

// Validation schemas
const dateRangeQuerySchema = z.object({
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
});

const exportQuerySchema = dateRangeQuerySchema.extend({
    format: exportFormatSchema.default('csv'),
    includeDetails: z.coerce.boolean().default(true),
});

/**
 * GET /api/reports/summary
 * Get financial summary (totals)
 */
router.get(
    '/summary',
    validateQuery(dateRangeQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const summary = await reportService.getSummary({
            userId: req.user!.id,
            startDate: req.query.startDate as any,
            endDate: req.query.endDate as any,
        });

        // Transform to match frontend expectations
        const response = {
            totalIncome: summary.income,
            totalExpense: summary.expense,
            balance: summary.balance,
            // Placeholder for change percentages (would need historical data to calculate)
            incomeChange: 0,
            expenseChange: 0,
            balanceChange: 0,
        };

        return sendSuccess(res, response);
    })
);

/**
 * GET /api/reports/income-expense
 * Get daily income vs expense data for charts
 */
router.get(
    '/income-expense',
    validateQuery(dateRangeQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const data = await reportService.getIncomeExpenseByDay({
            userId: req.user!.id,
            startDate: req.query.startDate as any,
            endDate: req.query.endDate as any,
        });

        return sendSuccess(res, data);
    })
);

/**
 * GET /api/reports/category-breakdown
 * Get spending by category
 */
router.get(
    '/category-breakdown',
    validateQuery(dateRangeQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const data = await reportService.getCategoryBreakdown({
            userId: req.user!.id,
            startDate: req.query.startDate as any,
            endDate: req.query.endDate as any,
        });

        return sendSuccess(res, data);
    })
);

/**
 * GET /api/reports/export
 * Export data as CSV or PDF
 */
router.get(
    '/export',
    validateQuery(exportQuerySchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { format, startDate, endDate, includeDetails } = req.query as any;

        // Get transactions for the date range
        const result = await transactionService.list({
            userId: req.user!.id,
            startDate,
            endDate,
            limit: 1000, // Max export size
        });

        if (format === 'csv') {
            // Generate CSV
            const csvData = result.data.map((t: any) => ({
                Date: t.transactionDate,
                Description: t.description || '',
                Category: t.category?.name || 'Uncategorized',
                Type: t.type,
                Status: t.status,
                Amount: t.type === 'expense' ? `-${t.amount}` : t.amount,
            }));

            const csv = stringify(csvData, { header: true });

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', 'attachment; filename="transactions.csv"');
            return res.send(csv);
        } else {
            // For PDF, return JSON for now (PDF generation would require additional setup)
            // In production, you'd use pdfkit or similar
            return sendError(res, 'PDF export is not yet implemented', 501);
        }
    })
);

export default router;
