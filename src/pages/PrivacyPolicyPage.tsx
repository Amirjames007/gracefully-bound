import { ArrowLeft } from 'lucide-react';
import { DELETE_ACCOUNT_URL, type AppRoute } from '../types/models';

interface PrivacyPolicyPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function PrivacyPolicyPage({ onNavigate }: PrivacyPolicyPageProps) {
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
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Christian Marriage · Gracefully Bound · Effective 2026
          </p>
        </header>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            1. Purpose &amp; Scope
          </h2>
          <p>
            Christian Marriage (Gracefully Bound) is a private, text-only matrimony matchmaking
            service built exclusively for Christian adults (18+). We do not collect photos, we do
            not operate public chat rooms, and we never sell or rent user information.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            2. Exact Data We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Google Sign-In Account Data:</strong> Your Firebase Auth UID and verified
              Google email address for secure authentication.
            </li>
            <li>
              <strong>Matchmaking Profile Details:</strong> Full name, gender, age (18–80), height,
              education, city, occupation, marital status, caste/denomination, and a short bio (up
              to 300 characters).
            </li>
            <li>
              <strong>Private WhatsApp Number:</strong> Stored in an isolated private document
              (<code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">users/uid/private/contact</code>).
            </li>
            <li>
              <strong>Connection Requests &amp; Safety Reports:</strong> Records of mediator-assisted
              connection requests and any safety reports you submit.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            3. Why Your WhatsApp Number Is Private (Mediator-Only Access)
          </h2>
          <p>
            To protect families and individuals from unsolicited messages, your WhatsApp number is{' '}
            <strong>never displayed</strong> on the public match feed, never included in connection
            request documents, and never shared with other users inside the app. Only authorized
            community mediators can view your WhatsApp number in order to contact both parties
            personally when a connection request is reviewed.
          </p>
        </section>

        <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
          <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
            4. Account &amp; Data Deletion
          </h2>
          <p>
            You may permanently delete your account at any time inside the app under{' '}
            <strong>Settings → Delete My Account</strong>. This removes your Firebase
            Authentication record, your public profile document, and your private WhatsApp contact
            document. You may also submit a deletion request via our web link:{' '}
            <a
              href={DELETE_ACCOUNT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0F766E] underline"
            >
              {DELETE_ACCOUNT_URL}
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
