import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Habit categories with color themes
export const habitCategories = [
  "health",
  "work", 
  "personal",
  "fitness",
  "mindfulness",
  "social",
  "finance",
  "creativity"
] as const;

export type HabitCategory = typeof habitCategories[number];

// Goal types
export const goalTypes = ["boolean", "counter", "timer"] as const;
export type GoalType = typeof goalTypes[number];

// Frequency types
export const frequencyTypes = ["daily", "weekly", "custom"] as const;
export type FrequencyType = typeof frequencyTypes[number];

// Habits table
export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
  goalType: text("goal_type").notNull(),
  goalValue: integer("goal_value"),
  frequencyType: text("frequency_type").notNull(),
  weekDays: jsonb("week_days").$type<number[]>(),
  reminderTime: text("reminder_time"),
  archived: boolean("archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Habit completions table
export const habitCompletions = pgTable("habit_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull(),
  date: text("date").notNull(),
  value: integer("value").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Zod schemas
export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  createdAt: true,
}).extend({
  title: z.string().min(1, "Название обязательно"),
  emoji: z.string().min(1, "Выберите эмодзи"),
  category: z.enum(habitCategories),
  goalType: z.enum(goalTypes),
  goalValue: z.number().optional(),
  frequencyType: z.enum(frequencyTypes),
  weekDays: z.array(z.number().min(0).max(6)).optional(),
  reminderTime: z.string().optional(),
});

export const insertHabitCompletionSchema = createInsertSchema(habitCompletions).omit({
  id: true,
  completedAt: true,
});

// TypeScript types
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;
export type InsertHabitCompletion = z.infer<typeof insertHabitCompletionSchema>;
export type HabitCompletion = typeof habitCompletions.$inferSelect;

// Client-side types with computed properties
export interface HabitWithProgress extends Habit {
  currentStreak: number;
  weekProgress: number[];
  todayCompleted: boolean;
  todayValue?: number;
}
