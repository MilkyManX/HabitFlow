import {
  users,
  habits,
  habitCompletions,
  achievements,
  userAchievements,
  challenges,
  userChallenges,
  groupHabits,
  groupMembers,
  notifications,
  type User,
  type UpsertUser,
  type Habit,
  type InsertHabit,
  type HabitCompletion,
  type InsertHabitCompletion,
  type Achievement,
  type UserAchievement,
  type InsertUserAchievement,
  type Challenge,
  type UserChallenge,
  type InsertChallenge,
  type InsertUserChallenge,
  type GroupHabit,
  type GroupMember,
  type InsertGroupHabit,
  type Notification,
  type InsertNotification,
  type UpdateUserProfile,
  type HabitWithProgress,
  type LeaderboardEntry,
} from '@shared/schema';
import { db } from './db';
import { eq, and, desc, sql, gte, lte, count } from 'drizzle-orm';
import { calculateStreak, getLast7Days, getToday } from '../client/src/lib/date-utils';

export interface IStorage {
  // User operations (MANDATORY for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User | undefined>;
  addXP(userId: string, xp: number): Promise<User | undefined>;
  
  // Habits
  getAllHabits(userId: string): Promise<HabitWithProgress[]>;
  getHabitById(id: string): Promise<Habit | undefined>;
  createHabit(userId: string, habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, habit: InsertHabit): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;
  archiveHabit(id: string): Promise<boolean>;
  
  // Completions
  getCompletionsByHabitId(habitId: string): Promise<HabitCompletion[]>;
  getCompletionsByUserId(userId: string, startDate?: string, endDate?: string): Promise<HabitCompletion[]>;
  createCompletion(userId: string, completion: InsertHabitCompletion): Promise<HabitCompletion>;
  deleteCompletionsByHabitId(habitId: string): Promise<boolean>;
  getCompletionById(id: string): Promise<HabitCompletion | undefined>;
  updateCompletionNote(id: string, note: string): Promise<HabitCompletion | undefined>;
  
  // Achievements
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  unlockAchievement(userId: string, achievementId: string): Promise<UserAchievement | undefined>;
  updateAchievementProgress(userId: string, achievementId: string, progress: number): Promise<void>;
  
  // Challenges
  getChallenges(): Promise<Challenge[]>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getUserChallenges(userId: string): Promise<UserChallenge[]>;
  joinChallenge(userId: string, challengeId: string, habitId: string): Promise<UserChallenge>;
  updateChallengeProgress(userChallengeId: string, progress: number): Promise<void>;
  completeChallenge(userChallengeId: string): Promise<void>;
  
  // Group Habits
  getGroupHabits(): Promise<GroupHabit[]>;
  getGroupHabit(id: string): Promise<GroupHabit | undefined>;
  createGroupHabit(ownerId: string, groupHabit: InsertGroupHabit): Promise<GroupHabit>;
  joinGroupHabit(groupId: string, userId: string): Promise<GroupMember>;
  getGroupMembers(groupId: string): Promise<GroupMember[]>;
  updateGroupMemberCompletions(groupId: string, userId: string): Promise<void>;
  
  // Notifications
  getUserNotifications(userId: string): Promise<Notification[]>;
  getNotificationById(id: string): Promise<Notification | undefined>;
  createNotification(userId: string, notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<boolean>;
  
  // Leaderboard
  getLeaderboard(limit?: number): Promise<LeaderboardEntry[]>;
}

export class DatabaseStorage implements IStorage {
  // ========== User Operations ==========
  
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async addXP(userId: string, xp: number): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const newXP = user.xp + xp;
    const newLevel = this.calculateLevel(newXP);

