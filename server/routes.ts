import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, requireAuth, requireRole } from "./auth";
import { insertUserSchema } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import Stripe from "stripe";
import multer from "multer";
import { randomUUID } from "crypto";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-08-27.basil",
    })
  : null;

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", requireAuth, requireRole(['supplier']), upload.array('files'), async (req, res) => {
    try {
      const productData = {
        ...req.body,
        supplierId: req.user!.id,
        images: req.body.images ? JSON.parse(req.body.images) : [],
        videos: req.body.videos ? JSON.parse(req.body.videos) : [],
        features: req.body.features ? JSON.parse(req.body.features) : [],
        productDimensions: req.body.productDimensions ? JSON.parse(req.body.productDimensions) : null,
        packageDimensions: req.body.packageDimensions ? JSON.parse(req.body.packageDimensions) : null,
        taxes: req.body.taxes ? JSON.parse(req.body.taxes) : [],
        deliveryFees: req.body.deliveryFees ? JSON.parse(req.body.deliveryFees) : null,
      };

      const product = await storage.createProduct(productData);
      
      // Create notification for new product
      await storage.createNotification({
        userId: req.user!.id,
        type: 'product_created',
        message: `Product "${product.name}" has been created successfully`,
      });

      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", requireAuth, requireRole(['supplier']), async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product || product.supplierId !== req.user!.id) {
        return res.status(404).json({ message: "Product not found" });
      }

      const updatedProduct = await storage.updateProduct(req.params.id, req.body);
      res.json(updatedProduct);
    } catch (error) {
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // Order routes
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      let orders: any[] = [];
      if (req.user!.role === 'buyer') {
        orders = await storage.getOrdersByBuyer(req.user!.id);
      } else if (req.user!.role === 'supplier') {
        orders = await storage.getOrdersBySupplier(req.user!.id);
      }
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.post("/api/orders", requireAuth, requireRole(['buyer']), async (req, res) => {
    try {
      const { productId, quantity = 1 } = req.body;
      
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const totalAmount = parseFloat(product.price) * quantity;

      const order = await storage.createOrder({
        buyerId: req.user!.id,
        productId,
        quantity,
        totalAmount: totalAmount.toString(),
        payerInfo: {
          name: req.user!.fullName,
          email: req.user!.email,
        },
      });

      res.status(201).json(order);
    } catch (error) {
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Payment routes
  app.post("/api/create-payment-intent", requireAuth, async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Payment service not configured" });
      }

      const { orderId } = req.body;
      
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(order.totalAmount) * 100),
        currency: "usd",
        metadata: {
          orderId: order.id,
        },
      });

      await storage.updateOrder(orderId, {
        stripePaymentIntentId: paymentIntent.id,
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      res.status(500).json({ message: "Failed to create payment intent" });
    }
  });

  app.post("/api/confirm-payment", requireAuth, async (req, res) => {
    try {
      const { orderId } = req.body;
      
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Update order status and create shipment
      await storage.updateOrder(orderId, {
        status: 'paid',
        paymentTime: new Date(),
      });

      // Create shipment
      const shipment = await storage.createShipment({
        orderId,
        trackingNumber: `ZZ-${randomUUID().slice(0, 8).toUpperCase()}`,
        currentStatus: 'supplier_to_overseas_custom',
        stages: [{
          stage: 'supplier_to_overseas_custom',
          agentId: null,
          timestamp: new Date().toISOString(),
          notes: 'Order paid, ready for shipment',
          documents: [],
        }],
        estimatedDelivery: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      });

      // Notify supplier
      const product = await storage.getProduct(order.productId);
      if (product) {
        await storage.createNotification({
          userId: product.supplierId,
          type: 'new_order',
          message: `New paid order for "${product.name}" - ${shipment.trackingNumber}`,
        });
      }

      res.json({ success: true, shipment });
    } catch (error) {
      res.status(500).json({ message: "Failed to confirm payment" });
    }
  });

  // Shipment routes
  app.get("/api/shipments", requireAuth, async (req, res) => {
    try {
      // This would need more complex logic to filter shipments by user role
      // For now, return empty array for non-logistics roles
      const shipments: any[] = [];
      res.json(shipments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  app.get("/api/shipments/:id", requireAuth, async (req, res) => {
    try {
      const shipment = await storage.getShipment(req.params.id);
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      res.json(shipment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shipment" });
    }
  });

  app.put("/api/shipments/:id/update-stage", requireAuth, async (req, res) => {
    try {
      const { newStatus, notes, documents = [] } = req.body;
      
      const shipment = await storage.getShipment(req.params.id);
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }

      const currentStages = Array.isArray(shipment.stages) ? shipment.stages : [];
      const newStage = {
        stage: newStatus,
        agentId: req.user!.id,
        timestamp: new Date().toISOString(),
        notes,
        documents,
      };

      const updatedShipment = await storage.updateShipment(req.params.id, {
        currentStatus: newStatus,
        stages: [...currentStages, newStage],
      });

      // Notify relevant parties
      await storage.createNotification({
        userId: req.user!.id,
        type: 'shipment_updated',
        message: `Shipment ${shipment.trackingNumber} updated to ${newStatus}`,
      });

      res.json(updatedShipment);
    } catch (error) {
      res.status(500).json({ message: "Failed to update shipment" });
    }
  });

  // Review routes
  app.get("/api/products/:productId/reviews", async (req, res) => {
    try {
      const reviews = await storage.getReviewsByProduct(req.params.productId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/products/:productId/reviews", requireAuth, requireRole(['buyer']), async (req, res) => {
    try {
      const review = await storage.createReview({
        productId: req.params.productId,
        buyerId: req.user!.id,
        ...req.body,
      });

      res.status(201).json(review);
    } catch (error) {
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Refund routes
  app.post("/api/refunds", requireAuth, requireRole(['buyer']), async (req, res) => {
    try {
      const { orderId, reason, amount } = req.body;
      
      const refund = await storage.createRefund({
        orderId,
        requesterId: req.user!.id,
        reason,
        amount,
        status: 'requested',
      });

      res.status(201).json(refund);
    } catch (error) {
      res.status(500).json({ message: "Failed to create refund request" });
    }
  });

  // Notification routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotificationsByUser(req.user!.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Admin routes
  app.post("/api/admin/users", requireAuth, requireRole(['admin']), async (req, res) => {
    try {
      // Validate request body using Zod schema
      const validatedData = insertUserSchema.parse(req.body);

      // Check if user with this email already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Check if user with this username already exists  
      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username is already taken" });
      }

      // Hash the password before storing
      const hashedPassword = await hashPassword(validatedData.password);

      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });
      
      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      
      // Create notification for admin
      await storage.createNotification({
        userId: req.user!.id,
        type: 'user_created',
        message: `User "${user.fullName}" (${user.email}) has been created successfully`,
      });

      res.status(201).json(userWithoutPassword);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid input data", errors: error.errors });
      }
      console.error("Admin user creation error:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time notifications
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const clients = new Map<string, WebSocket>();

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'auth' && data.userId) {
          userId = data.userId as string;
          clients.set(userId, ws);
        }
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  // Helper function to send real-time notifications
  (global as any).sendNotification = (userId: string, notification: any) => {
    const client = clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'notification',
        data: notification,
      }));
    }
  };

  return httpServer;
}
