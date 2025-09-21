import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, integer, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const hazardReports = pgTable("hazard_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  description: text("description").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  hazardType: varchar("hazard_type").notNull(), // tsunami, oil-spill, high-waves, storm-surge, coastal-erosion, general
  priority: varchar("priority").notNull().default('Medium'), // High, Medium, Low
  confidence: real("confidence"), // AI confidence score 0-1
  isHazard: integer("is_hazard").notNull().default(1), // 1 for hazard, 0 for non-hazard
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
  userId: varchar("user_id"), // optional, for tracking
});

export const sosAlerts = pgTable("sos_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  alertedAt: timestamp("alerted_at").notNull().defaultNow(),
  status: varchar("status").notNull().default('Active'), // Active, Resolved
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  message: text("message").notNull(),
  response: text("response").notNull(),
  language: varchar("language").notNull().default('en'),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  message: text("message").notNull(),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertHazardReportSchema = createInsertSchema(hazardReports).omit({
  id: true,
  reportedAt: true,
});

export const insertSosAlertSchema = createInsertSchema(sosAlerts).omit({
  id: true,
  alertedAt: true,
  status: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
  response: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  submittedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type HazardReport = typeof hazardReports.$inferSelect;
export type InsertHazardReport = z.infer<typeof insertHazardReportSchema>;

export type SosAlert = typeof sosAlerts.$inferSelect;
export type InsertSosAlert = z.infer<typeof insertSosAlertSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type Feedback = typeof feedback.$inferSelect;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;

// Extended schemas with validation
export const hazardAnalysisSchema = z.object({
  predicted_category: z.enum(['tsunami', 'oil-spill', 'high-waves', 'storm-surge', 'coastal-erosion', 'general']),
  confidence: z.number().min(0).max(1),
  is_hazard: z.boolean(),
});

export type HazardAnalysis = z.infer<typeof hazardAnalysisSchema>;
