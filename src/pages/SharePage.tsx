import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  RefreshCw,
  Share2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  buildShareUrl,
  getMyShareStats,
  shareAppLink,
} from '../services/shareService';
import type { ShareClick, ShareLink } from '../types/models';

export function SharePage() {
  const { authReady, user, signIn } = useAuth();

  const [shareLink, setShareLink] = useState<ShareLink | null>(null);
  const [clicks, setClicks] = useState<ShareClick[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [totalSignups, setTotalSignups] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadStats = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError(null);
    try {
      const stats = await getMyShareStats(user.uid);
      setShareLink(stats.shareLink);
      setClicks(stats.clicks);
      setTotalClicks(stats.totalClicks);
      setTotalSignups(stats.totalSignups);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your share statistics.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (authReady && user) {
      void loadStats();
    }
  }, [authReady, user, loadStats]);

  const shareUrl = useMemo(
    () => (shareLink ? buildShareUrl(shareLink.shareCode) : ''),
    [shareLink],
  );

  const signupClicks = useMemo(
    () => clicks.filter((c) => c.signedUpUid.length > 0),
    [clicks],
  );

  const handleShare = async () => {
    if (!shareUrl) return;
    try {
      const outcome = await shareAppLink(shareUrl);
      if (outcome === 'copied') {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setError('Could not share link. You can copy it directly below.');
      }
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Clipboard copy failed. Please select and copy the link manually.');
    }
  };

  if (authReady && !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-8 text-center space-y-4">
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Share With Christian Families
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Sign in with Google to get your personal invite link and track how many families join
            through your share.
          </p>
          <button
            type="button"
            onClick={signIn}
            className="min-h-[44px] px-7 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="flex items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Share With Our Community
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Invite trusted Christian individuals and families using your unique referral link.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadStats()}
          disabled={loading}
          aria-label="Refresh share statistics"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-stone-300 bg-white text-slate-600 hover:text-[#0F766E] hover:border-[#0F766E] transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-white rounded-2xl border border-red-200 p-5 flex items-center gap-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <section className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
              Your Personal Invite Link
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Share code:{' '}
              <strong className="text-[#0F766E] tabular-nums">
                {shareLink?.shareCode || 'Generating...'}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleShare()}
              disabled={!shareUrl}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>Share Invite Link</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!shareUrl}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-sm font-medium hover:bg-[#0F766E]/5 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="personal-share-url" className="sr-only">
            Your personal share URL
          </label>
          <input
            id="personal-share-url"
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full min-h-[44px] rounded-xl border border-stone-200 bg-[#FDFBF7] px-3.5 text-sm text-slate-700 select-all focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Link Clicks</p>
            <p className="font-serif-display text-3xl font-semibold text-[#1E293B] mt-1 tabular-nums">
              {loading ? '—' : totalClicks}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Accounts Created From Your Link</p>
            <p className="font-serif-display text-3xl font-semibold text-[#0F766E] mt-1 tabular-nums">
              {loading ? '—' : totalSignups}
            </p>
          </div>
          <div className="w-11 h-11 rounded-full bg-[#C9A227]/15 text-[#8A6D1B] flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
            Accounts Created From Your Share
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Live count recorded in Firestore whenever someone joins using your invite link.
          </p>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-12 bg-stone-100 rounded-xl" />
            <div className="h-12 bg-stone-100 rounded-xl" />
          </div>
        ) : signupClicks.length === 0 ? (
          <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 p-6 text-center space-y-2">
            <p className="text-sm font-medium text-[#1E293B]">No signups from your link yet</p>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Share your link with trusted Christian friends or church community groups. Each new
              profile created from your link appears here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {signupClicks.map((click, index) => {
              const joinedDate = click.clickedAt?.toDate
                ? click.clickedAt.toDate().toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Recent';
              return (
                <li
                  key={click.clickId}
                  className="py-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#1E293B] tabular-nums">
                      Referred Account #{signupClicks.length - index}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Ref ID: {click.signedUpUid.slice(0, 8)}… · Joined {joinedDate}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-emerald-700">Profile Created</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
