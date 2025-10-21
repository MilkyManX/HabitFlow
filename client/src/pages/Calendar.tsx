import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { HabitWithProgress } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, Circle } from 'lucide-react';
import { CATEGORY_COLORS } from '@/lib/emoji-data';
import { getToday } from '@/lib/date-utils';
import { useToast } from '@/hooks/use-toast';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isSameMonth, startOfWeek, endOfWeek, addMonths, subMonths } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { toast } = useToast();

  const { data: habits = [], isLoading } = useQuery<HabitWithProgress[]>({
    queryKey: ['/api/habits'],
  });

  const activeHabits = habits.filter(h => !h.archived);

  const completeHabitMutation = useMutation({
    mutationFn: async ({ habitId, date, value }: { habitId: string; date: string; value?: number }) => {
      return await apiRequest('POST', `/api/habits/${habitId}/complete`, {
        date,
        value,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
    },
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const habitsForSelectedDate = activeHabits.map(habit => {
    const completion = habit.completions?.find(c => c.date === selectedDateStr);
    return {
      ...habit,
      isCompleted: !!completion && completion.value > 0,
      completion,
    };
  });

  const handleCompleteHabit = (habitId: string, goalType: string) => {
    const value = goalType === 'boolean' ? 1 : goalType === 'counter' ? 1 : 30;
    completeHabitMutation.mutate(
      { habitId, date: selectedDateStr, value },
      {
        onSuccess: () => {
          toast({
            title: 'Выполнено!',
            description: 'Привычка отмечена как выполненная',
          });
        },
      }
    );
  };

  const handleCompleteAll = () => {
    const incomplete = habitsForSelectedDate.filter(h => !h.isCompleted);
    incomplete.forEach(habit => {
      const value = habit.goalType === 'boolean' ? 1 : habit.goalType === 'counter' ? 1 : 30;
      completeHabitMutation.mutate({ habitId: habit.id, date: selectedDateStr, value });
    });
    toast({
      title: 'Все привычки отмечены!',
      description: `Выполнено ${incomplete.length} привычек`,
    });
  };

  const getCompletionCount = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return activeHabits.filter(habit => {
      const completion = habit.completions?.find(c => c.date === dateStr);
      return completion && completion.value > 0;
    }).length;
  };

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2" data-testid="text-calendar-title">
            Календарь
          </h1>
          <p className="text-sm text-muted-foreground" data-testid="text-calendar-subtitle">
            Просмотр и отметка выполнения по дням
          </p>
        </div>

        <Card data-testid="card-calendar">
          <CardHeader className="p-3 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                {format(currentMonth, 'LLLL yyyy', { locale: ru })}
              </CardTitle>
              <div className="flex gap-1 sm:gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  data-testid="button-prev-month"
                  className="min-w-9 min-h-9"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCurrentMonth(new Date());
                    setSelectedDate(new Date());
                  }}
                  data-testid="button-today"
                  className="min-h-9"
                >
                  Сегодня
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  data-testid="button-next-month"
                  className="min-w-9 min-h-9"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-6">
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => (
                <div
                  key={day}
                  className="text-center text-[10px] sm:text-sm font-medium text-muted-foreground p-1 sm:p-2"
                  data-testid={`header-${day}`}
                >
                  {day}
                </div>
              ))}

              {calendarDays.map((day, index) => {
                const isSelected = isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const completionCount = getCompletionCount(day);
                const totalHabits = activeHabits.length;

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedDate(day)}
                    className={`
                      relative p-1 sm:p-2 rounded-md border text-xs sm:text-sm transition-colors hover-elevate aspect-square flex flex-col items-center justify-center
                      ${isSelected ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}
                      ${!isCurrentMonth ? 'opacity-40' : ''}
                      ${isToday && !isSelected ? 'border-primary' : ''}
                    `}
                    data-testid={`day-${format(day, 'yyyy-MM-dd')}`}
                  >
                    <div className="font-medium">{format(day, 'd')}</div>
                    {completionCount > 0 && (
                      <div
                        className={`text-[9px] sm:text-xs ${isSelected ? 'text-primary-foreground' : 'text-muted-foreground'}`}
                        data-testid={`count-${format(day, 'yyyy-MM-dd')}`}
                      >
                        {completionCount}/{totalHabits}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-habits-for-day">
          <CardHeader className="p-3 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base sm:text-lg truncate">
                {format(selectedDate, 'd MMMM yyyy', { locale: ru })}
              </CardTitle>
              {habitsForSelectedDate.some(h => !h.isCompleted) && (
                <Button
                  onClick={handleCompleteAll}
                  size="sm"
                  data-testid="button-complete-all"
                  className="flex-shrink-0"
                >
                  Отметить все
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-6">
            {isLoading ? (
              <div className="space-y-2 sm:space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-14 sm:h-16 bg-card rounded-lg animate-pulse" />
                ))}
              </div>
            ) : habitsForSelectedDate.length === 0 ? (
              <div className="text-center py-8 sm:py-12 text-muted-foreground">
                <p className="text-sm sm:text-base">Нет активных привычек</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {habitsForSelectedDate.map(habit => {
                  const categoryColor = CATEGORY_COLORS[habit.category] || CATEGORY_COLORS.health;
                  return (
                    <div
                      key={habit.id}
                      className={`
                        flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border hover-elevate
                        ${habit.isCompleted ? 'bg-muted/30' : ''}
                      `}
                      data-testid={`habit-${habit.id}`}
                    >
                      <div className="text-xl sm:text-2xl flex-shrink-0" data-testid={`emoji-${habit.id}`}>
                        {habit.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4
                          className={`font-medium text-sm sm:text-base truncate ${habit.isCompleted ? 'line-through text-muted-foreground' : ''}`}
                          data-testid={`title-${habit.id}`}
                        >
                          {habit.title}
                        </h4>
                        {habit.description && (
                          <p className="text-xs sm:text-sm text-muted-foreground truncate" data-testid={`desc-${habit.id}`}>
                            {habit.description}
                          </p>
                        )}
                      </div>
                      <div
                        className="w-1 h-12 rounded"
                        style={{ backgroundColor: categoryColor }}
                      />
                      <Button
                        variant={habit.isCompleted ? 'ghost' : 'default'}
                        size="icon"
                        onClick={() => !habit.isCompleted && handleCompleteHabit(habit.id, habit.goalType)}
                        disabled={habit.isCompleted}
                        data-testid={`button-complete-${habit.id}`}
                      >
                        {habit.isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
