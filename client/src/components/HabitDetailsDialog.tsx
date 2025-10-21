import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HabitStats } from './HabitStats';
import type { HabitWithProgress } from '@shared/schema';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface HabitDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  habit: HabitWithProgress | null;
}

export function HabitDetailsDialog({ open, onClose, habit }: HabitDetailsDialogProps) {
  const { toast } = useToast();

  const updateNoteMutation = useMutation({
    mutationFn: async ({ completionId, note }: { completionId: string; note: string }) => {
      return apiRequest('PATCH', `/api/completions/${completionId}/note`, { note });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      toast({
        title: 'Заметка сохранена',
        description: 'Ваша заметка успешно сохранена',
      });
    },
    onError: () => {
      toast({
        title: 'Ошибка',
        description: 'Не удалось сохранить заметку',
        variant: 'destructive',
      });
    },
  });

  const handleUpdateNote = (completionId: string, note: string) => {
    updateNoteMutation.mutate({ completionId, note });
  };

  if (!habit) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[85vh] sm:max-h-[90vh] overflow-y-auto p-4 sm:p-6" data-testid="dialog-habit-details" aria-describedby="habit-details-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <span className="text-2xl sm:text-3xl">{habit.emoji}</span>
            <span className="truncate">{habit.title}</span>
          </DialogTitle>
        </DialogHeader>
        <p id="habit-details-description" className="sr-only">
          Детальная статистика о привычке
        </p>

        {habit.description && (
          <p className="text-sm sm:text-base text-muted-foreground">{habit.description}</p>
        )}

        <HabitStats
          habit={habit}
          completions={habit.completions || []}
          onUpdateNote={handleUpdateNote}
        />
      </DialogContent>
    </Dialog>
  );
}
