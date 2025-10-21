import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Info, MoreVertical, Archive, RotateCcw, Trash2, Edit } from 'lucide-react';
import type { HabitWithProgress } from '@shared/schema';
import { CircularProgress } from './CircularProgress';

interface HabitCardProps {
  habit: HabitWithProgress;
  onComplete: (habitId: string, value?: number) => void;
  onEdit: (habit: HabitWithProgress) => void;
  onArchive: (habitId: string) => void;
  onRestart: (habitId: string) => void;
  onDelete: (habitId: string) => void;
  onViewDetails: (habit: HabitWithProgress) => void;
}

export function HabitCard({
  habit,
  onComplete,
  onEdit,
  onArchive,
  onRestart,
  onDelete,
  onViewDetails,
}: HabitCardProps) {
  const [isCompleting, setIsCompleting] = useState(false);

  const handleQuickComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    
    if (habit.goalType === 'boolean') {
      onComplete(habit.id);
    } else if (habit.goalType === 'counter' && habit.goalValue) {
      onComplete(habit.id, habit.goalValue);
    } else if (habit.goalType === 'timer' && habit.goalValue) {
      onComplete(habit.id, habit.goalValue);
    }
    
    setTimeout(() => setIsCompleting(false), 500);
  };

  const completedCount = habit.weekProgress.filter(v => v > 0).length;
  const totalDays = habit.weekProgress.length;
  const progressPercent = Math.round((completedCount / totalDays) * 100);


  const categoryColor = `hsl(var(--${habit.category}))`;
  
  return (
    <Card
      className="relative min-h-[180px] p-4 flex flex-col justify-between transition-all hover-elevate"
      style={
        habit.todayCompleted
          ? {
              borderWidth: '2px',
              borderColor: categoryColor,
            }
          : undefined
      }
      data-testid={`card-habit-${habit.id}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-3xl flex-shrink-0" data-testid={`emoji-${habit.id}`}>
            {habit.emoji}
          </span>
          {habit.todayCompleted && habit.goalType === 'boolean' && (
            <Checkbox
              checked={true}
              className="flex-shrink-0"
              data-testid={`checkbox-completed-${habit.id}`}
            />
          )}
          {!habit.todayCompleted && habit.goalType === 'boolean' && (
            <Button
              size="icon"
              variant="ghost"
              className="flex-shrink-0 h-5 w-5"
              onClick={handleQuickComplete}
              data-testid={`button-quick-complete-${habit.id}`}
            >
              <div
                className="h-5 w-5 rounded hover-elevate"
                style={{
                  borderWidth: '2px',
                  borderColor: categoryColor,
                }}
              />
            </Button>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 flex-shrink-0"
              data-testid={`button-menu-${habit.id}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(habit)} data-testid={`menu-edit-${habit.id}`}>
              <Edit className="h-4 w-4 mr-2" />
              Редактировать
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onViewDetails(habit)} data-testid={`menu-details-${habit.id}`}>
              <Info className="h-4 w-4 mr-2" />
              Детали
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onRestart(habit.id)} data-testid={`menu-restart-${habit.id}`}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Перезапустить серию
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onArchive(habit.id)} data-testid={`menu-archive-${habit.id}`}>
              <Archive className="h-4 w-4 mr-2" />
              Архивировать
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(habit.id)}
              className="text-destructive"
              data-testid={`menu-delete-${habit.id}`}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex-1 mb-3">
        <h3
          className="font-semibold text-lg mb-1 line-clamp-2"
          data-testid={`text-habit-title-${habit.id}`}
        >
          {habit.title}
        </h3>
        {habit.description && (
          <p className="text-sm text-muted-foreground line-clamp-1">
            {habit.description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {habit.currentStreak > 0 && (
            <Badge variant="secondary" className="gap-1" data-testid={`badge-streak-${habit.id}`}>
              🔥 {habit.currentStreak}
            </Badge>
          )}
          <Badge
            variant="outline"
            style={{
              borderColor: `hsl(var(--${habit.category}))`,
              color: `hsl(var(--${habit.category}))`,
            }}
            data-testid={`badge-category-${habit.id}`}
          >
            {habit.category}
          </Badge>
        </div>

        <CircularProgress
          progress={progressPercent}
          completed={completedCount}
          total={totalDays}
          color={habit.category}
        />
      </div>

      {!habit.todayCompleted && habit.goalType !== 'boolean' && (
        <Button
          className="mt-3 w-full"
          variant="outline"
          size="sm"
          onClick={handleQuickComplete}
          data-testid={`button-complete-${habit.id}`}
        >
          Отметить выполнение
        </Button>
      )}
    </Card>
  );
}