    const [updatedUser] = await db
      .update(users)
      .set({ xp: newXP, level: newLevel, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();

    return updatedUser;
  }

  private calculateLevel(xp: number): number {
    // Level formula: level = floor(sqrt(xp / 100)) + 1
    return Math.floor(Math.sqrt(xp / 100)) + 1;
  }

  // ========== Habit Operations ==========
  
  async getAllHabits(userId: string): Promise<HabitWithProgress[]> {
    const userHabits = await db
      .select()
      .from(habits)
      .where(eq(habits.userId, userId));

    const last7Days = getLast7Days();
    const today = getToday();

    const habitsWithProgress: HabitWithProgress[] = await Promise.all(
      userHabits.map(async (habit) => {
        const completions = await this.getCompletionsByHabitId(habit.id);
        const completionDates = completions.map((c) => c.date);
        
        const weekProgress = last7Days.map((date) => {
          const completion = completions.find((c) => c.date === date);
          return completion ? completion.value : 0;
        });

        const todayCompletion = completions.find((c) => c.date === today);
        const currentStreak = calculateStreak(completionDates);

        return {
          ...habit,
          currentStreak,
          weekProgress,
          todayCompleted: !!todayCompletion,
          todayValue: todayCompletion?.value,
          completions,
        };
      })
    );

    return habitsWithProgress;
  }

  async getHabitById(id: string): Promise<Habit | undefined> {
    const [habit] = await db.select().from(habits).where(eq(habits.id, id));
    return habit;
  }

  async createHabit(userId: string, insertHabit: InsertHabit): Promise<Habit> {
    const [habit] = await db
      .insert(habits)
      .values({ ...insertHabit, userId })
      .returning();
    return habit;
  }

  async updateHabit(id: string, insertHabit: InsertHabit): Promise<Habit | undefined> {
    const [habit] = await db
      .update(habits)
      .set(insertHabit)
      .where(eq(habits.id, id))
      .returning();
    return habit;
  }

  async deleteHabit(id: string): Promise<boolean> {
    await this.deleteCompletionsByHabitId(id);
    const result = await db.delete(habits).where(eq(habits.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async archiveHabit(id: string): Promise<boolean> {
    const result = await db
      .update(habits)
      .set({ archived: true })
      .where(eq(habits.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // ========== Completion Operations ==========
  
  async getCompletionsByHabitId(habitId: string): Promise<HabitCompletion[]> {
    return await db
      .select()
      .from(habitCompletions)
      .where(eq(habitCompletions.habitId, habitId));
  }

  async getCompletionsByUserId(userId: string, startDate?: string, endDate?: string): Promise<HabitCompletion[]> {
    if (startDate && endDate) {
      return await db
        .select()
        .from(habitCompletions)
        .where(
          and(
            eq(habitCompletions.userId, userId),
            gte(habitCompletions.date, startDate),
            lte(habitCompletions.date, endDate)
          )
        );
    }

    return await db
      .select()
      .from(habitCompletions)
      .where(eq(habitCompletions.userId, userId));
  }

  async createCompletion(userId: string, insertCompletion: InsertHabitCompletion): Promise<HabitCompletion> {
    // Check if completion already exists for this date
    const [existing] = await db
      .select()
      .from(habitCompletions)
      .where(
        and(
          eq(habitCompletions.habitId, insertCompletion.habitId),
          eq(habitCompletions.date, insertCompletion.date),
          eq(habitCompletions.userId, userId)
        )
      );

    // Calculate XP based on value
    const xpEarned = insertCompletion.value > 0 ? 10 : 0;

    if (existing) {
      const [updated] = await db
        .update(habitCompletions)
        .set({
          value: insertCompletion.value,
          note: insertCompletion.note || existing.note,
          xpEarned,
          completedAt: new Date(),
        })
        .where(eq(habitCompletions.id, existing.id))
        .returning();

      // Add XP to user
      if (xpEarned > 0) {
        await this.addXP(userId, xpEarned);
      }

      return updated;
    }

    const [completion] = await db
      .insert(habitCompletions)
      .values({ 
        ...insertCompletion, 
        userId,
        xpEarned,
      })
      .returning();

    // Add XP to user
    if (xpEarned > 0) {
      await this.addXP(userId, xpEarned);
    }

    return completion;
  }

  async deleteCompletionsByHabitId(habitId: string): Promise<boolean> {
    await db.delete(habitCompletions).where(eq(habitCompletions.habitId, habitId));
    return true;
  }

  async getCompletionById(id: string): Promise<HabitCompletion | undefined> {
    const [completion] = await db
      .select()
      .from(habitCompletions)
      .where(eq(habitCompletions.id, id));
    return completion;
  }

  async updateCompletionNote(id: string, note: string): Promise<HabitCompletion | undefined> {
    const [completion] = await db
      .update(habitCompletions)
      .set({ note })
      .where(eq(habitCompletions.id, id))
      .returning();
    return completion;
  }

  // ========== Achievement Operations ==========
  
  async getAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return await db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId));
  }

  async unlockAchievement(userId: string, achievementId: string): Promise<UserAchievement | undefined> {
    const [existing] = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementId, achievementId)
        )
      );

    if (existing && existing.unlocked) {
      return existing;
    }

    const achievement = await db
      .select()
      .from(achievements)
      .where(eq(achievements.id, achievementId));

    const xpReward = achievement[0]?.xpReward || 100;

    if (existing) {
      const [updated] = await db
        .update(userAchievements)
        .set({ unlocked: true, unlockedAt: new Date() })
        .where(eq(userAchievements.id, existing.id))
        .returning();

      await this.addXP(userId, xpReward);
      return updated;
    }

    const [newAchievement] = await db
      .insert(userAchievements)
      .values({
        userId,
        achievementId,
        unlocked: true,
        progress: 0,
        unlockedAt: new Date(),
      })
      .returning();

    await this.addXP(userId, xpReward);
    return newAchievement;
  }

  async updateAchievementProgress(userId: string, achievementId: string, progress: number): Promise<void> {
    const [existing] = await db
      .select()
      .from(userAchievements)
      .where(
        and(
          eq(userAchievements.userId, userId),
          eq(userAchievements.achievementId, achievementId)
        )
      );

    if (existing) {
      await db
        .update(userAchievements)
        .set({ progress })
        .where(eq(userAchievements.id, existing.id));
    } else {
      await db.insert(userAchievements).values({
        userId,
        achievementId,
        progress,
        unlocked: false,
      });
    }
  }

  // ========== Challenge Operations ==========
  
  async getChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges);
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge;
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(insertChallenge).returning();
    return challenge;
  }

