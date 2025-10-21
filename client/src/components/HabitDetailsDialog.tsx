import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { HabitWithProgress } from '@shared/schema';
import { getLast7Days, getDayName } from '@/lib/date-utils';

interface HabitDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  habit: HabitWithProgress | null;
}

export function HabitDetailsDialog({ open, onClose, habit }: HabitDetailsDialogProps) {
  if (!habit) return null;

  const last7Days = getLast7Days();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-habit-details" aria-describedby="habit-details-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-3xl">{habit.emoji}</span>
            {habit.title}
          </DialogTitle>
        </DialogHeader>
        <p id="habit-details-description" className="sr-only">
          Детальная информация о привычке
        </p>

        <div className="space-y-4">
          {habit.description && (
            <div>
              <h4 className="text-sm font-medium mb-1">Описание</h4>
              <p className="text-sm text-muted-foreground">{habit.description}</p>
            </div>
          )}

          <div>
            <h4 className="text-sm font-medium mb-2">Информация</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Категория:</span>
                <Badge
                  variant="outline"
                  style={{
                    borderColor: `hsl(var(--${habit.category}))`,
                    color: `hsl(var(--${habit.category}))`,
                  }}
                >
                  {habit.category}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Текущая серия:</span>
                <span className="font-medium">🔥 {habit.currentStreak} дней</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Тип цели:</span>
                <span className="font-medium">
                  {habit.goalType === 'boolean' && 'Да/Нет'}
                  {habit.goalType === 'counter' && `Счетчик (${habit.goalValue})`}
                  {habit.goalType === 'timer' && `Время (${habit.goalValue} мин)`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Частота:</span>
                <span className="font-medium">
                  {habit.frequencyType === 'daily' && 'Ежедневно'}
                  {habit.frequencyType === 'custom' &&
                    `По дням: ${habit.weekDays?.map(d => getDayName(d)).join(', ')}`}
                </span>
              </div>
              {habit.reminderTime && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Напоминание:</span>
                  <span className="font-medium">{habit.reminderTime}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3">Прогресс за неделю</h4>
            <div className="grid grid-cols-7 gap-2">
              {last7Days.map((date, index) => {
                const dayValue = habit.weekProgress[index];
                const isCompleted = dayValue > 0;
                const dayOfWeek = new Date(date).getDay();
                
                return (
                  <div key={date} className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">
                      {getDayName(dayOfWeek)}
                    </div>
                    <div
                      className="w-10 h-10 rounded-md flex items-center justify-center text-sm font-medium transition-all"
                      style={
                        isCompleted
                          ? {
                              backgroundColor: `hsl(var(--${habit.category}))`,
                              color: 'white',
                            }
                          : {
                              backgroundColor: 'hsl(var(--muted))',
                              color: 'hsl(var(--muted-foreground))',
                            }
                      }
                    >
                      {isCompleted ? '✓' : '–'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
