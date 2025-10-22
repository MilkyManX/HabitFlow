import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, index, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ========== Auth Tables (from Replit Auth blueprint) ==========

// Session storage table (MANDATORY for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table with gamification (MANDATORY for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Gamification fields
  xp: integer("xp").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  bio: text("bio"),
  dailyGoal: integer("daily_goal").default(3), // daily habits goal
  weeklyGoal: integer("weekly_goal").default(20), // weekly completions goal
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// ========== Habit Categories & Types ==========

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

export const goalTypes = ["boolean", "counter", "timer"] as const;
export type GoalType = typeof goalTypes[number];

export const frequencyTypes = ["daily", "weekly", "custom", "interval"] as const;
export type FrequencyType = typeof frequencyTypes[number];

// ========== Habits Table ==========

export const habits = pgTable("habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
  goalType: text("goal_type").notNull(),
  goalValue: integer("goal_value"),
  frequencyType: text("frequency_type").notNull(),
  intervalDays: integer("interval_days").default(1), // for interval-based goals
  weekDays: jsonb("week_days").$type<number[]>(),
  reminderTime: text("reminder_time"),
  reminderEnabled: boolean("reminder_enabled").default(false),
  reminderDays: jsonb("reminder_days").$type<number[]>(),
  snoozedUntil: timestamp("snoozed_until"),
  archived: boolean("archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========== Habit Completions ==========

export const habitCompletions = pgTable("habit_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  habitId: varchar("habit_id").notNull(),
  userId: varchar("user_id").notNull(),
  date: text("date").notNull(),
  value: integer("value").notNull(),
  note: text("note"),
  xpEarned: integer("xp_earned").default(0),
  completedAt: timestamp("completed_at").defaultNow(),
});

// ========== Achievements System ==========

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  category: text("category").notNull(), // 'streak' | 'completion' | 'consistency' | 'milestone' | 'category'
  targetValue: integer("target_value").notNull(),
  xpReward: integer("xp_reward").default(100),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  achievementId: varchar("achievement_id").notNull(),
  progress: integer("progress").default(0),
  unlocked: boolean("unlocked").default(false),
  unlockedAt: timestamp("unlocked_at"),
});

// ========== Challenges System ==========

export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  type: text("type").notNull(), // '21-day' | '66-day' | 'seasonal' | 'custom'
  durationDays: integer("duration_days").notNull(),
  xpReward: integer("xp_reward").default(500),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userChallenges = pgTable("user_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  challengeId: varchar("challenge_id").notNull(),
  habitId: varchar("habit_id").notNull(),
  progress: integer("progress").default(0),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  startedAt: timestamp("started_at").defaultNow(),
});

// ========== Group Habits System ==========

