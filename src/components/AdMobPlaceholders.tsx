import { X } from 'lucide-react';
import {
  ADMOB_TEST_BANNER_ID,
  ADMOB_TEST_INTERSTITIAL_ID,
  ADS_ENABLED,
} from '../types/models';

interface AdMobBannerWrapperProps {
  placement: 'feed-inline' | 'home-bottom';
  slotIndex?: number;
}

/**
 * Simple inline wrapper for Google AdMob banner slots.
 * Controlled by ADS_ENABLED, uses Google's official test banner unit ID only,
 * and stays strictly in normal document flow so it never covers content or buttons.
 */
export function AdMobBannerWrapper({ placement, slotIndex }: AdMobBannerWrapperProps) {
  if (!ADS_ENABLED) {
    return null;
  }

  return (
    <aside
      aria-label={
        placement === 'home-bottom'
          ? 'Test AdMob Banner at bottom of Home'
          : `Test AdMob Banner slot ${slotIndex ?? 1}`
      }
      data-ad-placement={placement}
      data-ad-unit-id={ADMOB_TEST_BANNER_ID}
      className="w-full rounded-2xl border border-dashed border-stone-300 bg-stone-50/90 px-4 py-3 text-center"
    >
      <p className="text-xs font-medium text-slate-600">
        {placement === 'home-bottom'
          ? 'Test AdMob Banner · Bottom of Home'
          : 'Test AdMob Banner · Match Feed'}
      </p>
      <p className="text-[11px] text-slate-500 font-mono mt-0.5 tabular-nums">
        {ADMOB_TEST_BANNER_ID}
      </p>
    </aside>
  );
}

interface AdMobInterstitialWrapperProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Safe web-preview wrapper for Google AdMob's official test interstitial unit.
 * Controlled by ADS_ENABLED; triggered only after a completed Connect action
 * (never on first load, login, profile form, or Mediator Panel).
 */
export function AdMobInterstitialWrapper({ open, onClose }: AdMobInterstitialWrapperProps) {
  if (!ADS_ENABLED || !open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-interstitial-title"
      data-ad-unit-id={ADMOB_TEST_INTERSTITIAL_ID}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-sm bg-white rounded-2xl border border-stone-200 shadow-xl p-6 text-center space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Test AdMob Interstitial</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close test interstitial"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl border border-dashed border-stone-300 bg-[#FDFBF7] py-10 px-4 space-y-1.5">
          <h2
            id="test-interstitial-title"
            className="font-serif-display text-lg font-semibold text-[#1E293B]"
          >
            Test Ad Placeholder
          </h2>
          <p className="text-xs text-slate-600">Safe no-op in web preview</p>
          <p className="text-[11px] text-slate-500 font-mono pt-1 tabular-nums">
            {ADMOB_TEST_INTERSTITIAL_ID}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-full bg-[#0F766E] text-white text-sm font-medium hover:bg-[#115E59] transition-colors cursor-pointer"
        >
          Close Test Ad
        </button>
      </div>
    </div>
  );
}
