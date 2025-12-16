import { db } from '../db';
import { categories } from '../db/schema';
import { eq, and, isNull, or } from 'drizzle-orm';
import type { Category, NewCategory, CategoryType } from '../types';

export interface CreateCategoryData {
    userId: string;
    name: string;
    description?: string;
    icon?: string;
    color?: string;
    type: CategoryType;
}

export interface ListCategoriesParams {
    userId: string;
    type?: CategoryType;
}

export class CategoryService {
    /**
     * List categories for a user (includes default categories)
     */
    async list(params: ListCategoriesParams): Promise<Category[]> {
        const { userId, type } = params;

        // Get user's categories AND default categories (userId is null)
        const conditions = [
            or(eq(categories.userId, userId), isNull(categories.userId))
        ];

        if (type) {
            conditions.push(eq(categories.type, type));
        }

        const result = await db
            .select()
            .from(categories)
            .where(and(...conditions))
            .orderBy(categories.name);

        return result;
    }

    /**
     * Get category by ID
     */
    async getById(id: string, userId: string): Promise<Category | null> {
        const result = await db
            .select()
            .from(categories)
            .where(
                and(
                    eq(categories.id, id),
                    or(eq(categories.userId, userId), isNull(categories.userId))
                )
            )
            .limit(1);

        return result[0] || null;
    }

    /**
     * Create a new category
     */
    async create(data: CreateCategoryData): Promise<Category> {
        const [result] = await db
            .insert(categories)
            .values({
                userId: data.userId,
                name: data.name,
                description: data.description,
                icon: data.icon,
                color: data.color,
                type: data.type,
                isDefault: false,
            })
            .returning();

        return result;
    }

    /**
     * Update a category
     */
    async update(
        id: string,
        userId: string,
        data: Partial<Omit<CreateCategoryData, 'userId' | 'type'>>
    ): Promise<Category | null> {
        // Only allow updating user's own categories (not defaults)
        const [result] = await db
            .update(categories)
            .set({ ...data, updatedAt: new Date() })
            .where(and(eq(categories.id, id), eq(categories.userId, userId)))
            .returning();

        return result || null;
    }

    /**
     * Delete a category
     */
    async delete(id: string, userId: string): Promise<boolean> {
        // Only allow deleting user's own categories (not defaults)
        const result = await db
            .delete(categories)
            .where(and(eq(categories.id, id), eq(categories.userId, userId)))
            .returning();

        return result.length > 0;
    }

    /**
     * Copy default categories to a new user
     */
    async copyDefaultsToUser(userId: string): Promise<void> {
        const defaults = await db
            .select()
            .from(categories)
            .where(and(isNull(categories.userId), eq(categories.isDefault, true)));

        if (defaults.length > 0) {
            await db.insert(categories).values(
                defaults.map((cat) => ({
                    userId,
                    name: cat.name,
                    description: cat.description,
                    icon: cat.icon,
                    color: cat.color,
                    type: cat.type,
                    isDefault: false,
                }))
            );
        }
    }
}

export const categoryService = new CategoryService();
