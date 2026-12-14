import { BrandEmblem } from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';
import { APP_NAME, PROJECT_NAME } from '../types/models';

export function LoginPage() {
  const { signIn, authError } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B4F4A] bg-[radial-gradient(circle_at_top_right,rgba(201,162,39,0.24),transparent_50%),linear-gradient(145deg,#0B4F4A_0%,#0F766E_55%,#115E59_100%)] flex items-center justify-center px-4 py-12">
      <main className="w-full max-w-sm bg-white rounded-3xl border border-[#C9A227]/30 ring-2 ring-[#C9A227]/45 shadow-[0_24px_60px_-12px_rgba(11,79,74,0.55)] px-7 py-10 text-center space-y-7">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#0F766E]/10 border border-[#0F766E]/25 flex items-center justify-center">
            <BrandEmblem className="w-9 h-9" />
          </div>
          <div className="space-y-1">
            <h1 className="font-serif-display text-3xl font-semibold tracking-tight text-[#1E293B]">
              {APP_NAME}
            </h1>
            <p className="text-sm font-medium text-[#0F766E]">{PROJECT_NAME}</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Private, mediator-guided Christian matchmaking.
        </p>

        {authError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800 text-left"
          >
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={() => void signIn()}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-[#0B4F4A] via-[#0F766E] to-[#115E59] text-white text-sm font-medium hover:brightness-110 transition-all shadow-md shadow-[#0F766E]/30 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      </main>
    </div>
  );
}
