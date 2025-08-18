import { 
  users, companies, products, orders, customers, faqs, categories, orderItems, payments,
  type User, type InsertUser, type Company, type InsertCompany, 
  type Product, type InsertProduct, type Order, type InsertOrder,
  type Customer, type InsertCustomer, type FAQ, type InsertFAQ,
  type Category, type OrderItem, type Payment
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, ilike, and, or, count, sum } from "drizzle-orm";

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
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getCompany(userId: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.userId, userId));
    return company || undefined;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company> {
    const [updatedCompany] = await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updatedCompany;
  }

  async getProducts(userId: string, filters?: any): Promise<Product[]> {
    let conditions = [eq(products.userId, userId)];
    
    if (filters?.search) {
      conditions.push(
        or(
          ilike(products.title, `%${filters.search}%`),
          ilike(products.sku, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.category) {
      conditions.push(eq(products.categoryId, filters.category));
    }
    
    if (filters?.status) {
      conditions.push(eq(products.status, filters.status));
    }

    return await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.name));
  }

  async createCategory(name: string, description?: string): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values({ name, description })
      .returning();
    return category;
  }

  async getOrders(userId: string, filters?: any): Promise<Order[]> {
    let conditions = [eq(orders.userId, userId)];
    
    if (filters?.search) {
      conditions.push(ilike(orders.orderNumber, `%${filters.search}%`));
    }
    
    if (filters?.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    
    if (filters?.paymentStatus) {
      conditions.push(eq(orders.paymentStatus, filters.paymentStatus));
    }

    return await db
      .select()
      .from(orders)
      .where(and(...conditions))
      .orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrder(id: string, order: Partial<InsertOrder>): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...order, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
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
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async getFaqs(userId: string, filters?: any): Promise<FAQ[]> {
    let conditions = [eq(faqs.userId, userId)];
    
    if (filters?.search) {
      conditions.push(
        or(
          ilike(faqs.question, `%${filters.search}%`),
          ilike(faqs.answer, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.category) {
      conditions.push(eq(faqs.category, filters.category));
    }
    
    if (filters?.status) {
      conditions.push(eq(faqs.status, filters.status));
    }

    return await db
      .select()
      .from(faqs)
      .where(and(...conditions))
      .orderBy(asc(faqs.order), desc(faqs.createdAt));
  }

  async getFaq(id: string): Promise<FAQ | undefined> {
    const [faq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return faq || undefined;
  }

  async createFaq(faq: InsertFAQ): Promise<FAQ> {
    const [newFaq] = await db.insert(faqs).values(faq).returning();
    return newFaq;
  }

  async updateFaq(id: string, faq: Partial<InsertFAQ>): Promise<FAQ> {
    const [updatedFaq] = await db
      .update(faqs)
      .set({ ...faq, updatedAt: new Date() })
      .where(eq(faqs.id, id))
      .returning();
    return updatedFaq;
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
