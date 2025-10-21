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
  reminderEnabled: boolean("reminder_enabled").default(false),
  reminderDays: jsonb("reminder_days").$type<number[]>(),
  snoozedUntil: timestamp("snoozed_until"),
  archived: boolean("archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Habit completions table
export const habitCompletions = pgTable("habit_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull(),
  date: text("date").notNull(),
  value: integer("value").notNull(),
  note: text("note"),
  completedAt: timestamp("completed_at").defaultNow(),
});

// User achievements table  
export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().default('default_user'),
  achievementId: text("achievement_id").notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

// Zod schemas
export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  createdAt: true,
  snoozedUntil: true,
}).extend({
  title: z.string().min(1, "Название обязательно"),
  emoji: z.string().min(1, "Выберите эмодзи"),
  category: z.enum(habitCategories),
  goalType: z.enum(goalTypes),
  goalValue: z.number().optional(),
  frequencyType: z.enum(frequencyTypes),
  weekDays: z.array(z.number().min(0).max(6)).optional(),
  reminderTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Неверный формат времени (HH:MM)").optional(),
  reminderEnabled: z.boolean().default(false),
  reminderDays: z.array(z.number().min(0).max(6)).optional(),
}).refine(
  (data) => {
    if (data.reminderEnabled && !data.reminderTime) {
      return false;
    }
    return true;
  },
  {
    message: "Время напоминания обязательно когда напоминания включены",
    path: ["reminderTime"],
  }
).refine(
  (data) => {
    if (data.reminderEnabled && (data.frequencyType === 'weekly' || data.frequencyType === 'custom') && (!data.reminderDays || data.reminderDays.length === 0)) {
      return false;
    }
    return true;
  },
  {
    message: "Выберите дни для напоминаний при еженедельной или пользовательской частоте",
    path: ["reminderDays"],
  }
);

export const updateHabitSnoozeSchema = z.object({
  snoozedUntil: z.string().datetime().nullable().or(z.null()),
});

export const insertHabitCompletionSchema = createInsertSchema(habitCompletions).omit({
  id: true,
  completedAt: true,
}).extend({
  note: z.string().trim().max(500, "Заметка не может быть длиннее 500 символов").default(""),
});

export const updateHabitCompletionNoteSchema = z.object({
  note: z.string().trim().max(500, "Заметка не может быть длиннее 500 символов").default(""),
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  unlockedAt: true,
  userId: true,
});

// TypeScript types
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;
export type InsertHabitCompletion = z.infer<typeof insertHabitCompletionSchema>;
export type HabitCompletion = typeof habitCompletions.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;

// Client-side types with computed properties
export interface HabitWithProgress extends Habit {
  currentStreak: number;
  weekProgress: number[];
  todayCompleted: boolean;
  todayValue?: number;
  completions?: HabitCompletion[];
}

// Statistics types
export interface HabitStatistics {
  habitId: string;
  habitTitle: string;
  habitEmoji: string;
  habitCategory: HabitCategory;
  currentStreak: number;
  bestStreak: number;
  totalCompletions: number;
  monthCompletionRate: number;
  weeklyAverage: number;
  last30Days: Array<{
    date: string;
    completed: boolean;
    value?: number;
    note?: string;
  }>;
}

export interface GlobalStatistics {
  totalHabits: number;
  activeHabits: number;
  totalCompletionsAllTime: number;
  totalCompletionsThisMonth: number;
  currentMonthAverage: number;
  weekdayActivity: number[];
  topHabits: Array<{
    habitId: string;
    habitTitle: string;
    habitEmoji: string;
    completionRate: number;
    currentStreak: number;
  }>;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'completion' | 'consistency' | 'milestone';
  unlockedAt?: Date;
  progress?: number;
  target?: number;
}

// Notification types
export interface ReminderNotification {
  habitId: string;
  habitTitle: string;
  habitEmoji: string;
  scheduledFor: Date;
  snoozedUntil?: Date;
}
