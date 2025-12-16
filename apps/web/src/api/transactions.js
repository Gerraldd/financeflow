/**
 * Transactions API service
 */
import { api, buildQueryString } from './client';

export const transactionsApi = {
    /**
     * List transactions with filters and pagination
     * @param {Object} params
     * @param {number} [params.page=1]
     * @param {number} [params.limit=10]
     * @param {'income' | 'expense'} [params.type]
     * @param {string} [params.categoryId]
     * @param {'pending' | 'completed' | 'cancelled'} [params.status]
     * @param {string} [params.startDate]
     * @param {string} [params.endDate]
     * @param {string} [params.search]
     */
    list: async (params = {}) => {
        const query = buildQueryString(params);
        const response = await api.get(`/transactions${query}`);
        return {
            data: response.data,
            pagination: response.pagination,
        };
    },

    /**
     * Get a single transaction by ID
     * @param {string} id
     */
    getById: async (id) => {
        const response = await api.get(`/transactions/${id}`);
        return response.data;
    },

    /**
     * Create a new transaction
     * @param {Object} data
     * @param {'income' | 'expense'} data.type
     * @param {number} data.amount
     * @param {string} data.transactionDate
     * @param {string} [data.categoryId]
     * @param {string} [data.description]
     * @param {'pending' | 'completed' | 'cancelled'} [data.status]
     * @param {string} [data.receiptId]
     */
    create: async (data) => {
        const response = await api.post('/transactions', data);
        return response.data;
    },

    /**
     * Update a transaction
     * @param {string} id
     * @param {Object} data
     */
    update: async (id, data) => {
        const response = await api.patch(`/transactions/${id}`, data);
        return response.data;
    },

    /**
     * Delete a transaction
     * @param {string} id
     */
    delete: async (id) => {
        await api.delete(`/transactions/${id}`);
    },
};

export default transactionsApi;
