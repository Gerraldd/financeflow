import { Response } from 'express';

export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

/**
 * Send a success response
 */
export const sendSuccess = <T>(
    res: Response,
    data: T,
    statusCode: number = 200,
    message?: string
): Response => {
    const response: ApiResponse<T> = {
        success: true,
        data,
    };

    if (message) {
        response.message = message;
    }

    return res.status(statusCode).json(response);
};

/**
 * Send a paginated success response
 */
export const sendPaginated = <T>(
    res: Response,
    data: T[],
    pagination: ApiResponse['pagination'],
    statusCode: number = 200
): Response => {
    return res.status(statusCode).json({
        success: true,
        data,
        pagination,
    });
};

/**
 * Send an error response
 */
export const sendError = (
    res: Response,
    error: string,
    statusCode: number = 400
): Response => {
    return res.status(statusCode).json({
        success: false,
        error,
    });
};

/**
 * Send a created response (201)
 */
export const sendCreated = <T>(res: Response, data: T, message?: string): Response => {
    return sendSuccess(res, data, 201, message);
};

/**
 * Send a no content response (204)
 */
export const sendNoContent = (res: Response): Response => {
    return res.status(204).send();
};
