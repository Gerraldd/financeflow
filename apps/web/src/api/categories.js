/**
 * Categories API service
 */
import { api, buildQueryString } from './client';

export const categoriesApi = {
    /**
     * List categories with optional type filter
     * @param {Object} params
     * @param {'income' | 'expense'} [params.type]
     */
    list: async (params = {}) => {
        const query = buildQueryString(params);
        const response = await api.get(`/categories${query}`);
        return response.data;
    },

    /**
     * Get a single category by ID
     * @param {string} id
     */
    getById: async (id) => {
        const response = await api.get(`/categories/${id}`);
        return response.data;
    },

    /**
     * Create a new category
     * @param {Object} data
     * @param {string} data.name
     * @param {'income' | 'expense'} data.type
     * @param {string} [data.description]
     * @param {string} [data.icon]
     * @param {string} [data.color]
     */
    create: async (data) => {
        const response = await api.post('/categories', data);
        return response.data;
    },

    /**
     * Update a category
     * @param {string} id
     * @param {Object} data
     */
    update: async (id, data) => {
        const response = await api.patch(`/categories/${id}`, data);
        return response.data;
    },

    /**
     * Delete a category
     * @param {string} id
     */
    delete: async (id) => {
        await api.delete(`/categories/${id}`);
    },
};

export default categoriesApi;
