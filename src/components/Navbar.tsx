import { LogOut } from 'lucide-react';
import { APP_NAME, PROJECT_NAME, type AppRoute } from '../types/models';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isSignedIn: boolean;
  isMediator: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function BrandEmblem({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="14" cy="20" r="8.5" stroke="#0F766E" strokeWidth="2" />
      <circle cx="22" cy="20" r="8.5" stroke="#C9A227" strokeWidth="2" />
      <path d="M18 4V13M14.5 7.5H21.5" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Navbar({
  currentRoute,
  onNavigate,
  isSignedIn,
  isMediator,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const navItems: { route: AppRoute; label: string }[] = [
    { route: 'home', label: 'Home' },
    { route: 'requests', label: 'My Requests' },
    { route: 'profile', label: 'My Profile' },
    { route: 'share', label: 'Share' },
    { route: 'settings', label: 'Settings' },
  ];

  if (isMediator) {
    navItems.push({ route: 'mediator', label: 'Mediator Panel' });
  }

  return (
    <header className="sticky top-0 z-30 bg-[#FDFBF7]/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] rounded-lg"
        >
          <BrandEmblem className="w-7 h-7 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="font-serif-display text-base sm:text-lg font-semibold tracking-tight text-[#1E293B]">
              {APP_NAME}
            </span>
            <span className="text-[11px] font-medium text-[#0F766E]">{PROJECT_NAME}</span>
          </span>
        </button>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active =
              currentRoute === item.route ||
              (item.route === 'settings' && (currentRoute === 'privacy' || currentRoute === 'terms'));
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`min-h-[40px] px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] ${
                  active
                    ? 'border-[#0F766E] text-[#0F766E]'
                    : 'border-transparent text-slate-600 hover:text-[#1E293B] hover:border-stone-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-2 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-xs sm:text-sm font-medium hover:bg-[#0F766E]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-[#0F766E] text-white text-xs sm:text-sm font-medium hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              Continue with Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
