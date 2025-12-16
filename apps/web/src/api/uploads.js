/**
 * Uploads API service
 */
import { api } from './client';

export const uploadsApi = {
    /**
     * Upload a receipt image
     * @param {File} file
     */
    uploadReceipt: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/uploads/receipt', formData);
        return response.data;
    },

    /**
     * Get upload info by ID
     * @param {string} id
     */
    getById: async (id) => {
        const response = await api.get(`/uploads/${id}`);
        return response.data;
    },

    /**
     * Get the URL for the uploaded file
     * @param {string} id
     */
    getFileUrl: (id) => {
        return `http://localhost:3001/api/uploads/${id}/file`;
    },

    /**
     * Delete an upload
     * @param {string} id
     */
    delete: async (id) => {
        await api.delete(`/uploads/${id}`);
    },
};

export default uploadsApi;
