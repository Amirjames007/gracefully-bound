import { ArrowLeft, LogOut } from 'lucide-react';
import { APP_NAME, PROJECT_NAME, type AppRoute } from '../types/models';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  canGoBack: boolean;
  onBack: () => void;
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
  canGoBack,
  onBack,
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
    <header className="sticky top-0 z-30 bg-gradient-to-r from-[#0B4F4A] via-[#0F766E] to-[#115E59] border-b border-[#0B4F4A] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Back Button + Brand Title */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
          {canGoBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 rounded-full border border-white/30 text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7C65B]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7C65B] rounded-lg"
          >
            <span className="w-9 h-9 rounded-full bg-[#F7F3EA] flex items-center justify-center shrink-0 ring-1 ring-[#E7C65B]/60 shadow-xs">
              <BrandEmblem className="w-6 h-6 shrink-0" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif-display text-base sm:text-lg font-semibold tracking-tight text-white">
                {APP_NAME}
              </span>
              <span className="text-[11px] font-medium text-[#E7C65B]">{PROJECT_NAME}</span>
            </span>
          </button>
        </div>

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
                className={`min-h-[40px] px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E7C65B] ${
                  active
                    ? 'border-[#C9A227] text-white'
                    : 'border-transparent text-white/75 hover:text-white hover:border-white/40'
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
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-2 rounded-full border border-white/40 bg-white/10 text-white text-xs sm:text-sm font-medium hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7C65B]"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 py-2 rounded-full bg-white text-[#0B4F4A] text-xs sm:text-sm font-medium hover:bg-[#F7F3EA] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7C65B]"
            >
              Continue with Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
