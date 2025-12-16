/**
 * User hooks using TanStack Query
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../api/user';

// Query key factory
export const userKeys = {
    all: ['user'],
    current: () => [...userKeys.all, 'current'],
};

/**
 * Get current user profile
 */
export function useCurrentUser() {
    return useQuery({
        queryKey: userKeys.current(),
        queryFn: userApi.getCurrentUser,
    });
}

/**
 * Update current user profile
 */
export function useUpdateUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: userApi.update,
        onSuccess: (data) => {
            queryClient.setQueryData(userKeys.current(), data);
        },
    });
}

/**
 * Delete user account
 */
export function useDeleteAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: userApi.deleteAccount,
        onSuccess: () => {
            // Clear all cached data
            queryClient.clear();
        },
    });
}

/**
 * Reset all user data (transactions and categories)
 */
export function useResetData() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: userApi.resetData,
        onSuccess: () => {
            // Invalidate all related queries
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['reports'] });
        },
    });
}
