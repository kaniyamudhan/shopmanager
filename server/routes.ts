import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCompanySchema, insertProductSchema, insertFaqSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import Stripe from "stripe";
import multer from "multer";
import path from "path";
import "./types"; // Import session type augmentation

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found in environment variables');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
}) : null;

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password, firstName, lastName } = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
      });

      req.session.userId = user.id;
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Company routes
  app.get("/api/company", requireAuth, async (req, res) => {
    try {
      const company = await storage.getCompany(req.session.userId);
      res.json(company);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/company", requireAuth, upload.single('logo'), async (req, res) => {
    try {
      const companyData = insertCompanySchema.parse({
        ...req.body,
        userId: req.session.userId,
        logoUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
        workingHours: req.body.workingHours ? JSON.parse(req.body.workingHours) : undefined,
      });

      const existingCompany = await storage.getCompany(req.session.userId);
      let company;
      
      if (existingCompany) {
        company = await storage.updateCompany(existingCompany.id, companyData);
      } else {
        company = await storage.createCompany(companyData);
      }
      
      res.json(company);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/categories", requireAuth, async (req, res) => {
    try {
      const { name, description } = req.body;
      const category = await storage.createCategory(name, description);
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Products routes
  app.get("/api/products", requireAuth, async (req, res) => {
    try {
      const filters = {
        search: req.query.search as string,
        category: req.query.category as string,
        status: req.query.status as string,
      };
      const products = await storage.getProducts(req.session.userId, filters);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/products/:id", requireAuth, async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/products", requireAuth, upload.array('images', 5), async (req, res) => {
    try {
      const images = req.files ? (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`) : [];
      
      const productData = insertProductSchema.parse({
        ...req.body,
        userId: req.session.userId,
        price: parseFloat(req.body.price),
        stock: parseInt(req.body.stock),
        images,
        specifications: req.body.specifications ? JSON.parse(req.body.specifications) : undefined,
        variants: req.body.variants ? JSON.parse(req.body.variants) : undefined,
        tags: req.body.tags ? JSON.parse(req.body.tags) : undefined,
      });

      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/products/:id", requireAuth, upload.array('images', 5), async (req, res) => {
    try {
      const images = req.files ? (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`) : undefined;
      
      const updateData: any = { ...req.body };
      if (req.body.price) updateData.price = parseFloat(req.body.price);
      if (req.body.stock) updateData.stock = parseInt(req.body.stock);
      if (images && images.length > 0) updateData.images = images;
      if (req.body.specifications) updateData.specifications = JSON.parse(req.body.specifications);
      if (req.body.variants) updateData.variants = JSON.parse(req.body.variants);
      if (req.body.tags) updateData.tags = JSON.parse(req.body.tags);

      const product = await storage.updateProduct(req.params.id, updateData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/products/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Orders routes
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        paymentStatus: req.query.paymentStatus as string,
      };
      const orders = await storage.getOrders(req.session.userId, filters);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const order = await storage.getOrderWithItems(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const order = await storage.updateOrder(req.params.id, req.body);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // FAQ routes
  app.get("/api/faqs", requireAuth, async (req, res) => {
    try {
      const filters = {
        search: req.query.search as string,
        category: req.query.category as string,
        status: req.query.status as string,
      };
      const faqs = await storage.getFaqs(req.session.userId, filters);
      res.json(faqs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/faqs", requireAuth, async (req, res) => {
    try {
      const faqData = insertFaqSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });
      const faq = await storage.createFaq(faqData);
      res.json(faq);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/faqs/:id", requireAuth, async (req, res) => {
    try {
      const faq = await storage.updateFaq(req.params.id, req.body);
      res.json(faq);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/faqs/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteFaq(req.params.id);
      res.json({ message: "FAQ deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats(req.session.userId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Payment routes - Demo friendly
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!stripe) {
        // Demo mode - simulate successful payment intent
        const demoClientSecret = `pi_demo_${Date.now()}_secret_demo`;
        return res.json({ 
          clientSecret: demoClientSecret,
          demoMode: true,
          message: "Demo mode: Payment simulation enabled" 
        });
      }
      
      // Real Stripe integration
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.get("/api/payment-stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getPaymentStats(req.session.userId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
