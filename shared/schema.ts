import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with premium subscription support
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isPremium: boolean("is_premium").notNull().default(false),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Conversations table
export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull().default("New Chat"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Messages table with AI model tracking
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  model: text("model"), // 'gpt-5', 'claude-sonnet-4', 'gemini-2.5-pro', 'grok-2-1212', etc.
  hasImage: boolean("has_image").notNull().default(false),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  conversations: many(conversations),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  user: one(users, {
    fields: [conversations.userId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertConversationSchema = createInsertSchema(conversations).pick({
  title: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  conversationId: true,
  role: true,
  content: true,
  model: true,
  hasImage: true,
  imageUrl: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// AI Model types
export type AIModel = 
  | "gpt-5" 
  | "gpt-4o"
  | "claude-sonnet-4-20250514" 
  | "claude-3-7-sonnet-20250219"
  | "gemini-2.5-pro"
  | "gemini-2.5-flash"
  | "grok-2-1212"
  | "grok-2-vision-1212";

export interface ModelInfo {
  id: AIModel;
  name: string;
  description: string;
  isPremium: boolean;
  supportsVision: boolean;
  color: string; // For UI display
}

export const availableModels: ModelInfo[] = [
  {
    id: "gpt-5",
    name: "GPT-5",
    description: "OpenAI's most advanced model",
    isPremium: true,
    supportsVision: true,
    color: "#10A37F",
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    description: "Fast and capable",
    isPremium: false,
    supportsVision: true,
    color: "#10A37F",
  },
  {
    id: "claude-sonnet-4-20250514",
    name: "Claude Sonnet 4",
    description: "Anthropic's most intelligent model",
    isPremium: true,
    supportsVision: true,
    color: "#D97757",
  },
  {
    id: "claude-3-7-sonnet-20250219",
    name: "Claude 3.7 Sonnet",
    description: "Balanced and creative",
    isPremium: false,
    supportsVision: true,
    color: "#D97757",
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    description: "Google's flagship model",
    isPremium: true,
    supportsVision: true,
    color: "#8E75F0",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    description: "Lightning fast responses",
    isPremium: false,
    supportsVision: true,
    color: "#8E75F0",
  },
  {
    id: "grok-2-1212",
    name: "Grok 2",
    description: "Tyler's witty personality core",
    isPremium: true,
    supportsVision: false,
    color: "#00D4FF",
  },
  {
    id: "grok-2-vision-1212",
    name: "Grok Vision",
    description: "See and understand images",
    isPremium: true,
    supportsVision: true,
    color: "#00D4FF",
  },
];
