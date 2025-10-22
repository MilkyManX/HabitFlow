import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Users, Trophy, Medal, Zap } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { calculateLevel } from '@/lib/level-utils';

interface LeaderboardUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  xp: number;
  totalCompletions: number;
  currentStreak: number;
}

export default function Leaderboard() {
  const { user: currentUser } = useAuth();

  const { data: leaderboard = [], isLoading } = useQuery<LeaderboardUser[]>({
    queryKey: ['/api/leaderboard'],
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return null;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500/10 border-yellow-500/30';
    if (rank === 2) return 'bg-gray-400/10 border-gray-400/30';
    if (rank === 3) return 'bg-amber-600/10 border-amber-600/30';
    return '';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pb-24">
        <div className="text-center">
          <Users className="w-12 h-12 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-muted-foreground">Загрузка рейтинга...</p>
        </div>
      </div>
    );
  }

  const currentUserRank = leaderboard.findIndex((u) => u.id === currentUser?.id) + 1;

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <Users className="w-6 h-6 text-primary" />
            Рейтинг
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Соревнуйтесь с другими пользователями
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {currentUser && currentUserRank > 0 && (
          <Card className="p-4 mb-6 bg-primary/5 border-primary/20" data-testid="card-current-user">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-lg font-bold text-primary">#{currentUserRank}</div>
                <Avatar className="w-10 h-10">
                  <AvatarImage src={currentUser.profileImageUrl || undefined} />
                  <AvatarFallback>
                    {currentUser.firstName?.[0]?.toUpperCase() || currentUser.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {currentUser.firstName && currentUser.lastName
                      ? `${currentUser.firstName} ${currentUser.lastName}`
                      : currentUser.email || 'Пользователь'}
                  </p>
                  <p className="text-xs text-muted-foreground">Ваша позиция</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">{currentUser.xp} XP</p>
                <p className="text-xs text-muted-foreground">Уровень {calculateLevel(currentUser.xp)}</p>
              </div>
            </div>
          </Card>
        )}

        <div className="space-y-3">
          {leaderboard.map((user, index) => {
            const rank = index + 1;
            const level = calculateLevel(user.xp);
            const isCurrentUser = user.id === currentUser?.id;

            return (
              <Card
                key={user.id}
                className={`p-4 transition-all ${getRankColor(rank)} ${
                  isCurrentUser ? 'ring-2 ring-primary' : ''
                }`}
                data-testid={`card-leaderboard-${rank}`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 text-center">
                    {getRankIcon(rank) || (
                      <span className="font-bold text-lg text-muted-foreground">
                        {rank}
                      </span>
                    )}
                  </div>

                  <Avatar className="w-12 h-12">
                    <AvatarImage src={user.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">
                        {user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.email || 'Пользователь'}
                      </p>
                      {isCurrentUser && (
                        <Badge variant="secondary" className="text-xs">Вы</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>Уровень {level}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="w-3 h-3" />
                        <span>{user.totalCompletions} выполнений</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-lg">{user.xp}</p>
                    <p className="text-xs text-muted-foreground">XP</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {leaderboard.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <p className="text-lg font-medium mb-2">Нет данных</p>
            <p className="text-sm text-muted-foreground">
              Начните выполнять привычки, чтобы попасть в рейтинг
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
