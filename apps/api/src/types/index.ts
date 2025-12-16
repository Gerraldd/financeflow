import { z } from 'zod';

// Common ID schema
export const uuidSchema = z.string().uuid();

// Transaction types
export const transactionTypeSchema = z.enum(['income', 'expense']);
export type TransactionType = z.infer<typeof transactionTypeSchema>;

// Transaction status
export const transactionStatusSchema = z.enum(['pending', 'completed', 'cancelled']);
export type TransactionStatus = z.infer<typeof transactionStatusSchema>;

// Category type
export const categoryTypeSchema = z.enum(['income', 'expense']);
export type CategoryType = z.infer<typeof categoryTypeSchema>;

// Date format (YYYY-MM-DD)
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)');

// Decimal amount - allow up to 6 decimal places for currency conversion precision
export const amountSchema = z.string().regex(/^\d+(\.\d{1,6})?$/, 'Invalid amount format');

// Export format
export const exportFormatSchema = z.enum(['csv', 'pdf']);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

// Re-export useful types from schema
export type { User, NewUser } from '../db/schema/users';
export type { Session, NewSession } from '../db/schema/sessions';
export type { Account, NewAccount } from '../db/schema/accounts';
export type { Category, NewCategory } from '../db/schema/categories';
export type { Receipt, NewReceipt } from '../db/schema/receipts';
export type { Transaction, NewTransaction } from '../db/schema/transactions';
