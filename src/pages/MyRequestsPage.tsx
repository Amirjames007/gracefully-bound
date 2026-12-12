import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  PhoneCall,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { listSentRequests } from '../services/requestService';
import {
  MEDIATOR_FEE_EN,
  MEDIATOR_FEE_UR,
  type AppRoute,
  type ConnectionRequest,
  type RequestStatus,
} from '../types/models';
import { formatRequestReference } from '../utils/validation';

interface MyRequestsPageProps {
  onNavigate: (route: AppRoute) => void;
}

function getStatusDisplay(status: RequestStatus): {
  label: string;
  detail: string;
  colorClasses: string;
  icon: typeof Clock;
} {
  switch (status) {
    case 'pending':
      return {
        label: 'Pending',
        detail: 'Awaiting review by our community mediator.',
        colorClasses: 'text-amber-800 bg-amber-50 border-amber-200',
        icon: Clock,
      };
    case 'contacted':
      return {
        label: 'In Progress',
        detail: 'Mediator is reaching out to both parties on WhatsApp.',
        colorClasses: 'text-[#0F766E] bg-teal-50 border-teal-200',
        icon: PhoneCall,
      };
    case 'fee_paid':
      return {
        label: 'In Progress',
        detail: 'Mediation step confirmed; coordination underway.',
        colorClasses: 'text-[#0F766E] bg-teal-50 border-teal-200',
        icon: PhoneCall,
      };
    case 'connected':
      return {
        label: 'Connected',
        detail: 'Both families have been introduced by the mediator.',
        colorClasses: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        icon: CheckCircle2,
      };
    case 'rejected':
      return {
        label: 'Rejected',
        detail: 'This introduction did not move forward.',
        colorClasses: 'text-rose-800 bg-rose-50 border-rose-200',
        icon: XCircle,
      };
  }
}

export function MyRequestsPage({ onNavigate }: MyRequestsPageProps) {
  const { authReady, user, signIn } = useAuth();
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError(null);
    try {
      const list = await listSentRequests(user.uid);
      setRequests(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your requests.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (authReady && user) {
      void loadRequests();
    }
  }, [authReady, user, loadRequests]);

  if (authReady && !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-8 text-center space-y-4">
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            My Connection Requests
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Sign in with Google to track the status of your marriage connection requests.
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
            My Connection Requests
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Follow the progress of every introduction coordinated by our mediator.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRequests()}
          disabled={loading}
          aria-label="Refresh requests"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border border-stone-300 bg-white text-slate-600 hover:text-[#0F766E] hover:border-[#0F766E] transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div role="alert" className="bg-white rounded-2xl border border-red-200 p-6 text-center space-y-3">
          <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
          <p className="text-sm text-red-800">{error}</p>
          <button
            type="button"
            onClick={() => void loadRequests()}
            className="min-h-[44px] px-5 py-2 rounded-full bg-[#0F766E] text-white text-sm font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-stone-200 p-6 animate-pulse space-y-3">
              <div className="h-5 w-44 bg-stone-200 rounded" />
              <div className="h-4 w-64 bg-stone-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && requests.length === 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mx-auto">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
              No Connection Requests Yet
            </h2>
            <p className="text-sm text-slate-600">
              Browse active Christian profiles and tap Connect on someone you would like our
              mediator to contact.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            Browse Profiles
          </button>
        </div>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="space-y-4">
          {requests.map((req) => {
            const statusInfo = getStatusDisplay(req.status);
            const StatusIcon = statusInfo.icon;
            const createdDate = req.createdAt?.toDate
              ? req.createdAt.toDate().toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Just now';

            return (
              <article
                key={req.requestId}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <h2 className="font-serif-display text-xl font-semibold text-[#1E293B] truncate">
                      {req.receiverName}
                    </h2>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {req.receiverCity} <span aria-hidden="true">·</span> Sent {createdDate}{' '}
                      <span aria-hidden="true">·</span> Ref {formatRequestReference(req.requestId)}
                    </p>
                    <p className="text-sm text-slate-600 pt-1">{statusInfo.detail}</p>
                  </div>

                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium shrink-0 self-start sm:self-center ${statusInfo.colorClasses}`}
                  >
                    <StatusIcon className="w-4 h-4 shrink-0" />
                    <span>{statusInfo.label}</span>
                  </div>
                </div>

                {req.status === 'fee_paid' ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 flex items-center gap-2 text-sm font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Fee paid</span>
                  </div>
                ) : req.status !== 'rejected' ? (
                  <div className="rounded-xl bg-[#FDFBF7] border border-[#C9A227]/35 p-3.5 space-y-2">
                    <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                      {MEDIATOR_FEE_EN}
                    </p>
                    <p
                      dir="rtl"
                      lang="ur"
                      className="text-sm text-[#1E293B] leading-loose border-t border-stone-200/80 pt-2 text-right"
                    >
                      {MEDIATOR_FEE_UR}
                    </p>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
