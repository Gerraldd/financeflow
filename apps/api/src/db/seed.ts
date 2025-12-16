import { db } from './index';
import { categories } from './schema';
import 'dotenv/config';

const defaultCategories = [
    // Income categories
    { name: 'Salary', description: 'Monthly recurring', icon: 'work', color: 'blue', type: 'income' as const, isDefault: true },
    { name: 'Freelance', description: 'Client projects', icon: 'laptop_mac', color: 'orange', type: 'income' as const, isDefault: true },
    { name: 'Investments', description: 'Dividends & gains', icon: 'trending_up', color: 'purple', type: 'income' as const, isDefault: true },
    { name: 'Other Income', description: 'Miscellaneous', icon: 'redeem', color: 'teal', type: 'income' as const, isDefault: true },

    // Expense categories
    { name: 'Food & Drink', description: 'Restaurants & groceries', icon: 'restaurant', color: 'orange', type: 'expense' as const, isDefault: true },
    { name: 'Shopping', description: 'Retail purchases', icon: 'shopping_cart', color: 'pink', type: 'expense' as const, isDefault: true },
    { name: 'Transport', description: 'Gas, transit, rideshare', icon: 'local_gas_station', color: 'red', type: 'expense' as const, isDefault: true },
    { name: 'Entertainment', description: 'Movies, games, etc.', icon: 'movie', color: 'purple', type: 'expense' as const, isDefault: true },
    { name: 'Bills & Utilities', description: 'Recurring bills', icon: 'bolt', color: 'yellow', type: 'expense' as const, isDefault: true },
    { name: 'Health', description: 'Medical & fitness', icon: 'fitness_center', color: 'teal', type: 'expense' as const, isDefault: true },
    { name: 'Subscription', description: 'Monthly services', icon: 'subscriptions', color: 'green', type: 'expense' as const, isDefault: true },
    { name: 'Groceries', description: 'Supermarket purchases', icon: 'shopping_bag', color: 'green', type: 'expense' as const, isDefault: true },
    { name: 'Dining', description: 'Restaurants & cafes', icon: 'restaurant', color: 'purple', type: 'expense' as const, isDefault: true },
];

const seed = async () => {
    console.log('🌱 Seeding default categories...');

    try {
        // Insert default categories (no userId = global defaults)
        await db.insert(categories).values(defaultCategories);

        console.log(`✅ Seeded ${defaultCategories.length} default categories`);
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }

    process.exit(0);
};

seed();
