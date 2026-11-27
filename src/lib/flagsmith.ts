import flagsmith from '@flagsmith/flagsmith';

/**
 * Experiment variation definition: every variation MUST have an explicit key.
 */
export interface VariationConfig {
  key: string;
  message: string;
  description: string;
}

/**
 * Hardcoded variations mapped by their key.
 * Every variation in Flagsmith should match one of these variation keys.
 */
export const VARIATIONS: Record<string, VariationConfig> = {
  control: {
    key: 'control',
    message:
      'Account security posture evaluated. Reviewing and enforcing modern identity controls reduces unauthorized takeover risks.',
    description: 'Neutral baseline advisory',
  },
  risk_warning: {
    key: 'risk_warning',
    message:
      'High exposure vulnerability identified. Enable Two-Factor Authentication immediately to block unauthorized account takeovers.',
    description: 'Loss-aversion / urgency variant',
  },
  action_benefit: {
    key: 'action_benefit',
    message:
      'Activate Two-Factor Authentication now to neutralize up to 99.9% of automated credential and phishing attacks.',
    description: 'Benefit-driven protection variant',
  },
};

export const DEFAULT_VARIATION_KEY = 'control';
export const DEFAULT_NEUTRAL_MESSAGE = VARIATIONS[DEFAULT_VARIATION_KEY].message;
export const EXPERIMENT_FLAG_NAME =
  import.meta.env.VITE_FLAGSMITH_EXPERIMENT_KEY || 'alert_message';

let isInitialized = false;
let initPromise: Promise<void> | null = null;

/**
 * Initializes the Flagsmith client with `enableEvents: true`.
 * Uses `preventFetch: true` so no flags or experiments are read at app start.
 */
export async function initializeFlagsmith(): Promise<void> {
  if (isInitialized) return;
  if (initPromise) return initPromise;

  const environmentID = import.meta.env.VITE_FLAGSMITH_KEY;
  if (!environmentID) {
    console.warn('[Flagsmith] VITE_FLAGSMITH_KEY is not defined in .env.');
    return;
  }

  initPromise = flagsmith
    .init({
      environmentID,
      enableEvents: true,
      preventFetch: true, // Prevents fetching flags on app start
    })
    .then(() => {
      isInitialized = true;
    })
    .catch((err: unknown) => {
      console.error('[Flagsmith] Failed to initialize Flagsmith SDK:', err);
    });

  return initPromise;
}

/**
 * Identifies the user with their stored breachping_uid before the experiment flag is read.
 * Reads the experiment flag inside the Result screen.
 */
export async function identifyAndFetchExperimentFlag(
  userId: string,
  featureName: string = EXPERIMENT_FLAG_NAME
): Promise<{ message: string; variationKey: string }> {
  try {
    await initializeFlagsmith();

    // 1. Identify the user with the stored breachping_uid before reading the flag
    if (userId) {
      await flagsmith.identify(userId);
    }

    // 2. Read the experiment flag using getExperimentFlag (which emits $flag_exposure when enrolled)
    const experimentFlag = flagsmith.getExperimentFlag(featureName);

    if (!experimentFlag || !experimentFlag.enabled) {
      return {
        variationKey: DEFAULT_VARIATION_KEY,
        message: DEFAULT_NEUTRAL_MESSAGE,
      };
    }

    // Determine the variation key from flag.variant, flag.value, or fallback
    const variantKey =
      (typeof experimentFlag.variant === 'string' && experimentFlag.variant.trim()) ||
      (typeof experimentFlag.value === 'string' && experimentFlag.value.trim()) ||
      DEFAULT_VARIATION_KEY;

    if (variantKey in VARIATIONS) {
      return {
        variationKey: variantKey,
        message: VARIATIONS[variantKey].message,
      };
    }

    // If the experiment value itself is a custom string message
    if (typeof experimentFlag.value === 'string' && experimentFlag.value.trim() !== '') {
      return {
        variationKey: variantKey,
        message: experimentFlag.value,
      };
    }

    return {
      variationKey: DEFAULT_VARIATION_KEY,
      message: DEFAULT_NEUTRAL_MESSAGE,
    };
  } catch (err: unknown) {
    console.error('[Flagsmith] Error evaluating experiment flag:', err);
    return {
      variationKey: DEFAULT_VARIATION_KEY,
      message: DEFAULT_NEUTRAL_MESSAGE,
    };
  }
}

/**
 * Tracks the 'twofa_started' metric event when the user clicks 'Enable 2FA'.
 * Spelled exactly 'twofa_started'.
 */
export function trackTwoFaStarted(): void {
  try {
    flagsmith.trackEvent('twofa_started');
  } catch (err: unknown) {
    console.error('[Flagsmith] Failed to track twofa_started event:', err);
  }
}

/**
 * Flushes buffered Flagsmith events immediately.
 */
export async function flushEvents(): Promise<void> {
  try {
    await flagsmith.flushEvents();
  } catch (err: unknown) {
    console.error('[Flagsmith] Failed to flush events:', err);
  }
}

// Flush buffered events before the page unloads
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    flagsmith.flushEvents().catch(() => {});
  });
}

export { flagsmith };
