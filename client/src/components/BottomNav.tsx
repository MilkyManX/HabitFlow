import { Home, BarChart3, Calendar } from 'lucide-react';
import { useLocation } from 'wouter';

export function BottomNav() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Главная', testId: 'nav-home' },
    { path: '/stats', icon: BarChart3, label: 'Статистика', testId: 'nav-stats' },
    { path: '/calendar', icon: Calendar, label: 'Календарь', testId: 'nav-calendar' },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50"
      data-testid="bottom-nav"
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
                flex flex-col items-center gap-1 px-6 py-3 transition-colors hover-elevate
                ${isActive ? 'text-primary' : 'text-muted-foreground'}
              `}
              data-testid={item.testId}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'fill-primary' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
