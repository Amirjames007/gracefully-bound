import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MobileBottomNav } from './components/MobileBottomNav';
import { BrandEmblem, Navbar } from './components/Navbar';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { MediatorPage } from './pages/MediatorPage';
import { MyRequestsPage } from './pages/MyRequestsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { SharePage } from './pages/SharePage';
import { TermsPage } from './pages/TermsPage';
import { recordShareClickFromUrl } from './services/shareService';
import { APP_NAME, PROJECT_NAME, type AppRoute } from './types/models';

function AppShell() {
  const [route, setRoute] = useState<AppRoute>('home');
  const { authReady, user, profile, profileLoading, isMediator, signIn, signOut } = useAuth();
  const resolvedUidRef = useRef<string | null>(null);
  const routeRef = useRef<AppRoute>('home');
  const routeHistoryRef = useRef<AppRoute[]>([]);

  useEffect(() => {
    void recordShareClickFromUrl();
  }, []);

  // After Google sign-in, automatically route to profile setup if no profile exists, otherwise to the feed
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      resolvedUidRef.current = null;
      routeHistoryRef.current = [];
      routeRef.current = 'home';
      setRoute('home');
      return;
    }
    if (profileLoading) return;
    if (resolvedUidRef.current !== user.uid) {
      const initialRoute: AppRoute = profile ? 'home' : 'profile';
      resolvedUidRef.current = user.uid;
      routeHistoryRef.current = [];
      routeRef.current = initialRoute;
      setRoute(initialRoute);
    }
  }, [authReady, user, profile, profileLoading]);

  const handleNavigate = (next: AppRoute) => {
    if (next !== routeRef.current) {
      routeHistoryRef.current.push(routeRef.current);
      routeRef.current = next;
      setRoute(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = useCallback(() => {
    const history = routeHistoryRef.current;
    if (history.length > 0) {
      const previous = history.pop()!;
      routeRef.current = previous;
      setRoute(previous);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (routeRef.current !== 'home') {
      routeRef.current = 'home';
      setRoute('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (Capacitor.isNativePlatform()) {
      void CapacitorApp.exitApp();
    }
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listenerPromise = CapacitorApp.addListener('backButton', () => {
      goBack();
    });
    return () => {
      void listenerPromise.then((handle) => handle.remove());
    };
  }, [goBack]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center gap-3 p-6">
        <BrandEmblem className="w-10 h-10 animate-pulse" />
        <p className="text-sm text-slate-600">Loading...</p>
      </div>
    );
  }

  // Login-first gate: unauthenticated users see ONLY the simple login page
  if (!user) {
    return <LoginPage />;
  }

  if (profileLoading && resolvedUidRef.current !== user.uid) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center gap-3 p-6">
        <BrandEmblem className="w-10 h-10 animate-pulse" />
        <p className="text-sm text-slate-600">Opening your account...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#1E293B]">
      <Navbar
        currentRoute={route}
        onNavigate={handleNavigate}
        canGoBack={route !== 'home'}
        onBack={goBack}
        isSignedIn={Boolean(user)}
        isMediator={isMediator}
        onSignIn={() => void signIn()}
        onSignOut={() => void signOut()}
      />

      <main className="flex-1">
        {route === 'home' && <HomePage onNavigate={handleNavigate} />}
        {route === 'profile' && <ProfilePage onNavigate={handleNavigate} />}
        {route === 'requests' && <MyRequestsPage onNavigate={handleNavigate} />}
        {route === 'share' && <SharePage />}
        {route === 'mediator' && <MediatorPage onNavigate={handleNavigate} />}
        {route === 'settings' && <SettingsPage onNavigate={handleNavigate} />}
        {route === 'privacy' && <PrivacyPolicyPage onNavigate={handleNavigate} />}
        {route === 'terms' && <TermsPage onNavigate={handleNavigate} />}
      </main>

      <footer className="border-t border-[#0F766E]/15 bg-[#F7F3EA]/85 backdrop-blur-sm py-5 pb-20 md:pb-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>
            <strong className="font-medium text-[#1E293B]">{APP_NAME}</strong> · {PROJECT_NAME}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('privacy')}
              className="text-[#0F766E] hover:text-[#0B4F4A] underline underline-offset-4 cursor-pointer min-h-[36px]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('terms')}
              className="text-[#0F766E] hover:text-[#0B4F4A] underline underline-offset-4 cursor-pointer min-h-[36px]"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav currentRoute={route} onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
