import { Router, Response } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import { requireAuth, AuthenticatedRequest, asyncHandler, validateParams } from '../middleware';
import { uploadService } from '../services';
import { sendSuccess, sendCreated, sendNoContent, sendError } from '../utils';
import { uuidSchema } from '../types';
import { env } from '../config';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        await uploadService.ensureUploadDir();
        cb(null, env.UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueName = uploadService.generateFileName(file.originalname);
        cb(null, uniqueName);
    },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: env.MAX_FILE_SIZE,
    },
});

// All upload routes require authentication
router.use(requireAuth as any);

// Validation schemas
const uploadParamsSchema = z.object({
    id: uuidSchema,
});

/**
 * POST /api/uploads/receipt
 * Upload a receipt image
 */
router.post(
    '/receipt',
    upload.single('file'),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.file) {
            return sendError(res, 'No file uploaded', 400);
        }

        const receipt = await uploadService.saveReceipt({
            fileName: req.file.filename,
            filePath: req.file.path,
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
        });

        return sendCreated(res, receipt, 'Receipt uploaded successfully');
    })
);

/**
 * GET /api/uploads/:id
 * Get uploaded file info
 */
router.get(
    '/:id',
    validateParams(uploadParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const receipt = await uploadService.getById(req.params.id);

        if (!receipt) {
            return sendError(res, 'File not found', 404);
        }

        return sendSuccess(res, receipt);
    })
);

/**
 * GET /api/uploads/:id/file
 * Serve the actual file
 */
router.get(
    '/:id/file',
    validateParams(uploadParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const receipt = await uploadService.getById(req.params.id);

        if (!receipt) {
            return sendError(res, 'File not found', 404);
        }

        res.sendFile(path.resolve(receipt.filePath));
    })
);

/**
 * DELETE /api/uploads/:id
 * Delete an uploaded file
 */
router.delete(
    '/:id',
    validateParams(uploadParamsSchema),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const deleted = await uploadService.delete(req.params.id);

        if (!deleted) {
            return sendError(res, 'File not found', 404);
        }

        return sendNoContent(res);
    })
);

export default router;
