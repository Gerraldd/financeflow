import { db } from '../db';
import { receipts } from '../db/schema';
import { eq } from 'drizzle-orm';
import { env } from '../config';
import path from 'path';
import fs from 'fs/promises';
import type { Receipt } from '../types';

export interface UploadReceiptData {
    fileName: string;
    filePath: string;
    mimeType: string;
    fileSize: number;
}

export class UploadService {
    private uploadDir: string;

    constructor() {
        this.uploadDir = env.UPLOAD_DIR;
    }

    /**
     * Ensure upload directory exists
     */
    async ensureUploadDir(): Promise<void> {
        try {
            await fs.access(this.uploadDir);
        } catch {
            await fs.mkdir(this.uploadDir, { recursive: true });
        }
    }

    /**
     * Save receipt metadata to database
     */
    async saveReceipt(data: UploadReceiptData): Promise<Receipt> {
        const [result] = await db
            .insert(receipts)
            .values({
                fileName: data.fileName,
                filePath: data.filePath,
                mimeType: data.mimeType,
                fileSize: data.fileSize,
            })
            .returning();

        return result;
    }

    /**
     * Get receipt by ID
     */
    async getById(id: string): Promise<Receipt | null> {
        const result = await db
            .select()
            .from(receipts)
            .where(eq(receipts.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Delete receipt and its file
     */
    async delete(id: string): Promise<boolean> {
        const receipt = await this.getById(id);

        if (!receipt) return false;

        // Delete file from disk
        try {
            await fs.unlink(receipt.filePath);
        } catch (error) {
            console.error('Error deleting file:', error);
            // Continue even if file deletion fails
        }

        // Delete from database
        const result = await db
            .delete(receipts)
            .where(eq(receipts.id, id))
            .returning();

        return result.length > 0;
    }

    /**
     * Generate unique filename for upload
     */
    generateFileName(originalName: string): string {
        const ext = path.extname(originalName);
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8);
        return `receipt_${timestamp}_${random}${ext}`;
    }

    /**
     * Get full file path for a filename
     */
    getFilePath(fileName: string): string {
        return path.join(this.uploadDir, fileName);
    }
}

export const uploadService = new UploadService();
