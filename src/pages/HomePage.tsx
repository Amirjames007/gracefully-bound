import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';
import {
  AdMobBannerWrapper,
  AdMobInterstitialWrapper,
} from '../components/AdMobPlaceholders';
import { ConnectModal } from '../components/ConnectModal';
import { ProfileCard } from '../components/ProfileCard';
import { ReportModal } from '../components/ReportModal';
import { SkeletonCard } from '../components/SkeletonCard';
import { useAuth } from '../hooks/useAuth';
import { listOppositeGenderActiveProfiles } from '../services/profileService';
import { submitReport } from '../services/reportService';
import { createConnectionRequest, listSentRequests } from '../services/requestService';
import {
  APP_NAME,
  MARITAL_STATUS_OPTIONS,
  PROJECT_NAME,
  type AppRoute,
  type MaritalStatus,
  type MatchFilters,
  type UserProfile,
} from '../types/models';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const BLOCKED_STORAGE_PREFIX = 'gb_blocked_';

function getStoredBlockedUids(uid: string): string[] {
  try {
    const raw = localStorage.getItem(`${BLOCKED_STORAGE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveBlockedUid(uid: string, blockedUid: string): string[] {
  const existing = getStoredBlockedUids(uid);
  const next = Array.from(new Set([...existing, blockedUid]));
  try {
    localStorage.setItem(`${BLOCKED_STORAGE_PREFIX}${uid}`, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { authReady, user, profile, profileLoading } = useAuth();

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [sentReceiverUids, setSentReceiverUids] = useState<Set<string>>(new Set());
  const [blockedUids, setBlockedUids] = useState<string[]>([]);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [filters, setFilters] = useState<MatchFilters>({
    citySearch: '',
    ageMin: 18,
    ageMax: 80,
    maritalStatus: 'All',
    caste: '',
  });

  // Modals & test interstitial state (never triggered on first load or login)
  const [connectTarget, setConnectTarget] = useState<UserProfile | null>(null);
  const [connectSubmitting, setConnectSubmitting] = useState(false);
  const [connectConfirmed, setConnectConfirmed] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [showTestInterstitial, setShowTestInterstitial] = useState(false);

  const [reportTarget, setReportTarget] = useState<UserProfile | null>(null);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.uid) {
      setBlockedUids(getStoredBlockedUids(user.uid));
    } else {
      setBlockedUids([]);
    }
  }, [user?.uid]);

  const fetchFeedData = useCallback(async () => {
    if (!authReady || !user || !profile) return;
    setFeedLoading(true);
    setFeedError(null);
    try {
      const [oppositeProfiles, sentRequests] = await Promise.all([
        listOppositeGenderActiveProfiles(profile.gender, user.uid, 80),
        listSentRequests(user.uid),
      ]);
      setProfiles(oppositeProfiles);
      setSentReceiverUids(new Set(sentRequests.map((r) => r.receiverUid)));
    } catch (err) {
      setFeedError(err instanceof Error ? err.message : 'Unable to load profiles right now.');
    } finally {
      setFeedLoading(false);
    }
  }, [authReady, user, profile]);

  useEffect(() => {
    if (authReady && user && profile) {
      void fetchFeedData();
    } else {
      setProfiles([]);
    }
  }, [authReady, user, profile, fetchFeedData]);

  const oppositeGender = profile?.gender === 'Male' ? 'Female' : 'Male';

  const filteredProfiles = useMemo(() => {
    if (!profile) return [];
    const cityTerm = filters.citySearch.trim().toLowerCase();
    const casteTerm = filters.caste.trim().toLowerCase();
    const blockedSet = new Set(blockedUids);

    return profiles.filter((p) => {
      if (user && p.uid === user.uid) return false;
      if (p.gender !== oppositeGender) return false;
      if (blockedSet.has(p.uid)) return false;
      if (p.age < filters.ageMin || p.age > filters.ageMax) return false;
      if (filters.maritalStatus !== 'All' && p.maritalStatus !== filters.maritalStatus) return false;
      if (cityTerm && !p.city.toLowerCase().includes(cityTerm)) return false;
      if (casteTerm && !p.caste.toLowerCase().includes(casteTerm)) return false;
      return true;
    });
  }, [profiles, filters, blockedUids, user, profile, oppositeGender]);

  const handleOpenConnect = (target: UserProfile) => {
    if (!profile) {
      setToastMessage('Please complete your own profile before sending a connection request.');
      onNavigate('profile');
      return;
    }
    if (profile.profileStatus !== 'active') {
      setToastMessage('Your profile is not currently active. Contact a mediator for assistance.');
      return;
    }
    setConnectError(null);
    setConnectConfirmed(false);
    setConnectTarget(target);
  };

  const handleConfirmConnect = async () => {
    if (!profile || !connectTarget) return;
    setConnectSubmitting(true);
    setConnectError(null);
    try {
      await createConnectionRequest({
        sender: profile,
        receiver: connectTarget,
      });
      setSentReceiverUids((prev) => new Set([...prev, connectTarget.uid]));
      setConnectConfirmed(true);
    } catch (err) {
      setConnectError(
        err instanceof Error ? err.message : 'Could not send connection request. Please try again.',
      );
    } finally {
      setConnectSubmitting(false);
    }
  };

  const handleCloseConnectModal = (navigateToRequests = false) => {
    const wasConfirmed = connectConfirmed;
    setConnectTarget(null);
    setConnectConfirmed(false);
    if (navigateToRequests) {
      onNavigate('requests');
      return;
    }
    if (wasConfirmed) {
      setShowTestInterstitial(true);
    }
  };

  const handleSubmitReport = async (payload: {
    reason: string;
    details: string;
    hideProfile: boolean;
  }) => {
    if (!user || !reportTarget) return;
    setReportSubmitting(true);
    setReportError(null);
    try {
      await submitReport({
        reporterUid: user.uid,
        reportedUid: reportTarget.uid,
        reason: payload.reason,
        details: payload.details,
      });
      if (payload.hideProfile) {
        setBlockedUids(saveBlockedUid(user.uid, reportTarget.uid));
      }
      setToastMessage(
        'Report submitted to our community mediator. Thank you for keeping our community safe.',
      );
      setReportTarget(null);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Could not submit report.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      citySearch: '',
      ageMin: 18,
      ageMax: 80,
      maritalStatus: 'All',
      caste: '',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">
            {APP_NAME} · {PROJECT_NAME}
          </p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B] mt-0.5">
            Marriage Proposals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {profile
              ? `Showing active ${oppositeGender === 'Female' ? 'Bride' : 'Groom'} profiles. Tap Connect to ask our mediator to introduce you on WhatsApp.`
              : 'Complete your profile to browse opposite-gender marriage proposals.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {profile && (
            <>
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-white text-sm font-medium text-[#1E293B] hover:border-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#0F766E]" />
                <span>{showFilters ? 'Hide Filters' : 'Filters'}</span>
              </button>
              <button
                type="button"
                onClick={() => void fetchFeedData()}
                disabled={feedLoading}
                aria-label="Refresh profiles"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-stone-300 bg-white text-slate-600 hover:text-[#0F766E] hover:border-[#0F766E] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${feedLoading ? 'animate-spin' : ''}`} />
              </button>
            </>
          )}
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3.5 flex items-center justify-between gap-4 text-sm text-emerald-900"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs font-medium underline cursor-pointer shrink-0 min-h-[36px] px-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {!profileLoading && user && !profile && (
        <div className="rounded-2xl bg-white border border-[#C9A227]/50 shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#C9A227]/15 text-[#8A6D1B] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-lg font-semibold text-[#1E293B]">
                Complete Your Marriage Profile First
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Create your profile with your gender and private WhatsApp number to view matching
                proposals.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Create My Profile
          </button>
        </div>
      )}

      {profile && profile.profileStatus === 'suspended' && (
        <div
          role="alert"
          className="rounded-2xl bg-red-50 border border-red-200 p-5 flex items-start gap-3 text-sm text-red-900"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Your profile is currently suspended</p>
            <p className="mt-0.5 text-red-800">
              You can review your details under My Profile, but your profile is hidden from
              discovery and cannot send new connection requests until a mediator restores it.
            </p>
          </div>
        </div>
      )}

      {profile && (
        <>
          {/* City Search & Filters (Opposite-gender only — no gender filter toggle) */}
          <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="city-search" className="sr-only">
                Search by city
              </label>
              <input
                id="city-search"
                type="search"
                value={filters.citySearch}
                onChange={(e) => setFilters((prev) => ({ ...prev, citySearch: e.target.value }))}
                placeholder="Search by city (e.g. Lahore, Karachi, Islamabad, Rawalpindi)..."
                className="w-full min-h-[44px] rounded-full border border-stone-300 bg-[#FDFBF7] pl-10 pr-4 text-sm text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-stone-100">
                <div>
                  <label
                    htmlFor="filter-age-min"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Min Age
                  </label>
                  <input
                    id="filter-age-min"
                    type="number"
                    min={18}
                    max={80}
                    value={filters.ageMin}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        ageMin: Math.max(18, Math.min(80, Number(e.target.value) || 18)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#1E293B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-age-max"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Max Age
                  </label>
                  <input
                    id="filter-age-max"
                    type="number"
                    min={18}
                    max={80}
                    value={filters.ageMax}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        ageMax: Math.max(18, Math.min(80, Number(e.target.value) || 80)),
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#1E293B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="filter-marital"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Marital Status
                  </label>
                  <select
                    id="filter-marital"
                    value={filters.maritalStatus}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        maritalStatus: e.target.value as MaritalStatus | 'All',
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                  >
                    <option value="All">All Statuses</option>
                    {MARITAL_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-caste"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Caste / Denomination
                  </label>
                  <input
                    id="filter-caste"
                    type="text"
                    value={filters.caste}
                    onChange={(e) => setFilters((prev) => ({ ...prev, caste: e.target.value }))}
                    placeholder="e.g. Catholic, Presbyterian, Masih"
                    className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-[40px] px-4 text-xs font-medium text-[#0F766E] hover:underline cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          {!feedLoading && !feedError && (
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {filteredProfiles.length} active {oppositeGender.toLowerCase()}{' '}
              {filteredProfiles.length === 1 ? 'profile' : 'profiles'}
            </p>
          )}

          {feedError && (
            <div
              role="alert"
              className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3"
            >
              <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
              <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
                Could not load profiles
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">{feedError}</p>
              <button
                type="button"
                onClick={() => void fetchFeedData()}
                className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {feedLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {!feedLoading && !feedError && filteredProfiles.length === 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-stone-100 text-slate-500 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
                  No matching profiles found
                </h2>
                <p className="text-sm text-slate-600">
                  Try clearing your city or caste filter, or broaden the age range to see more
                  active Christian profiles.
                </p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-6 py-2.5 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-sm font-medium hover:bg-[#0F766E]/5 transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          )}

          {!feedLoading && !feedError && filteredProfiles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProfiles.map((item, index) => (
                <Fragment key={item.uid}>
                  <ProfileCard
                    profile={item}
                    requestSent={sentReceiverUids.has(item.uid)}
                    isOwnProfile={false}
                    canConnect={profile.profileStatus === 'active'}
                    onConnect={handleOpenConnect}
                    onReport={(target) => {
                      setReportError(null);
                      setReportTarget(target);
                    }}
                  />
                  {/* Show an inline banner ad after every 5th card when more cards follow (avoids stacking on the bottom banner) */}
                  {(index + 1) % 5 === 0 && index + 1 < filteredProfiles.length && (
                    <div className="col-span-full">
                      <AdMobBannerWrapper placement="feed-inline" slotIndex={(index + 1) / 5} />
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          )}
        </>
      )}

      {/* One banner at the bottom of Home */}
      <div className="pt-2">
        <AdMobBannerWrapper placement="home-bottom" />
      </div>

      <ConnectModal
        targetProfile={connectTarget}
        submitting={connectSubmitting}
        sentConfirmed={connectConfirmed}
        error={connectError}
        onConfirm={() => void handleConfirmConnect()}
        onViewRequests={() => handleCloseConnectModal(true)}
        onClose={() => handleCloseConnectModal(false)}
      />

      <AdMobInterstitialWrapper
        open={showTestInterstitial}
        onClose={() => setShowTestInterstitial(false)}
      />

      <ReportModal
        targetProfile={reportTarget}
        submitting={reportSubmitting}
        error={reportError}
        onSubmit={(payload) => void handleSubmitReport(payload)}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
