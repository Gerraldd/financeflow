import { db } from '../db';
import { transactions, categories } from '../db/schema';
import { eq, and, gte, lte, sql, sum } from 'drizzle-orm';

export interface DateRangeParams {
    userId: string;
    startDate?: string;
    endDate?: string;
}

export interface SummaryResult {
    income: string;
    expense: string;
    balance: string;
}

export interface MonthlyData {
    month: string;
    income: string;
    expense: string;
}

export interface CategoryBreakdownItem {
    categoryId: string | null;
    categoryName: string | null;
    categoryIcon: string | null;
    categoryColor: string | null;
    total: string;
    percentage: string;
}

export class ReportService {
    /**
     * Get financial summary (total income, expense, balance)
     */
    async getSummary(params: DateRangeParams): Promise<SummaryResult> {
        const { userId, startDate, endDate } = params;

        const conditions: any[] = [eq(transactions.userId, userId)];
        if (startDate) conditions.push(gte(transactions.transactionDate, startDate));
        if (endDate) conditions.push(lte(transactions.transactionDate, endDate));

        const result = await db
            .select({
                type: transactions.type,
                total: sum(transactions.amount),
            })
            .from(transactions)
            .where(and(...conditions))
            .groupBy(transactions.type);

        const income = result.find((r) => r.type === 'income')?.total || '0';
        const expense = result.find((r) => r.type === 'expense')?.total || '0';
        const balance = (parseFloat(income) - parseFloat(expense)).toFixed(2);

        return { income, expense, balance };
    }

    /**
     * Get income vs expense data by day (for chart)
     */
    async getIncomeExpenseByDay(params: DateRangeParams): Promise<{ date: string; income: string; expense: string }[]> {
        const { userId, startDate, endDate } = params;

        const conditions: any[] = [eq(transactions.userId, userId)];
        if (startDate) conditions.push(gte(transactions.transactionDate, startDate));
        if (endDate) conditions.push(lte(transactions.transactionDate, endDate));

        const result = await db
            .select({
                date: transactions.transactionDate,
                type: transactions.type,
                total: sum(transactions.amount),
            })
            .from(transactions)
            .where(and(...conditions))
            .groupBy(transactions.transactionDate, transactions.type)
            .orderBy(transactions.transactionDate);

        // Transform into { date, income, expense } format
        const dailyData = new Map<string, { income: string; expense: string }>();

        result.forEach((row) => {
            const dateStr = row.date as string;
            if (!dailyData.has(dateStr)) {
                dailyData.set(dateStr, { income: '0', expense: '0' });
            }
            const data = dailyData.get(dateStr)!;
            if (row.type === 'income') data.income = row.total || '0';
            if (row.type === 'expense') data.expense = row.total || '0';
        });

        return Array.from(dailyData.entries()).map(([date, data]) => ({
            date,
            ...data,
        }));
    }

    /**
     * Get income vs expense data by month
     */
    async getIncomeExpenseByMonth(params: DateRangeParams): Promise<MonthlyData[]> {
        const { userId, startDate, endDate } = params;

        const conditions: any[] = [eq(transactions.userId, userId)];
        if (startDate) conditions.push(gte(transactions.transactionDate, startDate));
        if (endDate) conditions.push(lte(transactions.transactionDate, endDate));

        const result = await db
            .select({
                month: sql<string>`to_char(${transactions.transactionDate}::date, 'YYYY-MM')`,
                type: transactions.type,
                total: sum(transactions.amount),
            })
            .from(transactions)
            .where(and(...conditions))
            .groupBy(sql`to_char(${transactions.transactionDate}::date, 'YYYY-MM')`, transactions.type)
            .orderBy(sql`to_char(${transactions.transactionDate}::date, 'YYYY-MM')`);

        // Transform into { month, income, expense } format
        const monthlyData = new Map<string, { income: string; expense: string }>();

        result.forEach((row) => {
            if (!monthlyData.has(row.month)) {
                monthlyData.set(row.month, { income: '0', expense: '0' });
            }
            const data = monthlyData.get(row.month)!;
            if (row.type === 'income') data.income = row.total || '0';
            if (row.type === 'expense') data.expense = row.total || '0';
        });

        return Array.from(monthlyData.entries()).map(([month, data]) => ({
            month,
            ...data,
        }));
    }

    /**
     * Get expense breakdown by category
     */
    async getCategoryBreakdown(params: DateRangeParams): Promise<CategoryBreakdownItem[]> {
        const { userId, startDate, endDate } = params;

        const conditions: any[] = [
            eq(transactions.userId, userId),
            eq(transactions.type, 'expense'),
        ];
        if (startDate) conditions.push(gte(transactions.transactionDate, startDate));
        if (endDate) conditions.push(lte(transactions.transactionDate, endDate));

        const result = await db
            .select({
                categoryId: transactions.categoryId,
                categoryName: categories.name,
                categoryIcon: categories.icon,
                categoryColor: categories.color,
                total: sum(transactions.amount),
            })
            .from(transactions)
            .leftJoin(categories, eq(transactions.categoryId, categories.id))
            .where(and(...conditions))
            .groupBy(
                transactions.categoryId,
                categories.name,
                categories.icon,
                categories.color
            );

        // Calculate percentages
        const grandTotal = result.reduce(
            (acc, r) => acc + parseFloat(r.total || '0'),
            0
        );

        return result.map((r) => ({
            categoryId: r.categoryId,
            categoryName: r.categoryName,
            categoryIcon: r.categoryIcon,
            categoryColor: r.categoryColor,
            total: r.total || '0',
            percentage:
                grandTotal > 0
                    ? ((parseFloat(r.total || '0') / grandTotal) * 100).toFixed(1)
                    : '0',
        }));
    }
}

export const reportService = new ReportService();
