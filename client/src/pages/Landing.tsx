import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flame, Trophy, Target, Users, TrendingUp, Star } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/auth/login";
  };

  const features = [
    {
      icon: Target,
      title: "Отслеживайте привычки",
      description: "Создавайте привычки с разными типами целей и частотой выполнения",
    },
    {
      icon: Flame,
      title: "Серии выполнения",
      description: "Поддерживайте мотивацию с серией последовательных дней",
    },
    {
      icon: Trophy,
      title: "Достижения",
      description: "Получайте значки за достижение важных вех",
    },
    {
      icon: TrendingUp,
      title: "Система уровней",
      description: "Зарабатывайте опыт и повышайте уровень",
    },
    {
      icon: Star,
      title: "Челленджи",
      description: "Участвуйте в 21 и 66-дневных вызовах",
    },
    {
      icon: Users,
      title: "Групповые привычки",
      description: "Создавайте привычки вместе с друзьями",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Logo/Icon */}
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <Flame className="w-16 h-16 text-primary" />
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground">
              Трекер привычек
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Формируйте полезные привычки с геймификацией, достижениями и социальными функциями.
              Отслеживайте прогресс, зарабатывайте опыт и повышайте уровень!
            </p>
          </div>

          {/* CTA Button */}
          <div className="pt-4">
            <Button
              size="lg"
              onClick={handleLogin}
              className="px-8 py-6 text-lg"
              data-testid="button-login"
            >
              Войти через Replit
            </Button>
          </div>

          {/* Features Grid */}
          <div className="pt-12 sm:pt-16">
            <h2 className="text-2xl font-semibold mb-8 text-foreground">
              Основные функции
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="p-6 hover-elevate"
                  data-testid={`card-feature-${feature.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="rounded-full bg-primary/10 p-3">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-muted-foreground">
            Progressive Web App для iOS и Android
          </p>
        </div>
      </footer>
    </div>
  );
}
