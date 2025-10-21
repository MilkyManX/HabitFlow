import {
  type Habit,
  type InsertHabit,
  type HabitCompletion,
  type InsertHabitCompletion,
  type HabitWithProgress,
} from '@shared/schema';
import { randomUUID } from 'crypto';
import { calculateStreak, getLast7Days, getToday } from '../client/src/lib/date-utils';

export interface IStorage {
  // Habits
  getAllHabits(): Promise<HabitWithProgress[]>;
  getHabitById(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, habit: InsertHabit): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;
  archiveHabit(id: string): Promise<boolean>;
  
  // Completions
  getCompletionsByHabitId(habitId: string): Promise<HabitCompletion[]>;
  createCompletion(completion: InsertHabitCompletion): Promise<HabitCompletion>;
  deleteCompletionsByHabitId(habitId: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private habits: Map<string, Habit>;
  private completions: Map<string, HabitCompletion>;

  constructor() {
    this.habits = new Map();
    this.completions = new Map();
  }

  async getAllHabits(): Promise<HabitWithProgress[]> {
    const allHabits = Array.from(this.habits.values());
    const last7Days = getLast7Days();
    const today = getToday();

    const habitsWithProgress: HabitWithProgress[] = await Promise.all(
      allHabits.map(async (habit) => {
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
        };
      })
    );

    return habitsWithProgress;
  }

  async getHabitById(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = {
      id,
      ...insertHabit,
      createdAt: new Date(),
    };
    this.habits.set(id, habit);
    return habit;
  }

  async updateHabit(id: string, insertHabit: InsertHabit): Promise<Habit | undefined> {
    const existing = this.habits.get(id);
    if (!existing) return undefined;

    const updated: Habit = {
      ...existing,
      ...insertHabit,
    };
    this.habits.set(id, updated);
    return updated;
  }

  async deleteHabit(id: string): Promise<boolean> {
    const deleted = this.habits.delete(id);
    if (deleted) {
      await this.deleteCompletionsByHabitId(id);
    }
    return deleted;
  }

  async archiveHabit(id: string): Promise<boolean> {
    const habit = this.habits.get(id);
    if (!habit) return false;

    const updated: Habit = {
      ...habit,
      archived: true,
    };
    this.habits.set(id, updated);
    return true;
  }

  async getCompletionsByHabitId(habitId: string): Promise<HabitCompletion[]> {
    return Array.from(this.completions.values()).filter(
      (completion) => completion.habitId === habitId
    );
  }

  async createCompletion(insertCompletion: InsertHabitCompletion): Promise<HabitCompletion> {
    const existing = Array.from(this.completions.values()).find(
      (c) => c.habitId === insertCompletion.habitId && c.date === insertCompletion.date
    );

    if (existing) {
      const updated: HabitCompletion = {
        ...existing,
        value: insertCompletion.value,
        completedAt: new Date(),
      };
      this.completions.set(existing.id, updated);
      return updated;
    }

    const id = randomUUID();
    const completion: HabitCompletion = {
      id,
      ...insertCompletion,
      completedAt: new Date(),
    };
    this.completions.set(id, completion);
    return completion;
  }

  async deleteCompletionsByHabitId(habitId: string): Promise<boolean> {
    const completionsToDelete = Array.from(this.completions.entries())
      .filter(([_, completion]) => completion.habitId === habitId)
      .map(([id]) => id);

    completionsToDelete.forEach((id) => this.completions.delete(id));
    return true;
  }
}

export const storage = new MemStorage();
