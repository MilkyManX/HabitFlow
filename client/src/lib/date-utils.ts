import { format, startOfDay, subDays, isToday, differenceInDays } from 'date-fns';
import { ru } from 'date-fns/locale';

export function getToday(): string {
  return format(startOfDay(new Date()), 'yyyy-MM-dd');
}

export function getDateString(date: Date): string {
  return format(startOfDay(date), 'yyyy-MM-dd');
}

export function getLast7Days(): string[] {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    return getDateString(date);
  });
}

export function isTodayDate(dateString: string): boolean {
  return dateString === getToday();
}

export function calculateStreak(completionDates: string[]): number {
  if (completionDates.length === 0) return 0;
  
  const sortedDates = completionDates
    .map(d => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime());
  
  let streak = 0;
  let expectedDate = startOfDay(new Date());
  
  for (const date of sortedDates) {
    const completionDate = startOfDay(date);
    const diff = differenceInDays(expectedDate, completionDate);
    
    if (diff === 0) {
      streak++;
      expectedDate = subDays(expectedDate, 1);
    } else if (diff === 1 && streak === 0) {
      streak++;
      expectedDate = subDays(completionDate, 1);
    } else {
      break;
    }
  }
  
  return streak;
}

export function getDayName(dayIndex: number): string {
  const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  return days[dayIndex];
}
