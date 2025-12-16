import { db } from '../db';
import { users, transactions, categories } from '../db/schema';
import { eq } from 'drizzle-orm';
import type { User, NewUser } from '../types';

export class UserService {
    /**
     * Get user by ID
     */
    async getById(id: string): Promise<User | null> {
        const result = await db
            .select()
            .from(users)
            .where(eq(users.id, id))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Get user by email
     */
    async getByEmail(email: string): Promise<User | null> {
        const result = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        return result[0] || null;
    }

    /**
     * Update user profile
     */
    async update(id: string, data: Partial<Pick<User, 'name' | 'avatarUrl'>>): Promise<User | null> {
        const [result] = await db
            .update(users)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(users.id, id))
            .returning();

        return result || null;
    }

    /**
     * Delete user account
     */
    async delete(id: string): Promise<boolean> {
        const result = await db
            .delete(users)
            .where(eq(users.id, id))
            .returning();

        return result.length > 0;
    }

    /**
     * Reset user data based on type
     * @param id User ID
     * @param type Type of data to reset: 'transactions', 'categories', 'uploads', or 'all'
     */
    async resetData(id: string, type: 'transactions' | 'categories' | 'uploads' | 'all' = 'all'): Promise<boolean> {
        // Delete transactions if type is 'transactions' or 'all'
        if (type === 'transactions' || type === 'all') {
            await db
                .delete(transactions)
                .where(eq(transactions.userId, id));
        }

        // Delete categories if type is 'categories' or 'all'
        if (type === 'categories' || type === 'all') {
            await db
                .delete(categories)
                .where(eq(categories.userId, id));
        }

        // Note: uploads deletion would go here if implemented
        // Currently uploads are tied to transactions via receiptId

        return true;
    }
}

export const userService = new UserService();
