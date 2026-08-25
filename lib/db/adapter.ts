/**
 * Database Adapter
 * Provides a unified interface to work with both local PostgreSQL and Supabase
 */

import { getDatabase, getDatabaseInfo } from './index';
import { eq, desc, ilike } from 'drizzle-orm';
import {
  users,
  categories,
  products,
  orders,
  loyaltyTransactions,
  type User,
  type NewUser,
  type Category,
  type NewCategory,
  type Product,
  type NewProduct,
  type Order,
  type NewOrder,
  type LoyaltyTransaction,
  type NewLoyaltyTransaction,
} from './schema';

export class DatabaseAdapter {
  /**
   * Get current database information
   */
  static getInfo() {
    return getDatabaseInfo();
  }

  /**
   * USERS OPERATIONS
   */
  static async getUserById(userId: string): Promise<User | undefined> {
    const db = getDatabase();
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });
    return user;
  }

  static async getUserByEmail(email: string): Promise<User | undefined> {
    const db = getDatabase();
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    return user;
  }

  static async createUser(data: NewUser): Promise<User> {
    const db = getDatabase();
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  static async updateUser(userId: string, data: Partial<User>): Promise<User> {
    const db = getDatabase();
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  /**
   * CATEGORIES OPERATIONS
   */
  static async getAllCategories(): Promise<Category[]> {
    const db = getDatabase();
    return await db.query.categories.findMany({
      orderBy: desc(categories.createdAt),
    });
  }

  static async getCategoryById(categoryId: string): Promise<Category | undefined> {
    const db = getDatabase();
    return await db.query.categories.findFirst({
      where: eq(categories.id, categoryId),
    });
  }

  static async createCategory(data: NewCategory): Promise<Category> {
    const db = getDatabase();
    const [category] = await db.insert(categories).values(data).returning();
    return category;
  }

  static async updateCategory(
    categoryId: string,
    data: Partial<Category>
  ): Promise<Category> {
    const db = getDatabase();
    const [category] = await db
      .update(categories)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(categories.id, categoryId))
      .returning();
    return category;
  }

  static async deleteCategory(categoryId: string): Promise<void> {
    const db = getDatabase();
    await db.delete(categories).where(eq(categories.id, categoryId));
  }

  /**
   * PRODUCTS OPERATIONS
   */
  static async getAllProducts(): Promise<Product[]> {
    const db = getDatabase();
    return await db.query.products.findMany({
      with: { category: true },
      orderBy: desc(products.createdAt),
    });
  }

  static async getProductById(productId: string): Promise<Product | undefined> {
    const db = getDatabase();
    return await db.query.products.findFirst({
      where: eq(products.id, productId),
      with: { category: true },
    });
  }

  static async getProductsByCategory(categoryId: string): Promise<Product[]> {
    const db = getDatabase();
    return await db.query.products.findMany({
      where: eq(products.categoryId, categoryId),
      with: { category: true },
      orderBy: desc(products.createdAt),
    });
  }

  static async searchProducts(query: string): Promise<Product[]> {
    const db = getDatabase();
    return await db.query.products.findMany({
      where: ilike(products.name, `%${query}%`),
      with: { category: true },
      orderBy: desc(products.createdAt),
    });
  }

  static async createProduct(data: NewProduct): Promise<Product> {
    const db = getDatabase();
    const [product] = await db.insert(products).values(data).returning();
    return product;
  }

  static async updateProduct(productId: string, data: Partial<Product>): Promise<Product> {
    const db = getDatabase();
    const [product] = await db
      .update(products)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning();
    return product;
  }

  static async deleteProduct(productId: string): Promise<void> {
    const db = getDatabase();
    await db.delete(products).where(eq(products.id, productId));
  }

  /**
   * ORDERS OPERATIONS
   */
  static async getAllOrders(): Promise<Order[]> {
    const db = getDatabase()
    return await db.query.orders.findMany({
      with: {
        customer: true,
        product: { with: { category: true } },
      },
      orderBy: desc(orders.createdAt),
    });
  }

  static async getOrderById(orderId: string): Promise<Order | undefined> {
    const db = getDatabase();
    return await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
      with: {
        customer: true,
        product: { with: { category: true } },
      },
    });
  }

  static async getUserOrders(customerId: string): Promise<Order[]> {
    const db = getDatabase();
    return await db.query.orders.findMany({
      where: eq(orders.customerId, customerId),
      with: {
        product: { with: { category: true } },
      },
      orderBy: desc(orders.createdAt),
    });
  }

  static async getOrdersByStatus(status: string): Promise<Order[]> {
    const db = getDatabase();
    return await db.query.orders.findMany({
      where: eq(orders.status, status),
      with: {
        customer: true,
        product: { with: { category: true } },
      },
      orderBy: desc(orders.createdAt),
    });
  }

  static async createOrder(data: NewOrder): Promise<Order> {
    const db = getDatabase();
    const [order] = await db.insert(orders).values(data).returning();
    return order;
  }

  static async updateOrder(orderId: string, data: Partial<Order>): Promise<Order> {
    const db = getDatabase();
    const [order] = await db
      .update(orders)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();
    return order;
  }

  static async deleteOrder(orderId: string): Promise<void> {
    const db = getDatabase();
    await db.delete(orders).where(eq(orders.id, orderId));
  }

  /**
   * ANALYTICS
   */
  static async getAnalytics() {
    const db = getDatabase();

    // Use select() for plain data without relations
    const totalProducts = await db.select().from(products);
    const totalOrders = await db.select().from(orders);
    const totalUsers = await db.select().from(users);

    const totalRevenue = totalOrders.reduce((sum: number, order: typeof orders.$inferSelect) => sum + order.totalPrice, 0);
    const pendingOrders = totalOrders.filter((order: typeof orders.$inferSelect) => order.status === 'pending');

    return {
      totalProducts: totalProducts.length,
      totalOrders: totalOrders.length,
      totalUsers: totalUsers.length,
      totalRevenue,
      pendingOrders: pendingOrders.length,
    };
  }

  /**
   * LOYALTY TRANSACTIONS OPERATIONS
   */
  static async createLoyaltyTransaction(data: NewLoyaltyTransaction): Promise<LoyaltyTransaction> {
    const db = getDatabase();
    const [transaction] = await db.insert(loyaltyTransactions).values(data).returning();
    return transaction;
  }

  static async getLoyaltyTransactionByOrderId(orderId: string): Promise<LoyaltyTransaction | undefined> {
    const db = getDatabase();
    return await db.query.loyaltyTransactions.findFirst({
      where: eq(loyaltyTransactions.orderId, orderId),
    });
  }

  static async getUserLoyaltyTransactions(userId: string): Promise<LoyaltyTransaction[]> {
    const db = getDatabase();
    return await db.query.loyaltyTransactions.findMany({
      where: eq(loyaltyTransactions.userId, userId),
      orderBy: desc(loyaltyTransactions.createdAt),
    });
  }

  static async getUserLoyaltyBalance(userId: string): Promise<number> {
    const db = getDatabase();
    const transactions = await db.query.loyaltyTransactions.findMany({
      where: eq(loyaltyTransactions.userId, userId),
    });
    
    // Sum all reward amounts
    return transactions.reduce((total, tx) => {
      const rewardAmount = typeof tx.rewardAmount === 'string' 
        ? parseFloat(tx.rewardAmount) 
        : Number(tx.rewardAmount);
      return total + rewardAmount;
    }, 0);
  }
}

export type * from './schema';
