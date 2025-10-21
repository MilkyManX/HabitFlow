import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface EmptyStateProps {
  onCreateHabit: () => void;
}

export function EmptyState({ onCreateHabit }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="mb-6 relative">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          <div className="text-5xl">✨</div>
        </div>
      </div>
      
      <h2 className="text-2xl font-semibold mb-2" data-testid="text-empty-title">
        Начните создавать лучшие привычки
      </h2>
      
      <p className="text-muted-foreground mb-8 max-w-md">
        Создайте свою первую привычку и начните отслеживать свой прогресс. 
        Маленькие шаги каждый день приводят к большим изменениям.
      </p>
      
      <Button
        size="lg"
        onClick={onCreateHabit}
        className="gap-2"
        data-testid="button-create-first-habit"
      >
        <Plus className="h-5 w-5" />
        Создать первую привычку
      </Button>
    </div>
  );
}
