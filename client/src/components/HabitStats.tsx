import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { calculateHabitStatistics, getMonthName, getDayAbbreviation } from '@/lib/statistics-utils';
import type { HabitWithProgress, HabitCompletion } from '@shared/schema';
import { TrendingUp, Calendar, Target, Award } from 'lucide-react';

interface HabitStatsProps {
  habit: HabitWithProgress;
  completions: HabitCompletion[];
  onUpdateNote: (completionId: string, note: string) => void;
}

export function HabitStats({ habit, completions, onUpdateNote }: HabitStatsProps) {
  const [selectedDay, setSelectedDay] = useState<{ date: string; completion?: HabitCompletion } | null>(null);
  const [noteText, setNoteText] = useState('');

  const stats = calculateHabitStatistics(
    habit.id,
    habit.title,
    habit.emoji,
    habit.category as any,
    completions
  );

  const categoryColor = `var(--${habit.category})`;

  const handleDayClick = (dayData: typeof stats.last30Days[0]) => {
    const completion = completions.find(c => c.date === dayData.date);
    setSelectedDay({ date: dayData.date, completion });
    setNoteText(completion?.note || '');
  };

  const handleSaveNote = async () => {
    if (!selectedDay) return;

    if (selectedDay.completion) {
      onUpdateNote(selectedDay.completion.id, noteText);
    } else {
      const { apiRequest, queryClient } = await import('@/lib/queryClient');
      try {
        await apiRequest('POST', `/api/habits/${habit.id}/complete`, {
          date: selectedDay.date,
          value: 0,
          note: noteText,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      } catch (error) {
        console.error('Failed to save note:', error);
      }
    }
    setSelectedDay(null);
  };

  const getDayOpacity = (completed: boolean) => {
    return completed ? '1' : '0.15';
  };

  return (
    <div className="space-y-4 sm:space-y-6" data-testid="habit-stats-container">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card data-testid="stat-current-streak">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Текущая серия</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            <div className="text-xl sm:text-2xl font-bold">{stats.currentStreak}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              {stats.currentStreak === 1 ? 'день' : stats.currentStreak < 5 ? 'дня' : 'дней'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="stat-best-streak">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Лучшая серия</CardTitle>
            <Award className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            <div className="text-xl sm:text-2xl font-bold">{stats.bestStreak}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">за все время</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-completion-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">% выполнения</CardTitle>
            <Target className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            <div className="text-xl sm:text-2xl font-bold">{stats.monthCompletionRate}%</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">за месяц</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-weekly-average">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 sm:pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Среднее</CardTitle>
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-1">
            <div className="text-xl sm:text-2xl font-bold">{stats.weeklyAverage}</div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">дней в неделю</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <span className="text-xl sm:text-2xl">{habit.emoji}</span>
            Последние 30 дней
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-6">
          <div className="grid grid-cols-7 gap-1 sm:gap-2" data-testid="calendar-grid-30days">
            {stats.last30Days.map((day, index) => {
              const date = parseISO(day.date);
              const dayAbbr = getDayAbbreviation(date);
              
              return (
                <button
                  key={day.date}
                  onClick={() => handleDayClick(day)}
                  className="flex flex-col items-center gap-0.5 sm:gap-1 p-1 sm:p-2 rounded-md sm:rounded-lg hover-elevate transition-all"
                  style={{
                    backgroundColor: day.completed ? categoryColor : 'transparent',
                    opacity: getDayOpacity(day.completed),
                  }}
                  data-testid={`calendar-day-${day.date}`}
                >
                  <span className="text-[9px] sm:text-xs text-muted-foreground">{dayAbbr}</span>
                  <span className="text-xs sm:text-sm font-medium">{format(date, 'd')}</span>
                  {day.note && (
                    <div 
                      className="w-0.5 h-0.5 sm:w-1 sm:h-1 rounded-full"
                      style={{ backgroundColor: categoryColor }}
                      data-testid={`note-indicator-${day.date}`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedDay} onOpenChange={() => setSelectedDay(null)}>
        <DialogContent data-testid="dialog-day-note" aria-describedby="day-note-description">
          <DialogHeader>
            <DialogTitle>
              {selectedDay && format(parseISO(selectedDay.date), 'd MMMM yyyy', { locale: ru })}
            </DialogTitle>
          </DialogHeader>
          <p id="day-note-description" className="sr-only">
            Добавить или редактировать заметку к дню выполнения
          </p>

          <div className="space-y-4">
            {selectedDay?.completion && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: categoryColor }}
                />
                <span>Выполнено</span>
                {selectedDay.completion.value && (
                  <span className="ml-auto font-medium">{selectedDay.completion.value}</span>
                )}
              </div>
            )}
            
            {!selectedDay?.completion && (
              <p className="text-sm text-muted-foreground mb-4">
                В этот день привычка не выполнялась. Вы можете добавить заметку для рефлексии.
              </p>
            )}
                
            <div>
              <label htmlFor="day-note" className="text-sm font-medium mb-2 block">
                {selectedDay?.completion ? 'Заметка к выполнению' : 'Заметка к дню'}
              </label>
              <Textarea
                id="day-note"
                placeholder={selectedDay?.completion 
                  ? "Как прошел день? Что помогло выполнить привычку?"
                  : "Почему не получилось? Что помешало?"
                }
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="resize-none"
                rows={4}
                maxLength={500}
                data-testid="textarea-day-note"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {noteText.length}/500 символов
              </p>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleSaveNote}
                data-testid="button-save-note"
              >
                Сохранить заметку
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setSelectedDay(null)}
                data-testid="button-cancel-note"
              >
                Отмена
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
