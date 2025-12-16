/**
 * Custom Hooks
 * Re-export all hooks for easy imports
 */

// Auth hooks
export { useSession, useSignIn, useSignUp, useSignOut } from './useAuth';

// Data fetching hooks
export {
    useCategories,
    useCategory,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
    categoryKeys,
} from './useCategories';

export {
    useTransactions,
    useTransaction,
    useCreateTransaction,
    useUpdateTransaction,
    useDeleteTransaction,
    transactionKeys,
} from './useTransactions';

export {
    useSummary,
    useIncomeExpense,
    useCategoryBreakdown,
    useExportData,
    reportKeys,
} from './useReports';

export {
    useUpload,
    useUploadFileUrl,
    useUploadReceipt,
    useDeleteUpload,
    uploadKeys,
} from './useUploads';

export {
    useCurrentUser,
    useUpdateUser,
    useDeleteAccount,
    useResetData,
    userKeys,
} from './useUser';
