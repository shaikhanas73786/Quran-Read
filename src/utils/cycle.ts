import {
  CYCLE_LENGTH_DAYS,
  ROTATION_STEP,
  TIMEZONE,
  TOTAL_PAARE,
} from '../config/constants.ts';
import type { CycleInfo, PersonConfig } from '../types/index.ts';

/** True mathematical positive modulo: always returns [0, m - 1]. */
export function posMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Format a Date into YYYY-MM-DD in Asia/Kolkata (IST). */
export function getISTDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/** Parse YYYY-MM-DD to UTC midnight epoch ms for whole-day arithmetic (DST-safe). */
export function dateStringToEpochDay(dateStr: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

/** Whole-day difference (toDate - fromDate) between two YYYY-MM-DD strings. */
export function diffDaysIST(fromDate: string, toDate: string): number {
  return dateStringToEpochDay(toDate) - dateStringToEpochDay(fromDate);
}

/** Add whole days to a YYYY-MM-DD string. */
export function addDays(dateStr: string, days: number): string {
  const epochDay = dateStringToEpochDay(dateStr) + days;
  const d = new Date(epochDay * 86_400_000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Compute cycle metadata from startDate and today (IST). */
export function computeCycleInfo(startDate: string, now: Date = new Date()): CycleInfo {
  const todayIST = getISTDateString(now);
  const rawDiff = diffDaysIST(startDate, todayIST);
  const daysSinceStart = Math.max(0, rawDiff);
  const cycleNumber = Math.floor(daysSinceStart / CYCLE_LENGTH_DAYS) + 1;
  const dayInCycle = posMod(daysSinceStart, CYCLE_LENGTH_DAYS) + 1;
  const daysLeft = CYCLE_LENGTH_DAYS - dayInCycle + 1;

  return {
    startDate,
    todayIST,
    daysSinceStart,
    cycleNumber,
    dayInCycle,
    daysLeft,
  };
}

/**
 * Inverse mapping required by spec:
 * For cycle c, paara p belongs to the person who owns base paara q,
 * where q = ((p - 1 - 7 * (c - 1)) mod 30) + 1.
 */
export function getBasePaaraForCyclePaara(paara: number, cycle: number): number {
  return posMod(paara - 1 - ROTATION_STEP * (cycle - 1), TOTAL_PAARE) + 1;
}

/** Forward mapping: given base paara q, returns which paara it becomes in cycle c. */
export function getCyclePaaraForBasePaara(basePaara: number, cycle: number): number {
  return posMod(basePaara - 1 + ROTATION_STEP * (cycle - 1), TOTAL_PAARE) + 1;
}

/** Return the list of paare assigned to a person in a given cycle (preserving base order / wrap). */
export function getPersonPaareForCycle(person: PersonConfig, cycle: number): number[] {
  return person.basePara.map((baseP) => getCyclePaaraForBasePaara(baseP, cycle));
}

/** Return map of paara (1..30) -> owning PersonConfig for a given cycle. */
export function buildPaaraOwnerMap(people: readonly PersonConfig[], cycle: number): Map<number, PersonConfig> {
  const baseOwner = new Map<number, PersonConfig>();
  for (const person of people) {
    for (const bp of person.basePara) {
      baseOwner.set(bp, person);
    }
  }
  const map = new Map<number, PersonConfig>();
  for (let p = 1; p <= TOTAL_PAARE; p++) {
    const q = getBasePaaraForCyclePaara(p, cycle);
    const owner = baseOwner.get(q);
    if (owner) {
      map.set(p, owner);
    }
  }
  return map;
}

/** Compute fraction from rukuCount and doneRuku, clamping safely to [0, 1]. */
export function computeFractionFromRuku(doneRuku: number, rukuCount: number): number {
  if (rukuCount <= 0) return 0;
  const clamped = Math.max(0, Math.min(rukuCount, doneRuku));
  return clamped / rukuCount;
}

/** Quick button ruku target when rukuCount is known: round(N * f). */
export function computeQuickRuku(rukuCount: number, fraction: number): number {
  if (fraction <= 0) return 0;
  if (fraction >= 1) return rukuCount;
  return Math.max(0, Math.min(rukuCount, Math.round(rukuCount * fraction)));
}

/** Clamp fraction to [0, 1] and round tiny floating noise near 0/1. */
export function normalizeFraction(f: number): number {
  if (!Number.isFinite(f)) return 0;
  if (f <= 0) return 0;
  if (f >= 0.999999) return 1;
  return Math.round(f * 10000) / 10000;
}
