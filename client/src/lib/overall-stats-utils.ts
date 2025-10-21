import { format, eachDayOfInterval, startOfMonth, endOfMonth, getDay } from 'date-fns';
import type { HabitWithProgress } from '@shared/schema';

export interface OverallStats {
  totalHabits: number;
  activeHabits: number;
  totalCompletionsThisMonth: number;
  averageCompletionRate: number;
  currentStreak: number;
  bestStreak: number;
  weekdayActivity: { day: string; count: number }[];
  topHabits: Array<{
    id: string;
    title: string;
    emoji: string;
    category: string;
    currentStreak: number;
    completionRate: number;
  }>;
}

export function calculateOverallStats(habits: HabitWithProgress[]): OverallStats {
  const activeHabits = habits.filter(h => !h.archived);
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);

  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const monthDatesSet = new Set(monthDays.map(d => format(d, 'yyyy-MM-dd')));

  let totalCompletionsThisMonth = 0;
  let totalPossibleCompletions = 0;
  const weekdayCount = [0, 0, 0, 0, 0, 0, 0];

  const habitStats = activeHabits.map(habit => {
    const completions = habit.completions || [];
    const monthCompletions = completions.filter(c => 
      monthDatesSet.has(c.date) && c.value > 0
    );

    totalCompletionsThisMonth += monthCompletions.length;
    totalPossibleCompletions += monthDays.length;

    monthCompletions.forEach(c => {
      const dayOfWeek = getDay(new Date(c.date));
      weekdayCount[dayOfWeek]++;
    });

    const { currentStreak, bestStreak } = calculateStreaks(completions);
    const completionRate = monthCompletions.length > 0 
      ? (monthCompletions.length / monthDays.length) * 100 
      : 0;

    return {
      id: habit.id,
      title: habit.title,
      emoji: habit.emoji,
      category: habit.category,
      currentStreak,
      bestStreak,
      completionRate,
    };
  });

  const averageCompletionRate = totalPossibleCompletions > 0
    ? (totalCompletionsThisMonth / totalPossibleCompletions) * 100
    : 0;

  const topHabits = habitStats
    .sort((a, b) => b.currentStreak - a.currentStreak)
    .slice(0, 3);

  const weekdayActivity = [
    { day: 'Пн', count: weekdayCount[1] },
    { day: 'Вт', count: weekdayCount[2] },
    { day: 'Ср', count: weekdayCount[3] },
    { day: 'Чт', count: weekdayCount[4] },
    { day: 'Пт', count: weekdayCount[5] },
    { day: 'Сб', count: weekdayCount[6] },
    { day: 'Вс', count: weekdayCount[0] },
  ];

  const allStreaks = habitStats.map(h => h.currentStreak);
  const currentStreak = Math.max(...allStreaks, 0);
  const allBestStreaks = habitStats.map(h => h.bestStreak);
  const bestStreak = Math.max(...allBestStreaks, 0);

  return {
    totalHabits: habits.length,
    activeHabits: activeHabits.length,
    totalCompletionsThisMonth,
    averageCompletionRate,
    currentStreak,
    bestStreak,
    weekdayActivity,
    topHabits,
  };
}

function calculateStreaks(completions: any[]) {
  if (completions.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const sortedCompletions = completions
    .filter(c => c.value > 0)
    .map(c => new Date(c.date))
    .sort((a, b) => b.getTime() - a.getTime());

  if (sortedCompletions.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastCompletion = sortedCompletions[0];
  lastCompletion.setHours(0, 0, 0, 0);
  const daysDiff = Math.floor((today.getTime() - lastCompletion.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff <= 1) {
    currentStreak = 1;

    for (let i = 1; i < sortedCompletions.length; i++) {
      const prev = sortedCompletions[i - 1];
      const curr = sortedCompletions[i];
      prev.setHours(0, 0, 0, 0);
      curr.setHours(0, 0, 0, 0);
      const diff = Math.floor((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));

      if (diff === 1) {
        currentStreak++;
        tempStreak++;
      } else {
        break;
      }
    }
  }

  tempStreak = 1;
  for (let i = 1; i < sortedCompletions.length; i++) {
    const prev = sortedCompletions[i - 1];
    const curr = sortedCompletions[i];
    prev.setHours(0, 0, 0, 0);
    curr.setHours(0, 0, 0, 0);
    const diff = Math.floor((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));

    if (diff === 1) {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  bestStreak = Math.max(bestStreak, currentStreak);

  return { currentStreak, bestStreak };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

export function getAchievements(stats: OverallStats): Achievement[] {
  return [
    {
      id: 'first-habit',
      title: 'Первая привычка',
      description: 'Создайте свою первую привычку',
      icon: '🌱',
      unlocked: stats.totalHabits >= 1,
    },
    {
      id: 'habit-collector',
      title: 'Коллекционер',
      description: 'Создайте 5 привычек',
      icon: '📚',
      unlocked: stats.totalHabits >= 5,
      progress: Math.min(stats.totalHabits, 5),
      target: 5,
    },
    {
      id: 'week-streak',
      title: 'Недельный марафон',
      description: 'Выполняйте привычку 7 дней подряд',
      icon: '🔥',
      unlocked: stats.currentStreak >= 7,
      progress: Math.min(stats.currentStreak, 7),
      target: 7,
    },
    {
      id: 'month-streak',
      title: 'Месячный герой',
      description: 'Выполняйте привычку 30 дней подряд',
      icon: '💪',
      unlocked: stats.currentStreak >= 30,
      progress: Math.min(stats.currentStreak, 30),
      target: 30,
    },
    {
      id: 'perfect-month',
      title: 'Идеальный месяц',
      description: 'Достигните 100% выполнения за месяц',
      icon: '⭐',
      unlocked: stats.averageCompletionRate >= 100,
      progress: Math.min(Math.round(stats.averageCompletionRate), 100),
      target: 100,
    },
    {
      id: 'century',
      title: 'Сотня',
      description: 'Выполните 100 привычек за месяц',
      icon: '💯',
      unlocked: stats.totalCompletionsThisMonth >= 100,
      progress: Math.min(stats.totalCompletionsThisMonth, 100),
      target: 100,
    },
  ];
}
