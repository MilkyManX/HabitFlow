import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { insertHabitSchema, type InsertHabit, type HabitWithProgress, habitCategories } from '@shared/schema';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { EmojiPicker } from './EmojiPicker';
import { Checkbox } from '@/components/ui/checkbox';
import { getDayName } from '@/lib/date-utils';

interface HabitDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InsertHabit) => void;
  habit?: HabitWithProgress;
}

const categoryColors: Record<string, string> = {
  health: '#22c55e',
  work: '#3b82f6',
  personal: '#a855f7',
  fitness: '#f97316',
  mindfulness: '#6366f1',
  social: '#ec4899',
  finance: '#14b8a6',
  creativity: '#f59e0b',
};

export function HabitDialog({ open, onClose, onSubmit, habit }: HabitDialogProps) {
  const form = useForm<InsertHabit>({
    resolver: zodResolver(insertHabitSchema),
    defaultValues: habit
      ? {
          title: habit.title,
          description: habit.description || '',
          emoji: habit.emoji,
          category: habit.category as any,
          goalType: habit.goalType as any,
          goalValue: habit.goalValue || undefined,
          frequencyType: habit.frequencyType as any,
          weekDays: habit.weekDays || undefined,
          reminderTime: habit.reminderTime || undefined,
          archived: habit.archived || false,
        }
      : {
          title: '',
          description: '',
          emoji: '💪',
          category: 'health',
          goalType: 'boolean',
          goalValue: undefined,
          frequencyType: 'daily',
          weekDays: undefined,
          reminderTime: undefined,
          archived: false,
        },
  });

  const watchGoalType = form.watch('goalType');
  const watchFrequencyType = form.watch('frequencyType');
  const watchCategory = form.watch('category');

  const handleSubmit = (data: InsertHabit) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto p-4 sm:p-6" data-testid="dialog-habit-form" aria-describedby="habit-form-description">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">{habit ? 'Редактировать привычку' : 'Новая привычка'}</DialogTitle>
        </DialogHeader>
        <p id="habit-form-description" className="sr-only">
          {habit ? 'Форма редактирования привычки' : 'Форма создания новой привычки'}
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 sm:space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название привычки</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Например: Утренняя пробежка"
                      {...field}
                      data-testid="input-habit-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание (необязательно)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Добавьте детали о вашей привычке"
                      className="resize-none"
                      rows={3}
                      {...field}
                      data-testid="input-habit-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="emoji"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Выберите эмодзи</FormLabel>
                  <FormControl>
                    <EmojiPicker selected={field.value} onSelect={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Цветовая тема</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-4 gap-3">
                      {habitCategories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => field.onChange(cat)}
                          className={`p-3 rounded-lg border-2 transition-all hover-elevate ${
                            field.value === cat
                              ? 'ring-2 ring-offset-2'
                              : 'border-muted'
                          }`}
                          style={{
                            backgroundColor: field.value === cat ? categoryColors[cat] + '20' : 'transparent',
                            borderColor: categoryColors[cat],
                            ...(field.value === cat && { ringColor: categoryColors[cat] }),
                          }}
                          data-testid={`button-category-${cat}`}
                        >
                          <div
                            className="w-6 h-6 rounded-full mx-auto mb-1"
                            style={{ backgroundColor: categoryColors[cat] }}
                          />
                          <span className="text-xs font-medium capitalize">{cat}</span>
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="goalType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тип цели</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={field.value === 'boolean' ? 'default' : 'outline'}
                        onClick={() => {
                          field.onChange('boolean');
                          form.setValue('goalValue', undefined);
                        }}
                        className="flex-1"
                        data-testid="button-goal-boolean"
                      >
                        Да/Нет
                      </Button>
                      <Button
                        type="button"
                        variant={field.value === 'counter' ? 'default' : 'outline'}
                        onClick={() => field.onChange('counter')}
                        className="flex-1"
                        data-testid="button-goal-counter"
                      >
                        Счетчик
                      </Button>
                      <Button
                        type="button"
                        variant={field.value === 'timer' ? 'default' : 'outline'}
                        onClick={() => field.onChange('timer')}
                        className="flex-1"
                        data-testid="button-goal-timer"
                      >
                        Время
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchGoalType !== 'boolean' && (
              <FormField
                control={form.control}
                name="goalValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {watchGoalType === 'counter' ? 'Целевое количество' : 'Минуты'}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        placeholder={watchGoalType === 'counter' ? 'Например: 10' : 'Например: 30'}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                        value={field.value || ''}
                        data-testid="input-goal-value"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="frequencyType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Частота</FormLabel>
                  <FormControl>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={field.value === 'daily' ? 'default' : 'outline'}
                        onClick={() => {
                          field.onChange('daily');
                          form.setValue('weekDays', undefined);
                        }}
                        className="flex-1"
                        data-testid="button-frequency-daily"
                      >
                        Ежедневно
                      </Button>
                      <Button
                        type="button"
                        variant={field.value === 'custom' ? 'default' : 'outline'}
                        onClick={() => field.onChange('custom')}
                        className="flex-1"
                        data-testid="button-frequency-custom"
                      >
                        По дням недели
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchFrequencyType === 'custom' && (
              <FormField
                control={form.control}
                name="weekDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Выберите дни недели</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-7 gap-2">
                        {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                          const isSelected = field.value?.includes(day);
                          return (
                            <Button
                              key={day}
                              type="button"
                              variant={isSelected ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => {
                                const current = field.value || [];
                                const updated = isSelected
                                  ? current.filter((d) => d !== day)
                                  : [...current, day].sort();
                                field.onChange(updated.length > 0 ? updated : undefined);
                              }}
                              data-testid={`button-weekday-${day}`}
                            >
                              {getDayName(day)}
                            </Button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="reminderTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Время напоминания (необязательно)</FormLabel>
                  <FormControl>
                    <Input
                      type="time"
                      {...field}
                      value={field.value || ''}
                      data-testid="input-reminder-time"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-cancel"
              >
                Отмена
              </Button>
              <Button type="submit" className="flex-1" data-testid="button-submit">
                {habit ? 'Сохранить' : 'Создать'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
