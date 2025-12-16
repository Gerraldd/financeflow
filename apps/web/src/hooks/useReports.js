/**
 * Reports hooks using TanStack Query
 */
import { useQuery, useMutation } from '@tanstack/react-query';
import { reportsApi } from '../api/reports';

// Query key factory
export const reportKeys = {
    all: ['reports'],
    summary: (dateRange) => [...reportKeys.all, 'summary', dateRange],
    incomeExpense: (dateRange) => [...reportKeys.all, 'income-expense', dateRange],
    categoryBreakdown: (dateRange) => [...reportKeys.all, 'category-breakdown', dateRange],
};

/**
 * Get financial summary
 */
export function useSummary(dateRange = {}) {
    return useQuery({
        queryKey: reportKeys.summary(dateRange),
        queryFn: () => reportsApi.getSummary(dateRange),
    });
}

/**
 * Get monthly income vs expense data
 */
export function useIncomeExpense(dateRange = {}) {
    return useQuery({
        queryKey: reportKeys.incomeExpense(dateRange),
        queryFn: () => reportsApi.getIncomeExpense(dateRange),
    });
}

/**
 * Get spending by category
 */
export function useCategoryBreakdown(dateRange = {}) {
    return useQuery({
        queryKey: reportKeys.categoryBreakdown(dateRange),
        queryFn: () => reportsApi.getCategoryBreakdown(dateRange),
    });
}

/**
 * Export data as CSV
 */
export function useExportData() {
    return useMutation({
        mutationFn: async (params) => {
            const blob = await reportsApi.exportData(params);

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            return true;
        },
    });
}
