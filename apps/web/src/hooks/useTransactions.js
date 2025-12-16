/**
 * Transactions hooks using TanStack Query
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi } from '../api/transactions';

// Query key factory
export const transactionKeys = {
    all: ['transactions'],
    lists: () => [...transactionKeys.all, 'list'],
    list: (filters) => [...transactionKeys.lists(), filters],
    details: () => [...transactionKeys.all, 'detail'],
    detail: (id) => [...transactionKeys.details(), id],
};

/**
 * Get transactions with filters and pagination
 */
export function useTransactions(filters = {}) {
    return useQuery({
        queryKey: transactionKeys.list(filters),
        queryFn: () => transactionsApi.list(filters),
        keepPreviousData: true, // Good for pagination
    });
}

/**
 * Get a single transaction by ID
 */
export function useTransaction(id) {
    return useQuery({
        queryKey: transactionKeys.detail(id),
        queryFn: () => transactionsApi.getById(id),
        enabled: !!id,
    });
}

/**
 * Create a new transaction
 */
export function useCreateTransaction() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionsApi.create,
        onSuccess: () => {
            // Invalidate transaction lists and reports
            queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
        },
    });
}

/**
 * Update a transaction
 */
export function useUpdateTransaction() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, ...data }) => transactionsApi.update(id, data),
        onSuccess: (data, { id }) => {
            queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
            queryClient.invalidateQueries({ queryKey: transactionKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
        },
    });
}

/**
 * Delete a transaction
 */
export function useDeleteTransaction() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: transactionsApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: transactionKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
        },
    });
}
