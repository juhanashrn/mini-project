import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  age: integer("age"),
  phone: text("phone"),
  emergencyContact: text("emergency_contact"),
});

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  mothersHealth: text("mothers_health").notNull(),
  babysHealth: text("babys_health").notNull(),
  normalValue: text("normal_value").notNull(),
  testedValue: text("tested_value").notNull(),
  pressure: text("pressure"),
  heartRate: text("heart_rate"),
  temperature: text("temperature"),
  oxygenLevel: text("oxygen_level"),
});

export const journals = pgTable("journals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  symptoms: text("symptoms").notNull(),
  severity: text("severity").notNull(),
  notes: text("notes"),
  date: timestamp("date").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertReportSchema = createInsertSchema(reports).omit({ id: true });
export const insertJournalSchema = createInsertSchema(journals).omit({ id: true });

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Report = typeof reports.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;

export type Journal = typeof journals.$inferSelect;
export type InsertJournal = z.infer<typeof insertJournalSchema>;
