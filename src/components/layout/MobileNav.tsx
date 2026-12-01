import { NavLink } from 'react-router-dom';
import { Home, Map, Clock, BarChart3, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/roadmap', label: 'Plan', icon: Map },
  { to: '/app/timer', label: 'Study', icon: Clock },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/profile', label: 'Profile', icon: User },
];

export function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-ink-700/40 px-2 py-1.5 flex items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs transition-colors',
                isActive ? 'text-accent-400' : 'text-ink-500'
              )
            }
          >
            <Icon size={20} />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
