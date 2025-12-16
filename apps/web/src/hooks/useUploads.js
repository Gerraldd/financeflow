/**
 * Uploads hooks using TanStack Query
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadsApi } from '../api/uploads';

// Query key factory
export const uploadKeys = {
    all: ['uploads'],
    details: () => [...uploadKeys.all, 'detail'],
    detail: (id) => [...uploadKeys.details(), id],
};

/**
 * Get upload info by ID
 */
export function useUpload(id) {
    return useQuery({
        queryKey: uploadKeys.detail(id),
        queryFn: () => uploadsApi.getById(id),
        enabled: !!id,
    });
}

/**
 * Get upload file URL helper
 */
export function useUploadFileUrl(id) {
    return id ? uploadsApi.getFileUrl(id) : null;
}

/**
 * Upload a receipt
 */
export function useUploadReceipt() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: uploadsApi.uploadReceipt,
        onSuccess: (data) => {
            // Cache the uploaded file info
            queryClient.setQueryData(uploadKeys.detail(data.id), data);
        },
    });
}

/**
 * Delete an upload
 */
export function useDeleteUpload() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: uploadsApi.delete,
        onSuccess: (_, id) => {
            queryClient.removeQueries({ queryKey: uploadKeys.detail(id) });
        },
    });
}
