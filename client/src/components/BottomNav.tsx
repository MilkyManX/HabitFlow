import { Home, BarChart3, Trophy, Users, User } from 'lucide-react';
import { useLocation } from 'wouter';

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Главная', testId: 'nav-home' },
    { path: '/stats', icon: BarChart3, label: 'Статистика', testId: 'nav-stats' },
    { path: '/challenges', icon: Trophy, label: 'Вызовы', testId: 'nav-challenges' },
    { path: '/leaderboard', icon: Users, label: 'Рейтинг', testId: 'nav-leaderboard' },
    { path: '/profile', icon: User, label: 'Профиль', testId: 'nav-profile' },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border z-50 safe-area-bottom"
      data-testid="bottom-nav"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`
                flex flex-col items-center gap-0.5 px-4 py-2 transition-colors hover-elevate flex-1 max-w-[120px]
                ${isActive ? 'text-primary' : 'text-muted-foreground'}
              `}
              data-testid={item.testId}
            >
              <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${isActive ? 'fill-primary' : ''}`} />
              <span className="text-[10px] sm:text-xs font-medium mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
