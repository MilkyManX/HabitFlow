import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Plus, Moon, Sun } from 'lucide-react';
import { HabitCard } from '@/components/HabitCard';
import { HabitDialog } from '@/components/HabitDialog';
import { HabitDetailsDialog } from '@/components/HabitDetailsDialog';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/hooks/use-toast';
import { triggerConfetti, playSuccessSound } from '@/lib/confetti';
import type { HabitWithProgress, InsertHabit } from '@shared/schema';
import { getToday } from '@/lib/date-utils';

export default function Home() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitWithProgress | null>(null);
  const [detailsHabit, setDetailsHabit] = useState<HabitWithProgress | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const { toast } = useToast();

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const { data: habits = [], isLoading } = useQuery<HabitWithProgress[]>({
    queryKey: ['/api/habits'],
  });

  const activeHabits = habits.filter((h) => !h.archived);

  const createHabitMutation = useMutation({
    mutationFn: async (data: InsertHabit) => {
      return await apiRequest('POST', '/api/habits', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      setIsCreateDialogOpen(false);
      toast({
        title: 'Привычка создана',
        description: 'Ваша новая привычка успешно добавлена!',
      });
    },
  });

  const updateHabitMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertHabit }) => {
      return await apiRequest('PUT', `/api/habits/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      setEditingHabit(null);
      toast({
        title: 'Привычка обновлена',
        description: 'Изменения сохранены!',
      });
    },
  });

  const completeHabitMutation = useMutation({
    mutationFn: async ({ habitId, value }: { habitId: string; value?: number }) => {
      return await apiRequest('POST', `/api/habits/${habitId}/complete`, {
        date: getToday(),
        value: value || 1,
      });
    },
    onSuccess: (_, variables) => {
      const habit = habits.find((h) => h.id === variables.habitId);
      if (habit) {
        triggerConfetti(habit.category);
        playSuccessSound();
      }
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      toast({
        title: 'Отлично!',
        description: 'Привычка отмечена как выполненная 🎉',
      });
    },
  });

  const archiveHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest('PUT', `/api/habits/${habitId}/archive`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      toast({
        title: 'Привычка архивирована',
        description: 'Вы можете восстановить её позже',
      });
    },
  });

  const restartHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest('POST', `/api/habits/${habitId}/restart`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      toast({
        title: 'Серия перезапущена',
        description: 'Начните с чистого листа!',
      });
    },
  });

  const deleteHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return await apiRequest('DELETE', `/api/habits/${habitId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/habits'] });
      toast({
        title: 'Привычка удалена',
        description: 'Привычка была удалена навсегда',
        variant: 'destructive',
      });
    },
  });

  const handleCreateHabit = (data: InsertHabit) => {
    createHabitMutation.mutate(data);
  };

  const handleUpdateHabit = (data: InsertHabit) => {
    if (editingHabit) {
      updateHabitMutation.mutate({ id: editingHabit.id, data });
    }
  };

  const handleCompleteHabit = (habitId: string, value?: number) => {
    completeHabitMutation.mutate({ habitId, value });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-muted-foreground">Загрузка привычек...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold" data-testid="text-app-title">
                Трекер привычек
              </h1>
              {activeHabits.length > 0 && (
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {activeHabits.length} активных привычек
                </p>
              )}
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              data-testid="button-theme-toggle"
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:py-8">
        {activeHabits.length === 0 ? (
          <EmptyState onCreateHabit={() => setIsCreateDialogOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {activeHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onComplete={handleCompleteHabit}
                onEdit={setEditingHabit}
                onArchive={(id) => archiveHabitMutation.mutate(id)}
                onRestart={(id) => restartHabitMutation.mutate(id)}
                onDelete={(id) => {
                  if (confirm('Вы уверены, что хотите удалить эту привычку?')) {
                    deleteHabitMutation.mutate(id);
                  }
                }}
                onViewDetails={setDetailsHabit}
              />
            ))}
          </div>
        )}
      </main>

      <Button
        size="lg"
        className="fixed bottom-20 right-4 sm:right-6 h-12 w-12 sm:h-14 sm:w-14 rounded-full shadow-lg z-40"
        onClick={() => setIsCreateDialogOpen(true)}
        data-testid="button-fab-create"
      >
        <Plus className="h-5 w-5 sm:h-6 sm:w-6" />
      </Button>

      <HabitDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={handleCreateHabit}
      />

      <HabitDialog
        open={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        onSubmit={handleUpdateHabit}
        habit={editingHabit || undefined}
      />

      <HabitDetailsDialog
        open={!!detailsHabit}
        onClose={() => setDetailsHabit(null)}
        habit={detailsHabit}
      />
    </div>
  );
}
