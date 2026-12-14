import { HeartHandshake, Home, Settings, Share2, UserCircle } from 'lucide-react';
import type { AppRoute } from '../types/models';

interface MobileBottomNavProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function MobileBottomNav({ currentRoute, onNavigate }: MobileBottomNavProps) {
  const items: { route: AppRoute; label: string; icon: typeof Home }[] = [
    { route: 'home', label: 'Home', icon: Home },
    { route: 'requests', label: 'My Requests', icon: HeartHandshake },
    { route: 'profile', label: 'My Profile', icon: UserCircle },
    { route: 'share', label: 'Share', icon: Share2 },
    { route: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#0F766E]/15 shadow-[0_-4px_20px_-4px_rgba(11,79,74,0.12)] pb-safe"
    >
      <div className="grid grid-cols-5 h-14">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            currentRoute === item.route ||
            (item.route === 'settings' && (currentRoute === 'privacy' || currentRoute === 'terms'));
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigate(item.route)}
              className={`min-h-[44px] flex items-center justify-center px-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F766E] ${
                active ? 'text-white' : 'text-slate-500 hover:text-[#0F766E]'
              }`}
            >
              <span
                className={`inline-flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-full transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-[#0B4F4A] to-[#0F766E] text-white shadow-xs'
                    : ''
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
