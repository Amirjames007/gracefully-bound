import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  getPrivateContact,
  mediatorListAllProfiles,
  mediatorUpdateProfileModeration,
} from '../services/profileService';
import { mediatorListReports, mediatorUpdateReportStatus } from '../services/reportService';
import { mediatorListAllRequests, mediatorUpdateRequest } from '../services/requestService';
import { mediatorListShareStats } from '../services/shareService';
import {
  FIELD_LIMITS,
  MARITAL_STATUS_OPTIONS,
  MEDIATOR_FEE_EN,
  MEDIATOR_FEE_UR,
  type AppRoute,
  type ConnectionRequest,
  type MaritalStatus,
  type ProfileStatus,
  type ReportStatus,
  type RequestStatus,
  type SafetyReport,
  type ShareClick,
  type ShareLink,
  type UserProfile,
} from '../types/models';
import { buildWhatsAppUrl, formatRequestReference } from '../utils/validation';

interface MediatorPageProps {
  onNavigate: (route: AppRoute) => void;
}

type MediatorTab = 'requests' | 'profiles' | 'shares' | 'reports';

const REQUEST_STATUS_OPTIONS: { value: RequestStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'fee_paid', label: 'Fee Paid' },
  { value: 'connected', label: 'Connected' },
  { value: 'rejected', label: 'Rejected' },
];

