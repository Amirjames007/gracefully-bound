import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { MEDIATOR_FEE_EN, MEDIATOR_FEE_UR, type UserProfile } from '../types/models';
import { getDisplayFirstName } from '../utils/validation';

interface ConnectModalProps {
  targetProfile: UserProfile | null;
  submitting: boolean;
  sentConfirmed: boolean;
  error: string | null;
  onConfirm: () => void;
  onViewRequests: () => void;
  onClose: () => void;
}

export function ConnectModal({
  targetProfile,
  submitting,
  sentConfirmed,
  error,
  onConfirm,
  onViewRequests,
  onClose,
}: ConnectModalProps) {
  if (!targetProfile) return null;

  const displayName = getDisplayFirstName(targetProfile.fullName);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-xl p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                sentConfirmed
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-[#0F766E]/10 text-[#0F766E]'
              }`}
            >
              {sentConfirmed ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2
                id="connect-modal-title"
                className="font-serif-display text-xl font-semibold text-[#1E293B]"
              >
                {sentConfirmed ? 'Connection Request Sent' : 'Request Connection'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                With {displayName} · {targetProfile.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sentConfirmed ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-700 leading-relaxed">
              Your connection request has been logged for our community mediator. You can track its
              status anytime under <strong>My Requests</strong>.
            </p>

            {/* Mediator Fee Message (English & Urdu — message only, no payment flow) */}
            <div className="rounded-xl bg-[#FDFBF7] border border-[#C9A227]/40 p-4 space-y-3">
              <p className="text-sm font-medium text-[#1E293B] leading-relaxed">
                {MEDIATOR_FEE_EN}
              </p>
              <p
                dir="rtl"
                lang="ur"
                className="text-base font-medium text-[#1E293B] leading-loose border-t border-stone-200 pt-2.5 text-right"
              >
                {MEDIATOR_FEE_UR}
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-sm font-medium hover:bg-[#0F766E]/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                Continue Browsing
              </button>
              <button
                type="button"
                onClick={onViewRequests}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer whitespace-nowrap"
              >
                View My Requests
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 p-4 space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>
                Your request goes directly to our{' '}
                <strong className="font-semibold text-[#1E293B]">
                  Christian community mediator
                </strong>
                .
              </p>
              <p>
                For your family&apos;s privacy, phone numbers are never shared inside the app. Our
                mediator will review both profiles and contact both parties respectfully on
                WhatsApp.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-sm font-medium hover:bg-[#0F766E]/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={submitting}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting ? 'Sending Request...' : 'Send Connection Request'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
