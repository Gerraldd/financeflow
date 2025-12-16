/**
 * Reports API service
 */
import { api, buildQueryString } from './client';

export const reportsApi = {
    /**
     * Get financial summary (totals)
     * @param {Object} params
     * @param {string} [params.startDate]
     * @param {string} [params.endDate]
     */
    getSummary: async (params = {}) => {
        const query = buildQueryString(params);
        const response = await api.get(`/reports/summary${query}`);
        return response.data;
    },

    /**
     * Get monthly income vs expense data
     * @param {Object} params
     * @param {string} [params.startDate]
     * @param {string} [params.endDate]
     */
    getIncomeExpense: async (params = {}) => {
        const query = buildQueryString(params);
        const response = await api.get(`/reports/income-expense${query}`);
        return response.data;
    },

    /**
     * Get spending by category
     * @param {Object} params
     * @param {string} [params.startDate]
     * @param {string} [params.endDate]
     */
    getCategoryBreakdown: async (params = {}) => {
        const query = buildQueryString(params);
        const response = await api.get(`/reports/category-breakdown${query}`);
        return response.data;
    },

    /**
     * Export data as CSV
     * @param {Object} params
     * @param {'csv' | 'pdf'} [params.format='csv']
     * @param {string} [params.startDate]
     * @param {string} [params.endDate]
     * @param {boolean} [params.includeDetails=true]
     */
    exportData: async (params = {}) => {
        const query = buildQueryString({ format: 'csv', ...params });
        const blob = await api.get(`/reports/export${query}`);
        return blob;
    },
};

export default reportsApi;