  async getUserChallenges(userId: string): Promise<UserChallenge[]> {
    return await db
      .select()
      .from(userChallenges)
      .where(eq(userChallenges.userId, userId));
  }

  async joinChallenge(userId: string, challengeId: string, habitId: string): Promise<UserChallenge> {
    const [userChallenge] = await db
      .insert(userChallenges)
      .values({ userId, challengeId, habitId })
      .returning();
    return userChallenge;
  }

  async updateChallengeProgress(userChallengeId: string, progress: number): Promise<void> {
    await db
      .update(userChallenges)
      .set({ progress })
      .where(eq(userChallenges.id, userChallengeId));
  }

  async completeChallenge(userChallengeId: string): Promise<void> {
    await db
      .update(userChallenges)
      .set({ completed: true, completedAt: new Date() })
      .where(eq(userChallenges.id, userChallengeId));
  }

  // ========== Group Habit Operations ==========
  
  async getGroupHabits(): Promise<GroupHabit[]> {
    return await db.select().from(groupHabits);
  }

  async getGroupHabit(id: string): Promise<GroupHabit | undefined> {
    const [groupHabit] = await db.select().from(groupHabits).where(eq(groupHabits.id, id));
    return groupHabit;
  }

  async createGroupHabit(ownerId: string, insertGroupHabit: InsertGroupHabit): Promise<GroupHabit> {
    const [groupHabit] = await db
      .insert(groupHabits)
      .values({ ...insertGroupHabit, ownerId })
      .returning();

    // Add owner as first member
    await db.insert(groupMembers).values({
      groupHabitId: groupHabit.id,
      userId: ownerId,
      role: 'owner',
    });

    return groupHabit;
  }

  async joinGroupHabit(groupId: string, userId: string): Promise<GroupMember> {
    const [member] = await db
      .insert(groupMembers)
      .values({ groupHabitId: groupId, userId })
      .returning();
    return member;
  }

  async getGroupMembers(groupId: string): Promise<GroupMember[]> {
    return await db
      .select()
      .from(groupMembers)
      .where(eq(groupMembers.groupHabitId, groupId));
  }

  async updateGroupMemberCompletions(groupId: string, userId: string): Promise<void> {
    await db
      .update(groupMembers)
      .set({ totalCompletions: sql`${groupMembers.totalCompletions} + 1` })
      .where(
        and(
          eq(groupMembers.groupHabitId, groupId),
          eq(groupMembers.userId, userId)
        )
      );
  }

  // ========== Notification Operations ==========
  
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async getNotificationById(id: string): Promise<Notification | undefined> {
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
    return notification;
  }

  async createNotification(userId: string, insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values({ ...insertNotification, userId })
      .returning();
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
    
    return result.rowCount !== null && result.rowCount > 0;
  }

  // ========== Leaderboard Operations ==========
  
  async getLeaderboard(limit: number = 100): Promise<LeaderboardEntry[]> {
    const topUsers = await db
      .select({
        userId: users.id,
        userName: sql<string>`COALESCE(${users.firstName} || ' ' || ${users.lastName}, ${users.email})`,
        profileImageUrl: users.profileImageUrl,
        level: users.level,
        xp: users.xp,
      })
      .from(users)
      .orderBy(desc(users.xp))
      .limit(limit);

    // Calculate completions and streaks for each user
    const leaderboard: LeaderboardEntry[] = await Promise.all(
      topUsers.map(async (user, index) => {
        const completions = await this.getCompletionsByUserId(user.userId);
        const totalCompletions = completions.filter(c => c.value > 0).length;
        
        // Calculate current streak
        const completionDates = completions
          .filter(c => c.value > 0)
          .map(c => c.date)
          .sort();
        const currentStreak = calculateStreak(completionDates);

        return {
          userId: user.userId,
          userName: user.userName || 'Anonymous',
          profileImageUrl: user.profileImageUrl || undefined,
          level: user.level,
          xp: user.xp,
          totalCompletions,
          currentStreak,
          rank: index + 1,
        };
      })
    );

    return leaderboard;
  }
}

export const storage = new DatabaseStorage();
