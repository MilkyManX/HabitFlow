import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Trophy, Zap, LogOut, Edit2, Check, X, Target } from 'lucide-react';
import { calculateLevel, getXPProgressInLevel } from '@/lib/level-utils';

export default function Profile() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    bio: user?.bio || '',
    dailyGoal: user?.dailyGoal || 3,
    weeklyGoal: user?.weeklyGoal || 20,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return await apiRequest('PUT', '/api/profile', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setIsEditing(false);
      toast({
        title: 'Профиль обновлён',
        description: 'Ваши изменения сохранены',
      });
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center pb-24">
        <div className="text-center">
          <p className="text-muted-foreground">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  const xpProgress = getXPProgressInLevel(user.xp);
  const displayName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.email || 'Пользователь';

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleCancel = () => {
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      bio: user.bio || '',
      dailyGoal: user.dailyGoal || 3,
      weeklyGoal: user.weeklyGoal || 20,
    });
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Профиль
          </h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl space-y-6">
        {/* User Info Card */}
        <Card className="p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <Avatar className="w-24 h-24">
              <AvatarImage src={user.profileImageUrl || undefined} />
              <AvatarFallback className="text-2xl">
                {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>

            <div>
              <h2 className="text-2xl font-bold" data-testid="text-user-name">
                {displayName}
              </h2>
              {user.email && (
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-user-email">
                  {user.email}
                </p>
              )}
            </div>

            {/* XP Progress */}
            <div className="w-full space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-primary" />
                  <span className="font-semibold">Уровень {xpProgress.level}</span>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Zap className="w-3 h-3" />
                  <span>
                    {xpProgress.currentLevelXP} / {xpProgress.nextLevelXP} XP
                  </span>
                </div>
              </div>
              <Progress value={xpProgress.progress} className="h-2" />
            </div>
          </div>
        </Card>

        {/* Edit Profile Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Личная информация</h3>
            {!isEditing ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                data-testid="button-edit-profile"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Редактировать
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  data-testid="button-cancel-edit"
                >
                  <X className="w-4 h-4 mr-2" />
                  Отмена
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={updateProfileMutation.isPending}
                  data-testid="button-save-profile"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Сохранить
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Имя</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  disabled={!isEditing}
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Фамилия</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  disabled={!isEditing}
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">О себе</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                disabled={!isEditing}
                placeholder="Расскажите о себе..."
                rows={3}
                data-testid="input-bio"
              />
            </div>
          </div>
        </Card>

        {/* Goals Card */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Цели</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dailyGoal">Дневная цель (количество привычек)</Label>
              <Input
                id="dailyGoal"
                type="number"
                min="1"
                max="50"
                value={formData.dailyGoal}
                onChange={(e) => setFormData({ ...formData, dailyGoal: parseInt(e.target.value) || 3 })}
                disabled={!isEditing}
                data-testid="input-daily-goal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="weeklyGoal">Недельная цель (количество выполнений)</Label>
              <Input
                id="weeklyGoal"
                type="number"
                min="1"
                max="500"
                value={formData.weeklyGoal}
                onChange={(e) => setFormData({ ...formData, weeklyGoal: parseInt(e.target.value) || 20 })}
                disabled={!isEditing}
                data-testid="input-weekly-goal"
              />
            </div>
          </div>
        </Card>

        {/* Logout Button */}
        <Button
          variant="destructive"
          className="w-full"
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Выйти
        </Button>
      </main>
    </div>
  );
}