export function MediatorPage({ onNavigate }: MediatorPageProps) {
  const { authReady, user, isMediator } = useAuth();

  const [activeTab, setActiveTab] = useState<MediatorTab>('requests');
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [reports, setReports] = useState<SafetyReport[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [shareClicks, setShareClicks] = useState<ShareClick[]>([]);
  const [whatsappMap, setWhatsappMap] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [draftStatuses, setDraftStatuses] = useState<Record<string, RequestStatus>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingRequestId, setSavingRequestId] = useState<string | null>(null);

  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [editForm, setEditForm] = useState<{
    fullName: string;
    city: string;
    education: string;
    occupation: string;
    maritalStatus: MaritalStatus;
    caste: string;
    aboutMe: string;
    profileStatus: ProfileStatus;
  } | null>(null);
  const [savingProfileUid, setSavingProfileUid] = useState<string | null>(null);

  const loadMediatorData = useCallback(async () => {
    if (!user || !isMediator) return;
    setLoading(true);
    setError(null);
    try {
      const [allRequests, allProfiles, allReports, shareStats] = await Promise.all([
        mediatorListAllRequests(150),
        mediatorListAllProfiles(150),
        mediatorListReports(100),
        mediatorListShareStats(),
      ]);

      setRequests(allRequests);
      setProfiles(allProfiles);
      setReports(allReports);
      setShareLinks(shareStats.links);
      setShareClicks(shareStats.clicks);

      const statusInit: Record<string, RequestStatus> = {};
      const notesInit: Record<string, string> = {};
      const involvedUids = new Set<string>();
      for (const req of allRequests) {
        statusInit[req.requestId] = req.status;
        notesInit[req.requestId] = req.mediatorNotes || '';
        involvedUids.add(req.senderUid);
        involvedUids.add(req.receiverUid);
      }
      setDraftStatuses(statusInit);
      setDraftNotes(notesInit);

      const contactEntries = await Promise.all(
        Array.from(involvedUids).map(async (uid) => {
          try {
            const contact = await getPrivateContact(uid);
            return [uid, contact?.whatsappNumber ?? ''] as const;
          } catch {
            return [uid, ''] as const;
          }
        }),
      );
      setWhatsappMap(Object.fromEntries(contactEntries));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load mediator workspace.');
    } finally {
      setLoading(false);
    }
  }, [user, isMediator]);

  useEffect(() => {
    if (authReady && isMediator) {
      void loadMediatorData();
    }
  }, [authReady, isMediator, loadMediatorData]);

  const profileByUid = useMemo(() => {
    const map: Record<string, UserProfile> = {};
    for (const p of profiles) {
      map[p.uid] = p;
    }
    return map;
  }, [profiles]);

  const shareReportRows = useMemo(() => {
    const clicksBySharer: Record<string, { clicks: number; signups: number }> = {};
    for (const click of shareClicks) {
      if (!clicksBySharer[click.sharerUid]) {
        clicksBySharer[click.sharerUid] = { clicks: 0, signups: 0 };
      }
      clicksBySharer[click.sharerUid].clicks += 1;
      if (click.signedUpUid) {
        clicksBySharer[click.sharerUid].signups += 1;
      }
    }

    return shareLinks
      .map((link) => {
        const live = clicksBySharer[link.uid];
        const totalClicks = Math.max(link.totalClicks, live?.clicks ?? 0);
        const totalSignups = Math.max(link.totalSignups, live?.signups ?? 0);
        const sharerProfile = profileByUid[link.uid];
        return {
          uid: link.uid,
          shareCode: link.shareCode,
          sharerName: sharerProfile?.fullName || 'Member',
          sharerCity: sharerProfile?.city || '—',
          totalClicks,
          totalSignups,
        };
      })
      .sort((a, b) => b.totalSignups - a.totalSignups || b.totalClicks - a.totalClicks);
  }, [shareLinks, shareClicks, profileByUid]);

  const metrics = useMemo(() => {
    const activeProfiles = profiles.filter((p) => p.profileStatus === 'active').length;
    const pendingRequests = requests.filter((r) => r.status === 'pending').length;
    const completedMatches = requests.filter((r) => r.status === 'connected').length;
    const totalShareClicks = shareReportRows.reduce((sum, r) => sum + r.totalClicks, 0);
    const totalShareSignups = shareReportRows.reduce((sum, r) => sum + r.totalSignups, 0);
    return {
      activeProfiles,
      pendingRequests,
      completedMatches,
      totalShareClicks,
      totalShareSignups,
    };
  }, [profiles, requests, shareReportRows]);

  if (authReady && (!user || !isMediator)) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-serif-display text-2xl font-semibold text-[#1E293B]">
            Mediator Access Only
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            This panel is restricted to verified community mediators registered in the Firestore
            mediators collection.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const handleSaveRequest = async (req: ConnectionRequest) => {
    const nextStatus = draftStatuses[req.requestId] ?? req.status;
    const nextNotes = draftNotes[req.requestId] ?? req.mediatorNotes;
    setSavingRequestId(req.requestId);
    setFeedback(null);
    setError(null);
    try {
      await mediatorUpdateRequest(req.requestId, nextStatus, nextNotes);
      setRequests((prev) =>
        prev.map((item) =>
          item.requestId === req.requestId
            ? { ...item, status: nextStatus, mediatorNotes: nextNotes }
            : item,
        ),
      );
      setFeedback(`Updated request ${formatRequestReference(req.requestId)}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update request.');
    } finally {
      setSavingRequestId(null);
    }
  };

  const handleQuickProfileStatus = async (targetUid: string, nextStatus: ProfileStatus) => {
    setSavingProfileUid(targetUid);
    setFeedback(null);
    setError(null);
    try {
      await mediatorUpdateProfileModeration(targetUid, { profileStatus: nextStatus });
      setProfiles((prev) =>
        prev.map((p) => (p.uid === targetUid ? { ...p, profileStatus: nextStatus } : p)),
      );
      setFeedback(`Profile status updated to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update profile status.');
    } finally {
      setSavingProfileUid(null);
    }
  };

  const handleOpenEditProfile = (p: UserProfile) => {
    setEditingProfile(p);
    setEditForm({
      fullName: p.fullName,
      city: p.city,
      education: p.education,
      occupation: p.occupation,
      maritalStatus: p.maritalStatus,
      caste: p.caste,
      aboutMe: p.aboutMe,
      profileStatus: p.profileStatus,
    });
  };

  const handleSaveProfileEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile || !editForm) return;
    setSavingProfileUid(editingProfile.uid);
    setError(null);
    try {
      await mediatorUpdateProfileModeration(editingProfile.uid, {
        fullName: editForm.fullName.trim(),
        city: editForm.city.trim(),
        education: editForm.education.trim(),
        occupation: editForm.occupation.trim(),
        maritalStatus: editForm.maritalStatus,
        caste: editForm.caste.trim(),
        aboutMe: editForm.aboutMe.trim(),
        profileStatus: editForm.profileStatus,
      });
      setProfiles((prev) =>
        prev.map((p) => (p.uid === editingProfile.uid ? { ...p, ...editForm } : p)),
      );
      setFeedback(`Saved moderation edits for ${editForm.fullName}.`);
      setEditingProfile(null);
      setEditForm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile edits.');
    } finally {
      setSavingProfileUid(null);
    }
  };

  const handleReportStatusChange = async (reportId: string, nextStatus: ReportStatus) => {
    setError(null);
    try {
      await mediatorUpdateReportStatus(reportId, nextStatus);
      setReports((prev) =>
        prev.map((r) => (r.reportId === reportId ? { ...r, status: nextStatus } : r)),
      );
      setFeedback(`Report marked as ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update report status.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">Role: Mediator</p>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Mediator Panel
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Coordinate introductions on WhatsApp, verify profiles, track shares, and review
            safety reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMediatorData()}
          disabled={loading}
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-stone-300 bg-white text-sm font-medium text-[#1E293B] hover:border-[#0F766E] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 text-[#0F766E] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Total Active Profiles</p>
          <p className="font-serif-display text-3xl font-semibold text-[#1E293B] mt-1 tabular-nums">
            {metrics.activeProfiles}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Pending Requests</p>
          <p className="font-serif-display text-3xl font-semibold text-amber-700 mt-1 tabular-nums">
            {metrics.pendingRequests}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Completed Matches</p>
          <p className="font-serif-display text-3xl font-semibold text-[#0F766E] mt-1 tabular-nums">
            {metrics.completedMatches}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <p className="text-xs text-slate-500 font-medium">Total Share Clicks</p>
          <p className="font-serif-display text-3xl font-semibold text-[#1E293B] mt-1 tabular-nums">
            {metrics.totalShareClicks}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-5 col-span-2 md:col-span-1">
          <p className="text-xs text-slate-500 font-medium">Signups From Shares</p>
          <p className="font-serif-display text-3xl font-semibold text-[#8A6D1B] mt-1 tabular-nums">
            {metrics.totalShareSignups}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Mediator sections"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-2xl"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'requests'}
          onClick={() => setActiveTab('requests')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'requests'
              ? 'bg-white text-[#0F766E] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          Requests Queue ({requests.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profiles'}
          onClick={() => setActiveTab('profiles')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'profiles'
              ? 'bg-white text-[#0F766E] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          User Moderation ({profiles.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'shares'}
          onClick={() => setActiveTab('shares')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'shares'
              ? 'bg-white text-[#0F766E] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          Share Report ({shareReportRows.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reports'}
          onClick={() => setActiveTab('reports')}
          className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'reports'
              ? 'bg-white text-[#0F766E] shadow-xs'
              : 'text-slate-600 hover:text-[#1E293B]'
          }`}
        >
          Reports ({reports.length})
        </button>
      </div>

      {/* Tab 1: Requests Queue */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {!loading && requests.length === 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#0F766E] mx-auto" />
              <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
                No connection requests yet
              </h2>
              <p className="text-sm text-slate-600">
                When members tap Connect on a profile, requests will appear here with private
                WhatsApp links for mediation.
              </p>
            </div>
          )}

          {requests.map((req) => {
            const refId = formatRequestReference(req.requestId);
            const senderWa = whatsappMap[req.senderUid] || '';
            const receiverWa = whatsappMap[req.receiverUid] || '';
            const senderMsg = `Peace & Greetings ${req.senderName}, this is the Christian Marriage (Gracefully Bound) Mediator regarding your connection request (Ref: ${refId}) to ${req.receiverName} (${req.receiverCity}).`;
            const receiverMsg = `Peace & Greetings ${req.receiverName}, this is the Christian Marriage (Gracefully Bound) Mediator. ${req.senderName} (${req.senderCity}) has sent a marriage connection request (Ref: ${refId}). Would you like to know more?`;

            return (
              <article
                key={req.requestId}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div className="text-xs text-slate-500 tabular-nums">
                    Ref <strong className="text-[#1E293B]">{refId}</strong>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    {req.createdAt?.toDate
                      ? req.createdAt.toDate().toLocaleString('en-GB')
                      : 'Just now'}
                  </div>
                  <span className="text-xs font-semibold capitalize text-[#0F766E]">
                    Current status: {req.status.replace('_', ' ')}
                  </span>
                </div>

                {req.status === 'fee_paid' ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 flex items-center gap-2 text-sm font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Fee paid</span>
                  </div>
                ) : (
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
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 p-4 space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">Sender</p>
                      <h3 className="font-serif-display text-lg font-semibold text-[#1E293B]">
                        {req.senderName}
                      </h3>
                      <p className="text-sm text-slate-600">{req.senderCity}</p>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Private WhatsApp: {senderWa || 'Not available'}
                      </p>
                    </div>
                    {senderWa ? (
                      <a
                        href={buildWhatsAppUrl(senderWa, senderMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0F766E] text-white text-sm font-medium px-4 py-2 hover:bg-[#115E59] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Message Sender on WhatsApp</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <div className="min-h-[44px] flex items-center justify-center rounded-full bg-stone-100 text-xs text-slate-500 px-4">
                        Sender WhatsApp missing
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 p-4 space-y-3">
                    <div>
                      <p className="text-xs text-slate-500">Receiver</p>
                      <h3 className="font-serif-display text-lg font-semibold text-[#1E293B]">
                        {req.receiverName}
                      </h3>
                      <p className="text-sm text-slate-600">{req.receiverCity}</p>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Private WhatsApp: {receiverWa || 'Not available'}
                      </p>
                    </div>
                    {receiverWa ? (
                      <a
                        href={buildWhatsAppUrl(receiverWa, receiverMsg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#0F766E] bg-white text-[#0F766E] text-sm font-medium px-4 py-2 hover:bg-[#0F766E]/5 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Message Receiver on WhatsApp</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <div className="min-h-[44px] flex items-center justify-center rounded-full bg-stone-100 text-xs text-slate-500 px-4">
                        Receiver WhatsApp missing
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2">
                  <div className="md:col-span-3">
                    <label
                      htmlFor={`status-${req.requestId}`}
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Mediation Status
                    </label>
                    <select
                      id={`status-${req.requestId}`}
                      value={draftStatuses[req.requestId] ?? req.status}
                      onChange={(e) =>
                        setDraftStatuses((prev) => ({
                          ...prev,
                          [req.requestId]: e.target.value as RequestStatus,
                        }))
                      }
                      className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                    >
                      {REQUEST_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-7">
                    <label
                      htmlFor={`notes-${req.requestId}`}
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Private Mediator Notes (Mediator only)
                    </label>
                    <input
                      id={`notes-${req.requestId}`}
                      type="text"
                      maxLength={FIELD_LIMITS.mediatorNotesMax}
                      value={draftNotes[req.requestId] ?? ''}
                      onChange={(e) =>
                        setDraftNotes((prev) => ({ ...prev, [req.requestId]: e.target.value }))
                      }
                      placeholder="Call outcome, fee verification notes, follow-up date..."
                      className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveRequest(req)}
                      disabled={savingRequestId === req.requestId}
                      className="w-full min-h-[44px] px-4 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {savingRequestId === req.requestId ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab 2: User Moderation */}
      {activeTab === 'profiles' && (
        <div className="space-y-4">
          {!loading && profiles.length === 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
              <Users className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600">No user profiles registered yet.</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profiles.map((p) => (
              <article
                key={p.uid}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-serif-display text-lg font-semibold text-[#1E293B] truncate">
                      {p.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {p.gender} · {p.age} yrs · {p.city} · {p.maritalStatus}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{p.email}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold capitalize shrink-0 ${
                      p.profileStatus === 'active'
                        ? 'text-emerald-700'
                        : p.profileStatus === 'suspended'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {p.profileStatus.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-sm text-slate-700 line-clamp-3">{p.aboutMe}</p>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100">
                  {p.profileStatus !== 'active' && (
                    <button
                      type="button"
                      disabled={savingProfileUid === p.uid}
                      onClick={() => void handleQuickProfileStatus(p.uid, 'active')}
                      className="min-h-[40px] px-4 rounded-full bg-[#0F766E] text-white text-xs font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {p.profileStatus !== 'suspended' && (
                    <button
                      type="button"
                      disabled={savingProfileUid === p.uid}
                      onClick={() => void handleQuickProfileStatus(p.uid, 'suspended')}
                      className="min-h-[40px] px-4 rounded-full border border-red-200 bg-red-50 text-red-700 text-xs font-medium hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      Suspend
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenEditProfile(p)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-full border border-stone-300 bg-white text-[#1E293B] text-xs font-medium hover:border-[#0F766E] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Details</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Share Report */}
      {activeTab === 'shares' && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-stone-100">
            <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
              Community Share Report
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Clicks and verified profile signups generated by each member&apos;s share link.
            </p>
          </div>

          {!loading && shareReportRows.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Share2 className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600">No share links created by members yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FDFBF7] border-b border-stone-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-5 font-medium">Sharer</th>
                    <th className="py-3 px-4 font-medium">Share Code</th>
                    <th className="py-3 px-4 font-medium text-right">Clicks</th>
                    <th className="py-3 px-5 font-medium text-right">Signups</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {shareReportRows.map((row) => (
                    <tr key={row.uid}>
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#1E293B]">{row.sharerName}</p>
                        <p className="text-xs text-slate-500">{row.sharerCity}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                        {row.shareCode}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium tabular-nums">
                        {row.totalClicks}
                      </td>
                      <td className="py-3.5 px-5 text-right font-semibold text-[#0F766E] tabular-nums">
                        {row.totalSignups}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Safety Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {!loading && reports.length === 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#0F766E] mx-auto" />
              <p className="text-sm text-slate-600">No safety reports submitted.</p>
            </div>
          )}

          {reports.map((rep) => {
            const reportedProfile = profileByUid[rep.reportedUid];
            return (
              <article
                key={rep.reportId}
                className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#1E293B]">
                    {rep.reason}{' '}
                    <span className="font-normal text-slate-500">
                      against{' '}
                      {reportedProfile
                        ? `${reportedProfile.fullName} (${reportedProfile.city})`
                        : rep.reportedUid}
                    </span>
                  </p>
                  {rep.details && <p className="text-sm text-slate-600">{rep.details}</p>}
                  <p className="text-xs text-slate-500 tabular-nums">
                    Reporter: {rep.reporterUid} ·{' '}
                    {rep.createdAt?.toDate ? rep.createdAt.toDate().toLocaleString('en-GB') : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label="Report status"
                    value={rep.status}
                    onChange={(e) =>
                      void handleReportStatusChange(rep.reportId, e.target.value as ReportStatus)
                    }
                    className="min-h-[40px] rounded-xl border border-stone-300 bg-white px-3 text-xs font-medium text-[#1E293B]"
                  >
                    <option value="open">Open</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="actioned">Actioned</option>
                  </select>
                  {reportedProfile && reportedProfile.profileStatus !== 'suspended' && (
                    <button
                      type="button"
                      onClick={() => void handleQuickProfileStatus(reportedProfile.uid, 'suspended')}
                      className="min-h-[40px] px-4 rounded-full bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer whitespace-nowrap"
                    >
                      Suspend Profile
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Profile Moderation Modal */}
      {editingProfile && editForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="moderate-profile-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
        >
          <form
            onSubmit={(e) => void handleSaveProfileEdit(e)}
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="moderate-profile-title"
                className="font-serif-display text-xl font-semibold text-[#1E293B]"
              >
                Moderate Profile
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingProfile(null);
                  setEditForm(null);
                }}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((p) => (p ? { ...p, fullName: e.target.value } : p))}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Profile Status
                </label>
                <select
                  value={editForm.profileStatus}
                  onChange={(e) =>
                    setEditForm((p) =>
                      p ? { ...p, profileStatus: e.target.value as ProfileStatus } : p,
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm bg-white"
                >
                  <option value="active">Active</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
                <input
                  type="text"
                  required
                  value={editForm.city}
                  onChange={(e) => setEditForm((p) => (p ? { ...p, city: e.target.value } : p))}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Marital Status
                </label>
                <select
                  value={editForm.maritalStatus}
                  onChange={(e) =>
                    setEditForm((p) =>
                      p ? { ...p, maritalStatus: e.target.value as MaritalStatus } : p,
                    )
                  }
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm bg-white"
                >
                  {MARITAL_STATUS_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Education</label>
                <input
                  type="text"
                  required
                  value={editForm.education}
                  onChange={(e) =>
                    setEditForm((p) => (p ? { ...p, education: e.target.value } : p))
                  }
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Occupation</label>
                <input
                  type="text"
                  required
                  value={editForm.occupation}
                  onChange={(e) =>
                    setEditForm((p) => (p ? { ...p, occupation: e.target.value } : p))
                  }
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Caste / Denomination
                </label>
                <input
                  type="text"
                  required
                  value={editForm.caste}
                  onChange={(e) => setEditForm((p) => (p ? { ...p, caste: e.target.value } : p))}
                  className="w-full min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">About Me</label>
                <textarea
                  rows={3}
                  required
                  maxLength={FIELD_LIMITS.aboutMeMax}
                  value={editForm.aboutMe}
                  onChange={(e) => setEditForm((p) => (p ? { ...p, aboutMe: e.target.value } : p))}
                  className="w-full rounded-xl border border-stone-300 p-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingProfile(null);
                  setEditForm(null);
                }}
                className="min-h-[44px] px-5 rounded-full border border-stone-300 text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfileUid === editingProfile.uid}
                className="min-h-[44px] px-6 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] cursor-pointer"
              >
                {savingProfileUid === editingProfile.uid ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
