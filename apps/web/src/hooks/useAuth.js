/**
 * Auth hooks using Better Auth React client
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authClient, useSession as useBetterAuthSession } from '../api/auth';

/**
 * Get current session
 * Re-export from Better Auth for convenience
 */
export const useSession = useBetterAuthSession;

/**
 * Sign in mutation
 */
export function useSignIn() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ email, password }) => {
            const result = await authClient.signIn.email({
                email,
                password,
            });
            if (result.error) {
                throw new Error(result.error.message || 'Sign in failed');
            }
            return result.data;
        },
        onSuccess: () => {
            // Invalidate session query to refetch
            queryClient.invalidateQueries({ queryKey: ['session'] });
        },
    });
}

/**
 * Sign up mutation
 */
export function useSignUp() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ email, password, name }) => {
            const result = await authClient.signUp.email({
                email,
                password,
                name,
            });
            if (result.error) {
                throw new Error(result.error.message || 'Sign up failed');
            }
            return result.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['session'] });
        },
    });
}

/**
 * Sign out mutation
 */
export function useSignOut() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const result = await authClient.signOut();
            if (result.error) {
                throw new Error(result.error.message || 'Sign out failed');
            }
            return result.data;
        },
        onSuccess: () => {
            // Clear all cached data on sign out
            queryClient.clear();
        },
    });
}
