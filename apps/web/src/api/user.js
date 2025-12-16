/**
 * User API service
 */
import { api } from './client';

export const userApi = {
    /**
     * Get current user profile
     */
    getCurrentUser: async () => {
        const response = await api.get('/users/me');
        return response.data;
    },

    /**
     * Update current user profile
     * @param {Object} data
     * @param {string} [data.name]
     * @param {string} [data.avatarUrl]
     */
    update: async (data) => {
        const response = await api.patch('/users/me', data);
        return response.data;
    },

    /**
     * Delete current user account
     */
    deleteAccount: async () => {
        await api.delete('/users/me');
    },

    /**
     * Reset user data based on type
     * @param {'transactions' | 'categories' | 'uploads' | 'all'} [type='all'] - Type of data to reset
     */
    resetData: async (type = 'all') => {
        const response = await api.post('/users/reset-data', { type });
        return response;
    },
};

export default userApi;
