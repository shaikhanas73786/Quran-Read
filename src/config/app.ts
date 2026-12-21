import {
  APP_NAME,
  ANDROID_APP_ID,
  APK_RELEASE_NAME,
  TOTAL_PAARE,
  CYCLE_LENGTH_DAYS,
  ROTATION_STEP,
  RED_WARNING_DAYS,
  TIMEZONE,
  MIN_RUKU_COUNT,
  MAX_RUKU_COUNT,
  SAVE_DEBOUNCE_MS,
} from './constants';
import type { PersonConfig } from '../types';

export {
  APP_NAME,
  ANDROID_APP_ID,
  APK_RELEASE_NAME,
  TOTAL_PAARE,
  CYCLE_LENGTH_DAYS,
  ROTATION_STEP,
  RED_WARNING_DAYS,
  TIMEZONE,
  MIN_RUKU_COUNT,
  MAX_RUKU_COUNT,
  SAVE_DEBOUNCE_MS,
};

/** Optional env-based dedication fallback when Firestore config/app.dedicationText is empty */
export const DEFAULT_DEDICATION_TEXT =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_DEDICATION_TEXT?.trim() ?? '';

/**
 * Base assignment (Cycle 1).
 * Total paare = 5+2+2+5+1+2+3+2+3+5 = 30.
 */
export const BASE_PEOPLE: readonly PersonConfig[] = [
  { id: 'kashifa', name: 'Kashifa', order: 1, paaraCount: 5, basePara: [1, 2, 3, 4, 5] },
  { id: 'lubna', name: 'Lubna', order: 2, paaraCount: 2, basePara: [6, 7] },
  { id: 'anas', name: 'Anas', order: 3, paaraCount: 2, basePara: [8, 9] },
  { id: 'umar', name: 'Umar', order: 4, paaraCount: 5, basePara: [10, 11, 12, 13, 14] },
  { id: 'sara', name: 'Sara', order: 5, paaraCount: 1, basePara: [15] },
  { id: 'khadija', name: 'Khadija', order: 6, paaraCount: 2, basePara: [16, 17] },
  { id: 'aamena', name: 'Aamena', order: 7, paaraCount: 3, basePara: [18, 19, 20] },
  { id: 'sauda', name: 'Sauda', order: 8, paaraCount: 2, basePara: [21, 22] },
  { id: 'rahela', name: 'Rahela', order: 9, paaraCount: 3, basePara: [23, 24, 25] },
  { id: 'javeriya', name: 'Javeriya', order: 10, paaraCount: 5, basePara: [26, 27, 28, 29, 30] },
];

export const QUICK_FRACTIONS = [
  { key: 'none', label: 'Shuru nahi', fraction: 0 },
  { key: 'quarter', label: 'Paau', fraction: 0.25 },
  { key: 'half', label: 'Aadha', fraction: 0.5 },
  { key: 'threeQuarter', label: 'Paun', fraction: 0.75 },
  { key: 'complete', label: 'Complete ✔', fraction: 1 },
] as const;

export type QuickFractionKey = (typeof QUICK_FRACTIONS)[number]['key'];
