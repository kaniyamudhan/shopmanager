import { 
  users, companies, products, orders, customers, faqs, categories, orderItems, payments,
  type User, type InsertUser, type Company, type InsertCompany, 
  type Product, type InsertProduct, type Order, type InsertOrder,
  type Customer, type InsertCustomer, type FAQ, type InsertFAQ,
  type Category, type OrderItem, type Payment
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or, count, sum, type SQL } from "drizzle-orm";
import { nanoid } from "nanoid";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;

  // Company methods
  getCompany(userId: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company>;

  // Product methods
  getProducts(userId: string, filters?: any): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Category methods
  getCategories(): Promise<Category[]>;
  createCategory(name: string, description?: string): Promise<Category>;

  // Order methods
  getOrders(userId: string, filters?: any): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order>;
  getOrderWithItems(id: string): Promise<any>;

  // Customer methods
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;

  // FAQ methods
  getFaqs(userId: string, filters?: any): Promise<FAQ[]>;
  getFaq(id: string): Promise<FAQ | undefined>;
  createFaq(faq: InsertFAQ): Promise<FAQ>;
  updateFaq(id: string, faq: Partial<InsertFAQ>): Promise<FAQ>;
  deleteFaq(id: string): Promise<void>;

  // Analytics methods
  getDashboardStats(userId: string): Promise<any>;
  getPaymentStats(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = nanoid();
    await db.insert(users).values({ id, ...insertUser } as any);
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user as User;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    await db
      .update(users)
      .set({ stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId })
      .where(eq(users.id, userId));
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return user as User;
  }

  async getCompany(userId: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.userId, userId));
    return company || undefined;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const id = nanoid();
    await db.insert(companies).values({ id, ...company } as any);
    const [newCompany] = await db.select().from(companies).where(eq(companies.id, id));
    return newCompany as Company;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company> {
    await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id));
    const [updatedCompany] = await db.select().from(companies).where(eq(companies.id, id));
    return updatedCompany as Company;
  }

  async getProducts(userId: string, filters?: any): Promise<Product[]> {
    const conditions: SQL[] = [eq(products.userId, userId)];
    
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      conditions.push(
        or(
          like(products.title, searchTerm),
          like(products.sku, searchTerm)
        )
      );
    }
    
    if (filters?.category) {
      conditions.push(eq(products.categoryId, filters.category));
    }
    
    if (filters?.status) {
      conditions.push(eq(products.status, filters.status));
    }

    const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
    return await db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = nanoid();
    await db.insert(products).values({ id, ...product } as any);
    const [newProduct] = await db.select().from(products).where(eq(products.id, id));
    return newProduct as Product;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id));
    const [updatedProduct] = await db.select().from(products).where(eq(products.id, id));
    return updatedProduct as Product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(name: string, description?: string): Promise<Category> {
    const id = nanoid();
    await db
      .insert(categories)
      .values({ id, name, description } as any);
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category as Category;
  }

  async getOrders(userId: string, filters?: any): Promise<Order[]> {
    const conditions: SQL[] = [eq(orders.userId, userId)];
    
    if (filters?.search) {
      conditions.push(like(orders.orderNumber, `%${filters.search}%`));
    }
    
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    
    if (filters?.paymentStatus) {
      conditions.push(eq(orders.paymentStatus, filters.paymentStatus));
    }

    const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
    return await db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const id = nanoid();
    await db.insert(orders).values({ id, ...order } as any);
    const [newOrder] = await db.select().from(orders).where(eq(orders.id, id));
    return newOrder as Order;
  }

  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order> {
    await db
      .update(orders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(orders.id, id));
    const [updatedOrder] = await db.select().from(orders).where(eq(orders.id, id));
    return updatedOrder as Order;
  }

  async getOrderWithItems(id: string): Promise<any> {
    const orderQuery = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orders.id, id));

    return orderQuery;
  }

  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const id = nanoid();
    await db.insert(customers).values({ id, ...customer } as any);
    const [newCustomer] = await db.select().from(customers).where(eq(customers.id, id));
    return newCustomer as Customer;
  }

  async getFaqs(userId: string, filters?: any): Promise<FAQ[]> {
    const conditions: SQL[] = [eq(faqs.userId, userId)];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(faqs.question, `%${filters.search}%`),
          like(faqs.answer, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.category) {
      conditions.push(eq(faqs.category, filters.category));
    }
    
    if (filters?.status) {
      conditions.push(eq(faqs.status, filters.status));
    }

    const whereClause = conditions.length > 1 ? and(...conditions) : conditions[0];
    return await db
      .select()
      .from(faqs)
      .where(whereClause)
      .orderBy(asc(faqs.order), desc(faqs.createdAt));
  }

  async getFaq(id: string): Promise<FAQ | undefined> {
    const [faq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return faq || undefined;
  }

  async createFaq(faq: InsertFAQ): Promise<FAQ> {
    const id = nanoid();
    await db.insert(faqs).values({ id, ...faq } as any);
    const [newFaq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return newFaq as FAQ;
  }

  async updateFaq(id: string, faq: Partial<InsertFAQ>): Promise<FAQ> {
    await db
      .update(faqs)
      .set({ ...faq, updatedAt: new Date() })
      .where(eq(faqs.id, id));
    const [updatedFaq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return updatedFaq as FAQ;
  }

  async deleteFaq(id: string): Promise<void> {
    await db.delete(faqs).where(eq(faqs.id, id));
  }

  async getDashboardStats(userId: string): Promise<any> {
    const totalRevenue = await db
      .select({ total: sum(orders.total) })
      .from(orders)
      .where(and(eq(orders.userId, userId), eq(orders.paymentStatus, "paid")));

    const totalOrders = await db
      .select({ count: count() })
      .from(orders)
      .where(eq(orders.userId, userId));

    const totalProducts = await db
      .select({ count: count() })
      .from(products)
      .where(eq(products.userId, userId));

    const lowStockProducts = await db
      .select({ count: count() })
      .from(products)
      .where(and(eq(products.userId, userId), eq(products.stock, 0)));

    return {
      totalRevenue: totalRevenue[0]?.total || 0,
      totalOrders: totalOrders[0]?.count || 0,
      totalProducts: totalProducts[0]?.count || 0,
      lowStockProducts: lowStockProducts[0]?.count || 0,
    };
  }

  async getPaymentStats(userId: string): Promise<any> {
    const paymentMethods = await db
      .select({
        method: payments.paymentMethod,
        count: count(),
        total: sum(payments.amount)
      })
      .from(payments)
      .leftJoin(orders, eq(payments.orderId, orders.id))
      .where(eq(orders.userId, userId))
      .groupBy(payments.paymentMethod);

    return paymentMethods;
  }
}

export const storage = new DatabaseStorage();
