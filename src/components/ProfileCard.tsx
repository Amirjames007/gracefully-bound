import { Check, Flag } from 'lucide-react';
import type { UserProfile } from '../types/models';
import { getDisplayFirstName, getInitialColorClasses } from '../utils/validation';

interface ProfileCardProps {
  profile: UserProfile;
  requestSent: boolean;
  isOwnProfile: boolean;
  canConnect: boolean;
  onConnect: (profile: UserProfile) => void;
  onReport: (profile: UserProfile) => void;
}

export function ProfileCard({
  profile,
  requestSent,
  isOwnProfile,
  canConnect,
  onConnect,
  onReport,
}: ProfileCardProps) {
  const displayName = getDisplayFirstName(profile.fullName);
  const initial = (displayName.charAt(0) || 'C').toUpperCase();
  const circleColors = getInitialColorClasses(profile.fullName);

  return (
    <article className="bg-white rounded-2xl border border-[#0F766E]/15 shadow-[0_8px_28px_-8px_rgba(11,79,74,0.14)] hover:shadow-[0_14px_34px_-8px_rgba(11,79,74,0.22)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#0B4F4A] via-[#0F766E] to-[#C9A227] rounded-t-2xl"
      />
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Card Header: Initials Circle + Name + Core Metadata */}
          <div className="flex items-start gap-4">
            <div
              aria-hidden="true"
              className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 font-serif-display text-xl font-semibold ring-2 ring-[#C9A227]/80 ring-offset-2 ${circleColors}`}
            >
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-serif-display text-xl font-semibold text-[#1E293B] truncate">
                {displayName}
              </h3>
              <p className="text-sm text-slate-600 mt-0.5 tabular-nums">
                {profile.age} yrs <span aria-hidden="true">·</span> {profile.height}{' '}
                <span aria-hidden="true">·</span> {profile.gender}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {profile.city} <span aria-hidden="true">·</span> {profile.maritalStatus}{' '}
                <span aria-hidden="true">·</span> {profile.caste}
              </p>
            </div>
          </div>

          {/* Structured Details */}
          <dl className="grid grid-cols-1 gap-2 pt-3 border-t border-stone-100 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 shrink-0">Education</dt>
              <dd className="text-[#1E293B] font-medium text-right truncate">{profile.education}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-slate-500 shrink-0">Occupation</dt>
              <dd className="text-[#1E293B] font-medium text-right truncate">{profile.occupation}</dd>
            </div>
          </dl>

          {/* Bio */}
          <p className="text-sm text-slate-700 leading-relaxed pt-3 border-t border-stone-100 break-words">
            {profile.aboutMe}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-2">
          {isOwnProfile ? (
            <div className="flex-1 min-h-[44px] flex items-center justify-center rounded-full bg-stone-100 text-slate-600 text-sm font-medium px-4">
              Your Profile
            </div>
          ) : requestSent ? (
            <button
              type="button"
              disabled
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-5 py-2.5 cursor-default whitespace-nowrap"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>Request Sent</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onConnect(profile)}
              disabled={!canConnect}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#0B4F4A] via-[#0F766E] to-[#115E59] text-white text-sm font-medium px-5 py-2.5 shadow-sm shadow-[#0F766E]/25 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              Connect
            </button>
          )}

          {!isOwnProfile && (
            <button
              type="button"
              onClick={() => onReport(profile)}
              aria-label={`Report or block ${displayName}`}
              title="Report & Block"
              className="min-h-[44px] min-w-[44px] px-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-white text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50/50 transition-colors cursor-pointer text-xs font-medium shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <Flag className="w-4 h-4 shrink-0" />
              <span className="sr-only sm:not-sr-only">Report</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
