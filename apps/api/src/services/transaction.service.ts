import { db } from '../db';
import { transactions, categories, receipts } from '../db/schema';
import { eq, and, gte, lte, like, sql, desc, count } from 'drizzle-orm';
import { createPagination } from '../utils';
import type { Transaction, TransactionType, TransactionStatus } from '../types';

export interface ListTransactionsParams {
    userId: string;
    page?: number;
    limit?: number;
    type?: TransactionType;
    categoryId?: string;
    status?: TransactionStatus;
    startDate?: string;
    endDate?: string;
    search?: string;
}

export interface CreateTransactionData {
    userId: string;
    categoryId?: string;
    type: TransactionType;
    amount: string;
    description?: string;
    transactionDate: string;
    status?: TransactionStatus;
    receiptId?: string;
}

export interface UpdateTransactionData {
    categoryId?: string;
    amount?: string;
    description?: string;
    transactionDate?: string;
    status?: TransactionStatus;
    receiptId?: string;
}

export class TransactionService {
    /**
     * List transactions with pagination and filters
     */
    async list(params: ListTransactionsParams) {
        const {
            userId,
            page = 1,
            limit = 10,
            type,
            categoryId,
            status,
            startDate,
            endDate,
            search
        } = params;

        const conditions: any[] = [eq(transactions.userId, userId)];

        if (type) conditions.push(eq(transactions.type, type));
        if (categoryId) conditions.push(eq(transactions.categoryId, categoryId));
        if (status) conditions.push(eq(transactions.status, status));
        if (startDate) conditions.push(gte(transactions.transactionDate, startDate));
        if (endDate) conditions.push(lte(transactions.transactionDate, endDate));
        if (search) conditions.push(like(transactions.description, `%${search}%`));

        const whereClause = and(...conditions);

        // Get data with joins
        const data = await db
            .select({
                transaction: transactions,
                category: categories,
                receipt: receipts,
            })
            .from(transactions)
            .leftJoin(categories, eq(transactions.categoryId, categories.id))
            .leftJoin(receipts, eq(transactions.receiptId, receipts.id))
            .where(whereClause)
            .orderBy(desc(transactions.transactionDate), desc(transactions.createdAt))
            .limit(limit)
            .offset((page - 1) * limit);

        // Get total count
        const [countResult] = await db
            .select({ total: count() })
            .from(transactions)
            .where(whereClause);

        const total = countResult?.total || 0;

        return {
            data: data.map((row) => ({
                ...row.transaction,
                category: row.category,
                receipt: row.receipt,
            })),
            pagination: createPagination(page, limit, total),
        };
    }

    /**
     * Get transaction by ID
     */
    async getById(id: string, userId: string) {
        const result = await db
            .select({
                transaction: transactions,
                category: categories,
                receipt: receipts,
            })
            .from(transactions)
            .leftJoin(categories, eq(transactions.categoryId, categories.id))
            .leftJoin(receipts, eq(transactions.receiptId, receipts.id))
            .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
            .limit(1);

        if (!result[0]) return null;

        return {
            ...result[0].transaction,
            category: result[0].category,
            receipt: result[0].receipt,
        };
    }

    /**
     * Create a new transaction
     */
    async create(data: CreateTransactionData): Promise<Transaction> {
        const [result] = await db
            .insert(transactions)
            .values({
                userId: data.userId,
                categoryId: data.categoryId,
                type: data.type,
                amount: data.amount,
                description: data.description,
                transactionDate: data.transactionDate,
                status: data.status || 'completed',
                receiptId: data.receiptId,
            })
            .returning();

        return result;
    }

    /**
     * Update a transaction
     */
    async update(id: string, userId: string, data: UpdateTransactionData): Promise<Transaction | null> {
        const [result] = await db
            .update(transactions)
            .set({ ...data, updatedAt: new Date() })
            .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
            .returning();

        return result || null;
    }

    /**
     * Delete a transaction
     */
    async delete(id: string, userId: string): Promise<boolean> {
        const result = await db
            .delete(transactions)
            .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
            .returning();

        return result.length > 0;
    }
}

export const transactionService = new TransactionService();
