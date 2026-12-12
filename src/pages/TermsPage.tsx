import { ArrowLeft } from 'lucide-react';
import type { AppRoute } from '../types/models';

interface TermsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function TermsPage({ onNavigate }: TermsPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('settings')}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-[#0F766E] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Settings</span>
      </button>

      <article className="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 sm:p-8 space-y-6">
        <header className="pb-4 border-b border-stone-100">
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Christian Marriage · Gracefully Bound · Community Agreement
          </p>
        </header>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            1. Eligibility (18+ Christian Marriage Only)
          </h2>
          <p>
            You must be at least <strong>18 years of age</strong> (up to 80) and legally eligible to
            marry under applicable law. This platform is dedicated exclusively to serious Christian
            marriage matchmaking. Casual dating, friendship networking, commercial promotion, or
            non-marriage solicitation is strictly prohibited.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            2. Truthful Profiles &amp; Respectful Conduct
          </h2>
          <p>
            Members must provide accurate personal, educational, city, and marital status details.
            Impersonation, misleading details, disrespectful language, or harassment of mediators or
            fellow community members will result in immediate profile suspension.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            3. Mediated Introductions
          </h2>
          <p>
            All connection requests are routed through our community mediator, who contacts both
            parties via WhatsApp to confirm mutual consent before sharing any introduction. While
            mediators take care to review profiles and act in good faith, families and individuals
            remain responsible for conducting their own due diligence prior to marriage commitments.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            4. Reporting, Moderation &amp; Account Ownership
          </h2>
          <p>
            Every profile card includes a Report &amp; Block option wired directly to our mediator
            safety queue. Mediators may approve, edit, or suspend profiles that violate these terms.
            Only you may permanently delete your own account via Settings.
          </p>
        </section>
      </article>
    </div>
  );
}