export const groupHabits = pgTable("group_habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
  goalType: text("goal_type").notNull(),
  goalValue: integer("goal_value"),
  ownerId: varchar("owner_id").notNull(),
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const groupMembers = pgTable("group_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupHabitId: varchar("group_habit_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").default("member"), // 'owner' | 'admin' | 'member'
  totalCompletions: integer("total_completions").default(0),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// ========== Notifications ==========

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // 'achievement' | 'challenge' | 'reminder' | 'group' | 'level_up'
  title: text("title").notNull(),
  message: text("message").notNull(),
  data: jsonb("data"),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// ========== Relations ==========

export const usersRelations = relations(users, ({ many }) => ({
  habits: many(habits),
  completions: many(habitCompletions),
  achievements: many(userAchievements),
  challenges: many(userChallenges),
  ownedGroups: many(groupHabits),
  groupMemberships: many(groupMembers),
  notifications: many(notifications),
}));

export const habitsRelations = relations(habits, ({ one, many }) => ({
  user: one(users, {
    fields: [habits.userId],
    references: [users.id],
  }),
  completions: many(habitCompletions),
  userChallenges: many(userChallenges),
}));

export const habitCompletionsRelations = relations(habitCompletions, ({ one }) => ({
  habit: one(habits, {
    fields: [habitCompletions.habitId],
    references: [habits.id],
  }),
  user: one(users, {
    fields: [habitCompletions.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));

export const challengesRelations = relations(challenges, ({ many }) => ({
  userChallenges: many(userChallenges),
}));

export const userChallengesRelations = relations(userChallenges, ({ one }) => ({
  user: one(users, {
    fields: [userChallenges.userId],
    references: [users.id],
  }),
  challenge: one(challenges, {
    fields: [userChallenges.challengeId],
    references: [challenges.id],
  }),
  habit: one(habits, {
    fields: [userChallenges.habitId],
    references: [habits.id],
  }),
}));

export const groupHabitsRelations = relations(groupHabits, ({ one, many }) => ({
  owner: one(users, {
    fields: [groupHabits.ownerId],
    references: [users.id],
  }),
  members: many(groupMembers),
}));

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groupHabits, {
    fields: [groupMembers.groupHabitId],
    references: [groupHabits.id],
  }),
  user: one(users, {
    fields: [groupMembers.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// ========== Zod Schemas ==========

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  userId: true,
  createdAt: true,
  snoozedUntil: true,
}).extend({
  title: z.string().min(1, "Название обязательно"),
  emoji: z.string().min(1, "Выберите эмодзи"),
  category: z.enum(habitCategories),
  goalType: z.enum(goalTypes),
  goalValue: z.number().optional(),
  frequencyType: z.enum(frequencyTypes),
  intervalDays: z.number().min(1).optional(),
  weekDays: z.array(z.number().min(0).max(6)).optional(),
  reminderTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Неверный формат времени (HH:MM)").optional(),
  reminderEnabled: z.boolean().default(false),
  reminderDays: z.array(z.number().min(0).max(6)).optional(),
});

export const updateHabitSnoozeSchema = z.object({
  snoozedUntil: z.string().datetime().nullable().or(z.null()),
});

export const insertHabitCompletionSchema = createInsertSchema(habitCompletions).omit({
  id: true,
  userId: true,
  completedAt: true,
  xpEarned: true,
}).extend({
  note: z.string().trim().max(500, "Заметка не может быть длиннее 500 символов").default(""),
});

export const updateHabitCompletionNoteSchema = z.object({
  note: z.string().trim().max(500, "Заметка не может быть длиннее 500 символов").default(""),
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  userId: true,
  unlockedAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertUserChallengeSchema = createInsertSchema(userChallenges).omit({
  id: true,
  userId: true,
  startedAt: true,
  completedAt: true,
});

export const insertGroupHabitSchema = createInsertSchema(groupHabits).omit({
  id: true,
  ownerId: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const updateUserProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  bio: z.string().max(500).optional(),
  dailyGoal: z.number().min(1).max(50).optional(),
  weeklyGoal: z.number().min(1).max(500).optional(),
});

// ========== TypeScript Types ==========

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;

export type InsertHabitCompletion = z.infer<typeof insertHabitCompletionSchema>;
export type HabitCompletion = typeof habitCompletions.$inferSelect;

export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;

export type Challenge = typeof challenges.$inferSelect;
export type UserChallenge = typeof userChallenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type InsertUserChallenge = z.infer<typeof insertUserChallengeSchema>;

export type GroupHabit = typeof groupHabits.$inferSelect;
export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupHabit = z.infer<typeof insertGroupHabitSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type UpdateUserProfile = z.infer<typeof updateUserProfileSchema>;

// ========== Client-side Types with Computed Properties ==========

export interface HabitWithProgress extends Habit {
  currentStreak: number;
  weekProgress: number[];
  todayCompleted: boolean;
  todayValue?: number;
  completions?: HabitCompletion[];
}

export interface UserWithStats extends User {
  totalHabits: number;
  activeStreaks: number;
  totalXP: number;
  nextLevelXP: number;
  levelProgress: number;
}

export interface AchievementWithProgress extends Achievement {
  progress: number;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface ChallengeWithProgress extends Challenge {
  progress: number;
  completed: boolean;
  habitTitle?: string;
  habitEmoji?: string;
}

export interface GroupHabitWithMembers extends GroupHabit {
  members: (GroupMember & { user: User })[];
  totalMembers: number;
  totalCompletions: number;
}

// ========== Statistics Types ==========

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
  achievements: AchievementWithProgress[];
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  profileImageUrl?: string;
  level: number;
  xp: number;
  totalCompletions: number;
  currentStreak: number;
  rank: number;
}

export interface WeeklyInsight {
  weekStart: string;
  totalCompletions: number;
  topCategory: HabitCategory;
  mostConsistent: string;
  motivationalQuote: string;
}
