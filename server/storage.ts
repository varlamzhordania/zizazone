import { 
  users, 
  products, 
  orders, 
  shipments, 
  reviews, 
  refunds, 
  notifications,
  type User, 
  type InsertUser,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type Shipment,
  type Review,
  type Refund,
  type Notification
} from "@shared/schema";
import { db, pool } from "./db";
import { eq, desc, and, or } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Product operations
  getProduct(id: string): Promise<Product | undefined>;
  getProductsBySupplier(supplierId: string): Promise<Product[]>;
  getAllProducts(): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  
  // Order operations
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByBuyer(buyerId: string): Promise<Order[]>;
  getOrdersBySupplier(supplierId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, order: Partial<Order>): Promise<Order>;
  
  // Shipment operations
  getShipment(id: string): Promise<Shipment | undefined>;
  getShipmentByOrder(orderId: string): Promise<Shipment | undefined>;
  getShipmentsByStatus(status: string): Promise<Shipment[]>;
  createShipment(shipment: any): Promise<Shipment>;
  updateShipment(id: string, shipment: any): Promise<Shipment>;
  
  // Review operations
  getReviewsByProduct(productId: string): Promise<Review[]>;
  createReview(review: any): Promise<Review>;
  updateReview(id: string, review: any): Promise<Review>;
  
  // Refund operations
  getRefundsByOrder(orderId: string): Promise<Refund[]>;
  createRefund(refund: any): Promise<Refund>;
  updateRefund(id: string, refund: any): Promise<Refund>;
  
  // Notification operations
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: any): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool: pool, 
      createTableIfMissing: true 
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Product operations
  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductsBySupplier(supplierId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.supplierId, supplierId));
  }

  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.availability, true));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set(product)
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Order operations
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByBuyer(buyerId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.buyerId, buyerId));
  }

  async getOrdersBySupplier(supplierId: string): Promise<Order[]> {
    return await db.select({
      id: orders.id,
      status: orders.status,
      productId: orders.productId,
      createdAt: orders.createdAt,
      buyerId: orders.buyerId,
      quantity: orders.quantity,
      totalAmount: orders.totalAmount,
      payerInfo: orders.payerInfo,
      paymentTime: orders.paymentTime,
      stripePaymentIntentId: orders.stripePaymentIntentId,
    })
      .from(orders)
      .leftJoin(products, eq(orders.productId, products.id))
      .where(eq(products.supplierId, supplierId));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrder(id: string, order: Partial<Order>): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set(order)
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  // Shipment operations
  async getShipment(id: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.id, id));
    return shipment;
  }

  async getShipmentByOrder(orderId: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.orderId, orderId));
    return shipment;
  }

  async getShipmentsByStatus(status: string): Promise<Shipment[]> {
    return await db.select().from(shipments).where(eq(shipments.currentStatus, status as any));
  }

  async createShipment(shipment: any): Promise<Shipment> {
    const [newShipment] = await db.insert(shipments).values(shipment).returning();
    return newShipment;
  }

  async updateShipment(id: string, shipment: any): Promise<Shipment> {
    const [updatedShipment] = await db
      .update(shipments)
      .set(shipment)
      .where(eq(shipments.id, id))
      .returning();
    return updatedShipment;
  }

  // Review operations
  async getReviewsByProduct(productId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.productId, productId));
  }

  async createReview(review: any): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async updateReview(id: string, review: any): Promise<Review> {
    const [updatedReview] = await db
      .update(reviews)
      .set(review)
      .where(eq(reviews.id, id))
      .returning();
    return updatedReview;
  }

  // Refund operations
  async getRefundsByOrder(orderId: string): Promise<Refund[]> {
    return await db.select().from(refunds).where(eq(refunds.orderId, orderId));
  }

  async createRefund(refund: any): Promise<Refund> {
    const [newRefund] = await db.insert(refunds).values(refund).returning();
    return newRefund;
  }

  async updateRefund(id: string, refund: any): Promise<Refund> {
    const [updatedRefund] = await db
      .update(refunds)
      .set(refund)
      .where(eq(refunds.id, id))
      .returning();
    return updatedRefund;
  }

  // Notification operations
  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db.select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: any): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }
}

export const storage = new DatabaseStorage();
