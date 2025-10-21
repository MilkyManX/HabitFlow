import { useQuery } from '@tanstack/react-query';
import type { HabitWithProgress } from '@shared/schema';
import { calculateOverallStats, getAchievements } from '@/lib/overall-stats-utils';
import { exportToCSV, generateMonthlyReport } from '@/lib/export-utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart3, Award, TrendingUp, FileDown, FileText } from 'lucide-react';
import { CATEGORY_COLORS } from '@/lib/emoji-data';

export default function Stats() {
  const { data: habits = [], isLoading } = useQuery<HabitWithProgress[]>({
    queryKey: ['/api/habits'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 pb-20">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="h-32 bg-card rounded-lg animate-pulse" />
          <div className="h-64 bg-card rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  const stats = calculateOverallStats(habits);
  const achievements = getAchievements(stats);
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const maxActivity = Math.max(...stats.weekdayActivity.map(d => d.count), 1);

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2" data-testid="text-stats-title">
              Статистика
            </h1>
            <p className="text-sm text-muted-foreground" data-testid="text-stats-subtitle">
              Ваши достижения и прогресс
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => exportToCSV(habits)}
              disabled={habits.length === 0}
              data-testid="button-export-csv"
            >
              <FileDown className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">CSV</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => generateMonthlyReport(habits)}
              disabled={habits.length === 0}
              data-testid="button-export-pdf"
            >
              <FileText className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card data-testid="card-total-habits">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Всего привычек
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-total-habits">
                {stats.activeHabits}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-month-completions">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                За месяц
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-month-completions">
                {stats.totalCompletionsThisMonth}
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-completion-rate">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Процент выполнения
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-completion-rate">
                {Math.round(stats.averageCompletionRate)}%
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-current-streak">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Текущая серия
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" data-testid="text-current-streak">
                {stats.currentStreak} 🔥
              </div>
            </CardContent>
          </Card>
        </div>

        <Card data-testid="card-weekday-activity">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Активность по дням недели
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.weekdayActivity.map((day) => {
                const percentage = maxActivity > 0 ? (day.count / maxActivity) * 100 : 0;
                return (
                  <div key={day.day} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium w-8" data-testid={`text-day-${day.day}`}>
                        {day.day}
                      </span>
                      <span className="text-muted-foreground" data-testid={`text-count-${day.day}`}>
                        {day.count} выполнений
                      </span>
                    </div>
                    <Progress 
                      value={percentage} 
                      className="h-2"
                      data-testid={`progress-${day.day}`}
                    />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {stats.topHabits.length > 0 && (
          <Card data-testid="card-top-habits">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Топ-3 привычки
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.topHabits.map((habit, index) => {
                  const categoryColor = CATEGORY_COLORS[habit.category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.health;
                  return (
                    <div
                      key={habit.id}
                      className="flex items-center gap-4 p-3 rounded-lg border hover-elevate"
                      data-testid={`top-habit-${index + 1}`}
                    >
                      <div className="text-2xl" data-testid={`emoji-${index + 1}`}>
                        {habit.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate" data-testid={`title-${index + 1}`}>
                          {habit.title}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span data-testid={`streak-${index + 1}`}>
                            🔥 {habit.currentStreak} дней
                          </span>
                          <span>•</span>
                          <span data-testid={`rate-${index + 1}`}>
                            {Math.round(habit.completionRate)}%
                          </span>
                        </div>
                      </div>
                      <div
                        className="w-1 h-12 rounded"
                        style={{ backgroundColor: categoryColor }}
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Card data-testid="card-achievements">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Достижения
              </CardTitle>
              <Badge variant="secondary" data-testid="badge-achievements-count">
                {unlockedCount}/{achievements.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`p-4 rounded-lg border ${
                    achievement.unlocked
                      ? 'bg-card hover-elevate'
                      : 'opacity-50 bg-muted/30'
                  }`}
                  data-testid={`achievement-${achievement.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="text-3xl" data-testid={`icon-${achievement.id}`}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium mb-1" data-testid={`title-${achievement.id}`}>
                        {achievement.title}
                      </h4>
                      <p className="text-sm text-muted-foreground mb-2" data-testid={`desc-${achievement.id}`}>
                        {achievement.description}
                      </p>
                      {!achievement.unlocked && achievement.progress !== undefined && achievement.target && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Прогресс</span>
                            <span data-testid={`progress-text-${achievement.id}`}>
                              {achievement.progress}/{achievement.target}
                            </span>
                          </div>
                          <Progress
                            value={(achievement.progress / achievement.target) * 100}
                            className="h-1"
                            data-testid={`progress-bar-${achievement.id}`}
                          />
                        </div>
                      )}
                      {achievement.unlocked && (
                        <Badge variant="default" className="bg-green-500 dark:bg-green-600" data-testid={`unlocked-${achievement.id}`}>
                          Получено
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
