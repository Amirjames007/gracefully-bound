import { useEffect, useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { saveProfileWithContact } from '../services/profileService';
import { getPendingReferral, markReferralSignedUp } from '../services/shareService';
import {
  CITY_OPTIONS,
  FIELD_LIMITS,
  HEIGHT_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  type AppRoute,
  type Gender,
  type MaritalStatus,
  type ProfileFormInput,
} from '../types/models';
import { validateProfileInput } from '../utils/validation';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { authReady, user, profile, whatsappNumber, profileLoading, signIn, refreshProfile } =
    useAuth();

  const [form, setForm] = useState<ProfileFormInput>({
    fullName: '',
    gender: 'Male',
    age: 25,
    height: "5'6\"",
    education: '',
    city: '',
    occupation: '',
    maritalStatus: 'Never Married',
    caste: '',
    whatsappNumber: '',
    aboutMe: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof ProfileFormInput, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName,
        gender: profile.gender,
        age: profile.age,
        height: profile.height,
        education: profile.education,
        city: profile.city,
        occupation: profile.occupation,
        maritalStatus: profile.maritalStatus,
        caste: profile.caste,
        whatsappNumber: whatsappNumber || '',
        aboutMe: profile.aboutMe,
      });
    } else if (user?.displayName && !form.fullName) {
      setForm((prev) => ({ ...prev, fullName: user.displayName || '' }));
    }
  }, [profile, whatsappNumber, user?.displayName]);

  if (authReady && !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs p-8 text-center space-y-4">
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
            Create Your Marriage Profile
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Please sign in with Google first to create or update your profile. Your email and
            WhatsApp number remain strictly private.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;

    setSavedSuccess(false);
    setSubmitError(null);

    const check = validateProfileInput(form);
    if (!check.valid) {
      setFieldErrors(check.errors);
      setSubmitError('Please review the highlighted fields before saving.');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const isNewAccount = !profile;
      const pendingRef = isNewAccount ? getPendingReferral() : null;
      const referredBy =
        pendingRef && pendingRef.sharerUid !== user.uid ? pendingRef.sharerUid : '';

      await saveProfileWithContact({
        uid: user.uid,
        email: user.email,
        input: form,
        existingProfile: profile,
        referredBy,
      });

      if (isNewAccount && pendingRef && pendingRef.sharerUid !== user.uid) {
        await markReferralSignedUp(pendingRef.clickId, user.uid);
      }

      await refreshProfile();
      setSavedSuccess(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save profile right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="pb-4 border-b border-stone-200/80">
        <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#1E293B]">
          {profile ? 'Edit My Marriage Profile' : 'Create Marriage Profile'}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Provide accurate details for serious matchmaking. Your WhatsApp number is hidden from
          other members and used solely by our community mediator.
        </p>
      </div>

      {profileLoading ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 space-y-4 animate-pulse">
          <div className="h-6 w-48 bg-stone-200 rounded" />
          <div className="h-11 w-full bg-stone-100 rounded-xl" />
          <div className="h-11 w-full bg-stone-100 rounded-xl" />
          <div className="h-24 w-full bg-stone-100 rounded-xl" />
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-8 space-y-6"
        >
          {savedSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 text-sm text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  Your marriage profile has been saved. Your feed now shows{' '}
                  {form.gender === 'Male' ? 'Female' : 'Male'} profiles.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#0F766E] text-white text-xs font-medium hover:bg-[#115E59] transition-colors cursor-pointer whitespace-nowrap"
              >
                Browse Match Feed
              </button>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
            >
              {submitError}
            </div>
          )}

          {/* 1. fullName */}
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-[#1E293B] mb-1.5">
              Full Name *
            </label>
            <input
              id="fullName"
              type="text"
              required
              maxLength={FIELD_LIMITS.fullNameMax}
              value={form.fullName}
              onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="e.g. Samuel Masih"
              className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            />
            {fieldErrors.fullName && (
              <p className="text-xs text-red-700 mt-1">{fieldErrors.fullName}</p>
            )}
          </div>

          {/* 2. gender & 3. age */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Gender *
              </label>
              <select
                id="gender"
                required
                value={form.gender}
                onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value as Gender }))}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">
                You can update your gender anytime; saving switches your feed to the opposite
                gender.
              </p>
              {fieldErrors.gender && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.gender}</p>
              )}
            </div>

            <div>
              <label htmlFor="age" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Age (18–80) *
              </label>
              <input
                id="age"
                type="number"
                required
                min={FIELD_LIMITS.ageMin}
                max={FIELD_LIMITS.ageMax}
                value={form.age}
                onChange={(e) =>
                  setForm((p) => ({ ...p, age: Number.parseInt(e.target.value, 10) || 18 }))
                }
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
              {fieldErrors.age && <p className="text-xs text-red-700 mt-1">{fieldErrors.age}</p>}
            </div>
          </div>

          {/* 4. height & 5. education */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="height" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Height *
              </label>
              <select
                id="height"
                required
                value={form.height}
                onChange={(e) => setForm((p) => ({ ...p, height: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              >
                {HEIGHT_OPTIONS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
              {fieldErrors.height && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.height}</p>
              )}
            </div>

            <div>
              <label htmlFor="education" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Education *
              </label>
              <input
                id="education"
                type="text"
                required
                maxLength={FIELD_LIMITS.educationMax}
                value={form.education}
                onChange={(e) => setForm((p) => ({ ...p, education: e.target.value }))}
                placeholder="e.g. BS Computer Science, FA, Matric"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
              {fieldErrors.education && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.education}</p>
              )}
            </div>
          </div>

          {/* 6. city & 7. occupation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                City *
              </label>
              <input
                id="city"
                type="text"
                list="city-suggestions"
                required
                maxLength={FIELD_LIMITS.cityMax}
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="e.g. Lahore, Karachi, Rawalpindi"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
              <datalist id="city-suggestions">
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {fieldErrors.city && <p className="text-xs text-red-700 mt-1">{fieldErrors.city}</p>}
            </div>

            <div>
              <label
                htmlFor="occupation"
                className="block text-sm font-medium text-[#1E293B] mb-1.5"
              >
                Occupation *
              </label>
              <input
                id="occupation"
                type="text"
                required
                maxLength={FIELD_LIMITS.occupationMax}
                value={form.occupation}
                onChange={(e) => setForm((p) => ({ ...p, occupation: e.target.value }))}
                placeholder="e.g. School Teacher, Nurse, Software Engineer"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
              {fieldErrors.occupation && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.occupation}</p>
              )}
            </div>
          </div>

          {/* 8. maritalStatus & 9. caste */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="maritalStatus"
                className="block text-sm font-medium text-[#1E293B] mb-1.5"
              >
                Marital Status *
              </label>
              <select
                id="maritalStatus"
                required
                value={form.maritalStatus}
                onChange={(e) =>
                  setForm((p) => ({ ...p, maritalStatus: e.target.value as MaritalStatus }))
                }
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              >
                {MARITAL_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {fieldErrors.maritalStatus && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.maritalStatus}</p>
              )}
            </div>

            <div>
              <label htmlFor="caste" className="block text-sm font-medium text-[#1E293B] mb-1.5">
                Caste / Christian Denomination *
              </label>
              <input
                id="caste"
                type="text"
                required
                maxLength={FIELD_LIMITS.casteMax}
                value={form.caste}
                onChange={(e) => setForm((p) => ({ ...p, caste: e.target.value }))}
                placeholder="e.g. Catholic, Presbyterian, Pentecostal, Masih"
                className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
              />
              {fieldErrors.caste && (
                <p className="text-xs text-red-700 mt-1">{fieldErrors.caste}</p>
              )}
            </div>
          </div>

          {/* 10. whatsappNumber */}
          <div className="rounded-xl bg-[#FDFBF7] border border-stone-200 p-4 space-y-2">
            <label
              htmlFor="whatsappNumber"
              className="flex items-center gap-2 text-sm font-medium text-[#1E293B]"
            >
              <Lock className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>WhatsApp Number (Private — only the mediator can see this) *</span>
            </label>
            <input
              id="whatsappNumber"
              type="tel"
              required
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              placeholder="e.g. 03001234567 or +923001234567"
              className="w-full min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-[#1E293B] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            />
            <p className="text-xs text-slate-500">
              Never displayed on your public card or shared with other users inside the app.
            </p>
            {fieldErrors.whatsappNumber && (
              <p className="text-xs text-red-700">{fieldErrors.whatsappNumber}</p>
            )}
          </div>

          {/* 11. aboutMe */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="aboutMe" className="block text-sm font-medium text-[#1E293B]">
                About Me &amp; Family Background *
              </label>
              <span
                className={`text-xs tabular-nums ${
                  form.aboutMe.length > FIELD_LIMITS.aboutMeMax
                    ? 'text-red-700 font-semibold'
                    : 'text-slate-500'
                }`}
              >
                {form.aboutMe.length}/{FIELD_LIMITS.aboutMeMax}
              </span>
            </div>
            <textarea
              id="aboutMe"
              rows={4}
              required
              maxLength={FIELD_LIMITS.aboutMeMax}
              value={form.aboutMe}
              onChange={(e) => setForm((p) => ({ ...p, aboutMe: e.target.value }))}
              placeholder="Briefly introduce your faith values, family background, and what you are seeking in a life partner (10 to 300 characters)."
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/30 focus:border-[#0F766E]"
            />
            {fieldErrors.aboutMe && (
              <p className="text-xs text-red-700 mt-1">{fieldErrors.aboutMe}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#0F766E]/30 bg-white text-[#0F766E] text-sm font-medium hover:bg-[#0F766E]/5 transition-colors cursor-pointer whitespace-nowrap"
            >
              Back to Feed
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-7 py-2.5 rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {saving ? 'Saving Profile...' : profile ? 'Update Profile' : 'Save & Publish Profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
