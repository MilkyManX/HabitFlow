import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval, isToday, parseISO, differenceInDays } from 'date-fns';
import { ru } from 'date-fns/locale';
import type { HabitCompletion, HabitStatistics, HabitCategory } from '@shared/schema';

export function calculateHabitStatistics(
  habitId: string,
  habitTitle: string,
  habitEmoji: string,
  habitCategory: HabitCategory,
  completions: HabitCompletion[]
): HabitStatistics {
  const sortedCompletions = [...completions]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const { currentStreak, bestStreak } = calculateStreaks(sortedCompletions);

  const last30Days = getLast30DaysData(completions);

  const monthCompletions = completions.filter(c => {
    const completionDate = new Date(c.date);
    const monthStart = startOfMonth(new Date());
    const monthEnd = endOfMonth(new Date());
    return completionDate >= monthStart && completionDate <= monthEnd;
  });

  const daysInMonth = differenceInDays(endOfMonth(new Date()), startOfMonth(new Date())) + 1;
  const monthCompletionRate = monthCompletions.length > 0
    ? (monthCompletions.length / daysInMonth) * 100
    : 0;

  const completionsLast30Days = last30Days.filter(d => d.completed).length;
  const weeklyAverage = completionsLast30Days / 4.285;

  return {
    habitId,
    habitTitle,
    habitEmoji,
    habitCategory,
    currentStreak,
    bestStreak,
    totalCompletions: completions.length,
    monthCompletionRate: Math.round(monthCompletionRate),
    weeklyAverage: Math.round(weeklyAverage * 10) / 10,
    last30Days,
  };
}

function calculateStreaks(sortedCompletions: HabitCompletion[]): {
  currentStreak: number;
  bestStreak: number;
} {
  if (sortedCompletions.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let previousDate: Date | null = null;

  for (const completion of sortedCompletions) {
    const completionDate = new Date(completion.date);
    completionDate.setHours(0, 0, 0, 0);

    if (previousDate === null) {
      tempStreak = 1;
    } else {
      const daysDiff = Math.floor((completionDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        tempStreak++;
      } else if (daysDiff > 1) {
        if (tempStreak > bestStreak) {
          bestStreak = tempStreak;
        }
        tempStreak = 1;
      }
    }

    previousDate = completionDate;
  }

  if (tempStreak > bestStreak) {
    bestStreak = tempStreak;
  }

  const lastCompletionDate = sortedCompletions[sortedCompletions.length - 1];
  const lastCompletedDate = new Date(lastCompletionDate.date);
  lastCompletedDate.setHours(0, 0, 0, 0);

  const daysSinceLastCompletion = Math.floor((today.getTime() - lastCompletedDate.getTime()) / (1000 * 60 * 60 * 24));

  if (daysSinceLastCompletion === 0) {
    currentStreak = tempStreak;
  } else if (daysSinceLastCompletion === 1) {
    currentStreak = tempStreak;
  } else {
    currentStreak = 0;
  }

  return { currentStreak, bestStreak };
}

function getLast30DaysData(completions: HabitCompletion[]) {
  const today = new Date();
  const thirtyDaysAgo = subDays(today, 29);

  const days = eachDayOfInterval({
    start: thirtyDaysAgo,
    end: today,
  });

  return days.map(day => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const completion = completions.find(c => c.date === dateStr);

    return {
      date: dateStr,
      completed: !!completion && completion.value > 0,
      value: completion?.value,
      note: completion?.note || undefined,
    };
  });
}

export function getMonthName(date: Date): string {
  return format(date, 'LLLL yyyy', { locale: ru });
}

export function getDayAbbreviation(date: Date): string {
  return format(date, 'EEEEEE', { locale: ru });
}
