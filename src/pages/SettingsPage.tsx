import { useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  FileText,
  Shield,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { deleteOwnAccount } from '../services/authService';
import { DELETE_ACCOUNT_URL, type AppRoute } from '../types/models';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { user, isMediator, signIn, signOut } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletedNotice, setDeletedNotice] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmText.trim().toUpperCase() !== 'DELETE') return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteOwnAccount();
      setConfirmOpen(false);
      setDeletedNotice(true);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Could not delete your account. Please try again.',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="pb-4 border-b border-stone-200/80">
        <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
          Settings &amp; Policies
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Review our privacy commitments, community terms, and manage your account.
        </p>
      </div>

      {deletedNotice && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-sm text-emerald-900"
        >
          Your marriage profile, private WhatsApp contact, connection requests, share link, and
          authentication account have been permanently deleted.
        </div>
      )}

      {isMediator && (
        <section className="bg-white rounded-2xl border border-[#0F766E]/30 shadow-xs p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">Mediator Panel</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review requests, WhatsApp contacts, profiles, and share reports
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('mediator')}
            className="min-h-[44px] px-5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Open Panel
          </button>
        </section>
      )}

      {/* Legal & Safety Documents */}
      <section className="bg-white rounded-2xl border border-stone-200 shadow-xs divide-y divide-stone-100">
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="w-full min-h-[64px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FDFBF7] transition-colors rounded-t-2xl cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">Privacy Policy</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                How your profile details and private WhatsApp number are protected
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('terms')}
          className="w-full min-h-[64px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FDFBF7] transition-colors rounded-b-2xl cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#C9A227]/15 text-[#8A6D1B] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#1E293B]">Terms of Service</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                18+ only · Christian marriage matchmaking guidelines &amp; community conduct
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Account Management & Deletion */}
      <section className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-serif-display text-xl font-semibold text-[#1E293B]">
            Account &amp; Data Deletion
          </h2>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            You are in full control of your personal records. Deleting your account permanently
            removes your marriage profile, private WhatsApp number, your sent connection requests,
            your share link, and your Firebase sign-in account.
          </p>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 px-4 py-3 text-sm text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                Signed in as <strong className="text-[#1E293B]">{user.email}</strong>
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="text-xs font-medium text-[#0F766E] hover:underline self-start sm:self-auto cursor-pointer min-h-[36px]"
              >
                Sign Out
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDeleteError(null);
                  setConfirmText('');
                  setConfirmOpen(true);
                }}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-red-700 text-white text-sm font-medium hover:bg-red-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Delete My Account</span>
              </button>

              <a
                href={DELETE_ACCOUNT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F766E] underline underline-offset-4"
              >
                <span>External Account Deletion Web Link</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              onClick={signIn}
              className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              Sign in with Google to Manage Account
            </button>
            <div>
              <a
                href={DELETE_ACCOUNT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F766E] underline underline-offset-4"
              >
                <span>Web Account Deletion Request ({DELETE_ACCOUNT_URL})</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>
        )}
      </section>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="delete-account-title"
                  className="font-serif-display text-xl font-semibold text-[#1E293B]"
                >
                  Permanently Delete Account
                </h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  This action cannot be undone. Your profile, private WhatsApp number, connection
                  requests, share link, and Firebase login will be deleted immediately.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-delete-input"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Type <strong>DELETE</strong> to confirm
              </label>
              <input
                id="confirm-delete-input"
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 px-3.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-600"
              />
            </div>

            {deleteError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
              >
                {deleteError}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={deleting}
                className="min-h-[44px] px-5 rounded-full border border-stone-300 bg-white text-sm font-medium text-[#1E293B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting || confirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={() => void handleDeleteAccount()}
                className="min-h-[44px] px-6 rounded-full bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Permanent Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
