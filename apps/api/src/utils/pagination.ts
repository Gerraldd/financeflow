import { z } from 'zod';

export const paginationSchema = z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(50).default(10),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

export interface PaginatedResult<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

/**
 * Calculate pagination offset
 */
export const getOffset = (page: number, limit: number): number => {
    return (page - 1) * limit;
};

/**
 * Create pagination metadata
 */
export const createPagination = (
    page: number,
    limit: number,
    total: number
) => {
    return {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
    };
};
