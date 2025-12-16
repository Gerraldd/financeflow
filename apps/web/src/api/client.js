/**
 * Base HTTP client for API requests
 */

const API_BASE_URL = 'http://localhost:3001/api';

/**
 * Custom API error class
 */
export class ApiError extends Error {
    constructor(message, status, data = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

/**
 * Make an API request with proper error handling
 */
async function request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;

    const config = {
        credentials: 'include', // Include cookies for auth
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    // Don't set Content-Type for FormData (let browser set it with boundary)
    if (options.body instanceof FormData) {
        delete config.headers['Content-Type'];
    }

    try {
        const response = await fetch(url, config);

        // Handle no content responses
        if (response.status === 204) {
            return null;
        }

        // Handle file downloads
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/csv')) {
            if (!response.ok) {
                throw new ApiError('Failed to download file', response.status);
            }
            return response.blob();
        }

        const data = await response.json();

        if (!response.ok) {
            throw new ApiError(
                data.message || 'An error occurred',
                response.status,
                data
            );
        }

        return data;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new ApiError(error.message || 'Network error', 0);
    }
}

/**
 * HTTP methods
 */
export const api = {
    get: (endpoint, options = {}) =>
        request(endpoint, { ...options, method: 'GET' }),

    post: (endpoint, body, options = {}) =>
        request(endpoint, {
            ...options,
            method: 'POST',
            body: body instanceof FormData ? body : JSON.stringify(body)
        }),

    patch: (endpoint, body, options = {}) =>
        request(endpoint, {
            ...options,
            method: 'PATCH',
            body: JSON.stringify(body)
        }),

    delete: (endpoint, options = {}) =>
        request(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Build query string from params object
 */
export function buildQueryString(params) {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, value);
        }
    });

    const query = searchParams.toString();
    return query ? `?${query}` : '';
}

export default api;
