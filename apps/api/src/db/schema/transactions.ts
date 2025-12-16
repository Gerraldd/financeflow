import { pgTable, uuid, decimal, text, date, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { users } from './users';
import { categories } from './categories';
import { receipts } from './receipts';

export const transactionTypeEnum = pgEnum('transaction_type', ['income', 'expense']);
export const transactionStatusEnum = pgEnum('transaction_status', ['pending', 'completed', 'cancelled']);

export const transactions = pgTable('transactions', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }), // Changed to text
    categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
    type: transactionTypeEnum('type').notNull(),
    amount: decimal('amount', { precision: 12, scale: 6 }).notNull(), // 6 decimals for currency conversion precision
    description: text('description'),
    transactionDate: date('transaction_date').notNull(),
    status: transactionStatusEnum('status').default('completed').notNull(),
    receiptId: uuid('receipt_id').references(() => receipts.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
