import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean, jsonb, vector } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticker: text("ticker").notNull().unique(),
  name: text("name").notNull(),
  sector: text("sector").notNull(), // defense, cybersecurity, rare_earths, critical_infrastructure
  rsi: decimal("rsi", { precision: 5, scale: 2 }),
  avgSignalRoi: decimal("avg_signal_roi", { precision: 8, scale: 4 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const eventQueue = pgTable("event_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull(), // mod_contracts, sec_filings, mining_permits, hiring_pages
  rawData: jsonb("raw_data").notNull(),
  processed: boolean("processed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const signals = pgTable("signals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => eventQueue.id),
  ticker: text("ticker").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  confidence: decimal("confidence", { precision: 5, scale: 2 }).notNull(), // 0-100
  memoryMatch: decimal("memory_match", { precision: 5, scale: 2 }).notNull(), // 0-100
  expectedRoi: text("expected_roi"), // e.g., "+8-15%"
  sector: text("sector").notNull(),
  riskScore: decimal("risk_score", { precision: 3, scale: 1 }), // 0-10
  positionSize: decimal("position_size", { precision: 5, scale: 2 }), // % of portfolio
  claudeReasoning: text("claude_reasoning"),
  dataSources: jsonb("data_sources"), // array of source details
  status: text("status").default("active"), // active, executed, expired, monitoring
  createdAt: timestamp("created_at").defaultNow(),
});

export const trades = pgTable("trades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  signalId: varchar("signal_id").references(() => signals.id),
  ticker: text("ticker").notNull(),
  action: text("action").notNull(), // buy, sell
  shares: integer("shares").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).notNull(),
  fees: decimal("fees", { precision: 8, scale: 2 }).default("0"),
  status: text("status").default("pending"), // pending, executed, failed, cancelled
  ibkrOrderId: text("ibkr_order_id"),
  executedAt: timestamp("executed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const portfolioState = pgTable("portfolio_state", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).notNull(),
  cashBalance: decimal("cash_balance", { precision: 12, scale: 2 }).notNull(),
  positions: jsonb("positions"), // array of current positions
  sectorAllocations: jsonb("sector_allocations"), // sector exposure percentages
  dailyPl: decimal("daily_pl", { precision: 10, scale: 2 }),
  weeklyRoi: decimal("weekly_roi", { precision: 5, scale: 2 }),
  riskScore: decimal("risk_score", { precision: 3, scale: 1 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const eventMemoryVector = pgTable("event_memory_vector", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").references(() => eventQueue.id),
  embedding: vector("embedding", { dimensions: 1536 }), // OpenAI embedding dimensions
  metadata: jsonb("metadata"),
  outcome: text("outcome"), // positive, negative, neutral
  roi: decimal("roi", { precision: 8, scale: 4 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const signalLogs = pgTable("signal_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  signalId: varchar("signal_id").references(() => signals.id),
  outcome: text("outcome"), // executed, expired, cancelled
  actualRoi: decimal("actual_roi", { precision: 8, scale: 4 }),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }), // how accurate was the prediction
  feedback: text("feedback"), // learning feedback for Claude
  taggingSuccess: boolean("tagging_success"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemMetrics = pgTable("system_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  signalsToday: integer("signals_today").default(0),
  tradesExecuted: integer("trades_executed").default(0),
  winRate: decimal("win_rate", { precision: 5, scale: 2 }),
  avgLatency: decimal("avg_latency", { precision: 6, scale: 2 }), // in minutes
  activeDataSources: integer("active_data_sources").default(0),
  totalDataSources: integer("total_data_sources").default(8),
  date: timestamp("date").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
});

export const insertEventQueueSchema = createInsertSchema(eventQueue).omit({
  id: true,
  createdAt: true,
});

export const insertSignalSchema = createInsertSchema(signals).omit({
  id: true,
  createdAt: true,
});

export const insertTradeSchema = createInsertSchema(trades).omit({
  id: true,
  createdAt: true,
  executedAt: true,
});

export const insertPortfolioStateSchema = createInsertSchema(portfolioState).omit({
  id: true,
  createdAt: true,
});

export const insertSignalLogSchema = createInsertSchema(signalLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type EventQueue = typeof eventQueue.$inferSelect;
export type InsertEventQueue = z.infer<typeof insertEventQueueSchema>;
export type Signal = typeof signals.$inferSelect;
export type InsertSignal = z.infer<typeof insertSignalSchema>;
export type Trade = typeof trades.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type PortfolioState = typeof portfolioState.$inferSelect;
export type InsertPortfolioState = z.infer<typeof insertPortfolioStateSchema>;
export type SignalLog = typeof signalLogs.$inferSelect;
export type InsertSignalLog = z.infer<typeof insertSignalLogSchema>;
export type SystemMetrics = typeof systemMetrics.$inferSelect;
