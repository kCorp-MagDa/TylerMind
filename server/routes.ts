import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import { storage } from "./storage";
import { generateChatResponse } from "./ai-service";
import { type AIModel, availableModels } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcryptjs";
import Stripe from "stripe";
import multer from "multer";
import path from "path";
import fs from "fs";

// Extend Express Request to include session user
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

// Stripe setup (optional - premium features won't work without it)
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2023-10-16" as any,
    })
  : null;

// Multer setup for image uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only images are allowed"));
    }
  },
});

// Validation schemas
const signupSchema = z.object({
  username: z.string().min(2).max(50),
  password: z.string().min(6),
});

const chatSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string().min(1),
  model: z.string(),
  imageUrl: z.string().url().optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "tyler-secret-change-in-production",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      },
    })
  );

  // Auth middleware
  const requireAuth = (req: Request, res: Response, next: Function) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // ===== AUTHENTICATION ROUTES =====
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { username, password } = signupSchema.parse(req.body);

      // Check if username exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
      });

      // Set session
      req.session.userId = user.id;

      res.json({
        id: user.id,
        username: user.username,
        isPremium: user.isPremium,
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      res.status(400).json({ message: error.message || "Signup failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = signupSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;

      res.json({
        id: user.id,
        username: user.username,
        isPremium: user.isPremium,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        isPremium: user.isPremium,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out" });
    });
  });

  // ===== CONVERSATION ROUTES =====
  app.post("/api/conversations", requireAuth, async (req, res) => {
    try {
      const conversation = await storage.createConversation(req.session.userId!, {
        title: "New Chat",
      });

      res.json(conversation);
    } catch (error) {
      console.error("Create conversation error:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get("/api/conversations", requireAuth, async (req, res) => {
    try {
      const conversations = await storage.getUserConversations(req.session.userId!);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/conversations/:id/messages", requireAuth, async (req, res) => {
    try {
      const messages = await storage.getConversationMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.delete("/api/conversations/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteConversation(req.params.id);
      res.json({ message: "Conversation deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  // ===== CHAT ROUTES =====
  app.post("/api/chat", requireAuth, async (req, res) => {
    try {
      const { conversationId, content, model, imageUrl } = chatSchema.parse(req.body);

      // Check if user has access to this model
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const modelInfo = availableModels.find(m => m.id === model);
      if (!modelInfo) {
        return res.status(400).json({ message: "Invalid model" });
      }

      if (modelInfo.isPremium && !user.isPremium) {
        return res.status(403).json({ 
          message: "This model requires a premium subscription. Upgrade to unlock!" 
        });
      }

      // Save user message
      await storage.createMessage({
        conversationId,
        role: "user",
        content,
        hasImage: !!imageUrl,
        imageUrl,
      });

      // Get conversation history for context
      const messages = await storage.getConversationMessages(conversationId);
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      // Generate AI response
      const aiResponse = await generateChatResponse({
        model: model as AIModel,
        messages: chatHistory,
        imageUrl,
      });

      // Save AI message
      const aiMessage = await storage.createMessage({
        conversationId,
        role: "assistant",
        content: aiResponse,
        model: model as AIModel,
        hasImage: false,
      });

      // Update conversation title if it's the first exchange
      if (messages.length <= 2) {
        const title = content.slice(0, 50) + (content.length > 50 ? "..." : "");
        await storage.updateConversationTitle(conversationId, title);
      }

      res.json(aiMessage);
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ 
        message: error.message || "Tyler's having a moment. Try again?" 
      });
    }
  });

  // ===== MEMORY SEARCH =====
  app.get("/api/memory/search", requireAuth, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 3) {
        return res.json([]);
      }

      const messages = await storage.searchMessages(req.session.userId!, query);
      res.json(messages);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ message: "Search failed" });
    }
  });

  // ===== STATS =====
  app.get("/api/stats", requireAuth, async (req, res) => {
    try {
      const stats = await storage.getUserStats(req.session.userId!);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get stats" });
    }
  });

  // ===== IMAGE UPLOAD =====
  app.post("/api/upload", requireAuth, upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image provided" });
      }

      // In production, you'd upload to cloud storage (S3, Cloudinary, etc.)
      // For MVP, we'll use local storage
      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({ url: imageUrl });
    } catch (error: any) {
      console.error("Upload error:", error);
      res.status(500).json({ message: error.message || "Upload failed" });
    }
  });

  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    // Add authentication check if needed
    next();
  }, (req, res, next) => {
    res.sendFile(path.join(uploadDir, req.path));
  });

  // ===== STRIPE SUBSCRIPTION =====
  app.post('/api/get-or-create-subscription', requireAuth, async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ 
          message: "Stripe is not configured. Premium subscriptions are currently unavailable." 
        });
      }

      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // If user already has subscription, return it
      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        
        return res.json({
          subscriptionId: subscription.id,
          clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
        });
      }

      // Create Stripe customer
      const customer = await stripe.customers.create({
        metadata: {
          userId: user.id,
          username: user.username,
        },
      });

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Tyler Premium',
              description: 'Unlock all premium AI models and features',
            },
            recurring: {
              interval: 'month',
            },
            unit_amount: 2000, // $20.00
          },
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Update user with Stripe info
      await storage.updateUserStripeInfo(
        user.id, 
        customer.id, 
        subscription.id
      );

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      console.error("Subscription error:", error);
      res.status(500).json({ message: error.message || "Failed to create subscription" });
    }
  });

  // Stripe webhook handler (optional for production)
  app.post('/api/stripe-webhook', async (req, res) => {
    // Handle Stripe events (subscription updates, cancellations, etc.)
    // For MVP, we'll skip this and handle it manually
    res.json({ received: true });
  });

  const httpServer = createServer(app);

  return httpServer;
}
