import { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { FIELD_LIMITS, REPORT_REASONS, type UserProfile } from '../types/models';
import { getDisplayFirstName } from '../utils/validation';

interface ReportModalProps {
  targetProfile: UserProfile | null;
  submitting: boolean;
  error: string | null;
  onSubmit: (payload: { reason: string; details: string; hideProfile: boolean }) => void;
  onClose: () => void;
}

export function ReportModal({
  targetProfile,
  submitting,
  error,
  onSubmit,
  onClose,
}: ReportModalProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [hideProfile, setHideProfile] = useState(true);

  if (!targetProfile) return null;

  const displayName = getDisplayFirstName(targetProfile.fullName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ reason, details, hideProfile });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-xl p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 text-red-700 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="font-serif-display text-xl font-semibold text-[#1E293B]"
              >
                Report &amp; Block Profile
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Regarding {displayName} · {targetProfile.city}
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

        <div className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-medium text-[#1E293B] mb-1.5">
              Reason for report
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            >
              {REPORT_REASONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="report-details" className="block text-sm font-medium text-[#1E293B]">
                Additional details (optional)
              </label>
              <span className="text-xs text-slate-500 tabular-nums">
                {details.length}/{FIELD_LIMITS.reportDetailsMax}
              </span>
            </div>
            <textarea
              id="report-details"
              rows={3}
              maxLength={FIELD_LIMITS.reportDetailsMax}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share anything that helps our mediator review this concern..."
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            />
          </div>

          <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={hideProfile}
              onChange={(e) => setHideProfile(e.target.checked)}
              className="w-4 h-4 rounded border-stone-300 text-[#0F766E] focus:ring-[#0F766E]"
            />
            <span className="text-sm text-slate-700">
              Block and hide this profile from my match feed
            </span>
          </label>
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
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {submitting ? 'Submitting...' : 'Submit Report & Block'}
          </button>
        </div>
      </form>
    </div>
  );
}
