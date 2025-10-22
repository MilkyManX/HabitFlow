import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar, Target, Flame } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Challenge, UserChallenge } from '@shared/schema';

export default function Challenges() {
  const { toast } = useToast();

  const { data: challenges = [], isLoading: loadingChallenges } = useQuery<Challenge[]>({
    queryKey: ['/api/challenges'],
  });

  const { data: userChallenges = [], isLoading: loadingUserChallenges } = useQuery<UserChallenge[]>({
    queryKey: ['/api/user-challenges'],
  });

  const isLoading = loadingChallenges || loadingUserChallenges;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pb-24">
        <div className="text-center">
          <Trophy className="w-12 h-12 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-muted-foreground">Загрузка вызовов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Trophy className="w-6 h-6 text-primary" />
            Вызовы
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Присоединяйтесь к вызовам и формируйте привычки
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-8">
        {/* Active Challenges */}
        {userChallenges.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4" data-testid="text-active-challenges">
              Активные вызовы
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userChallenges.map((uc) => {
                const challenge = challenges.find((c) => c.id === uc.challengeId);
                if (!challenge) return null;

                const progressValue = uc.progress || 0;
                const progressPercent = (progressValue / (challenge.durationDays || 1)) * 100;

                return (
                  <Card
                    key={uc.id}
                    className="p-6"
                    data-testid={`card-active-challenge-${uc.id}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">{challenge.title}</h3>
                        <p className="text-sm text-muted-foreground">{challenge.description}</p>
                      </div>
                      <Flame className="w-5 h-5 text-orange-500 flex-shrink-0" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Прогресс</span>
                        <span className="font-semibold">
                          {progressValue} / {challenge.durationDays} дней
                        </span>
                      </div>
                      <Progress value={progressPercent} className="h-2" />
                    </div>

                    <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Начат: {uc.startedAt && new Date(uc.startedAt).toLocaleDateString('ru-RU')}</span>
                      </div>
                      {uc.completedAt && (
                        <div className="flex items-center gap-1 text-green-600">
                          <Target className="w-3 h-3" />
                          <span>Завершён!</span>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Available Challenges */}
        <section>
          <h2 className="text-xl font-semibold mb-4" data-testid="text-available-challenges">
            Доступные вызовы
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {challenges
              .filter((c) => !userChallenges.some((uc) => uc.challengeId === c.id && !uc.completedAt))
              .map((challenge) => (
                <Card key={challenge.id} className="p-6" data-testid={`card-challenge-${challenge.id}`}>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{challenge.title}</h3>
                      <p className="text-sm text-muted-foreground">{challenge.description}</p>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="font-medium">{challenge.durationDays} дней</span>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => {
                        toast({
                          title: 'В разработке',
                          description: 'Функция присоединения к вызовам скоро будет доступна',
                        });
                      }}
                      data-testid={`button-join-challenge-${challenge.id}`}
                    >
                      <Trophy className="w-4 h-4 mr-2" />
                      Принять вызов
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}
