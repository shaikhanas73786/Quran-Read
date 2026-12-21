import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BASE_PEOPLE, RED_WARNING_DAYS, TOTAL_PAARE } from '../config/app';
import {
  saveParaRukuCount,
  saveProgressDoc,
  subscribeAllProgress,
  subscribeAppConfig,
  subscribeCycleConfig,
  subscribeParas,
  subscribePeople,
} from '../services/repository';
import type { CycleInfo, DerivedPerson, PaaraStatus, PersonConfig, ProgressDoc } from '../types';
import {
  computeCycleInfo,
  computeFractionFromRuku,
  getISTDateString,
  getPersonPaareForCycle,
  normalizeFraction,
} from '../utils/cycle';
import { getQuickStatusLabel } from '../utils/format';

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export function useAppData() {
  const [people, setPeople] = useState<readonly PersonConfig[]>(BASE_PEOPLE);
  const [startDate, setStartDate] = useState<string | null>(null);
  const [dedicationText, setDedicationText] = useState<string>('');
  const [rukuCounts, setRukuCounts] = useState<Record<number, number | null>>({});
  const [progressMap, setProgressMap] = useState<Record<string, ProgressDoc>>({});
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [loadError, setLoadError] = useState<string | null>(null);

  const [cycleLoaded, setCycleLoaded] = useState(false);
  const [parasLoaded, setParasLoaded] = useState(false);
  const [progressLoaded, setProgressLoaded] = useState(false);

  // Track latest snapshots for rollback
  const rukuCountsRef = useRef(rukuCounts);
  rukuCountsRef.current = rukuCounts;
  const progressMapRef = useRef(progressMap);
  progressMapRef.current = progressMap;

  // Refresh IST day check every minute so cycle rolls over cleanly at IST midnight
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const handleError = (err: Error) => {
      setLoadError(err.message || 'Data load karne mein dikkat aayi');
    };

    const unsubs = [
      subscribePeople((list) => setPeople(list)),
      subscribeCycleConfig((date) => {
        setStartDate(date);
        setCycleLoaded(true);
      }, handleError),
      subscribeAppConfig((text) => setDedicationText(text), () => {}),
      subscribeParas((counts) => {
        setRukuCounts(counts);
        setParasLoaded(true);
      }, handleError),
      subscribeAllProgress((map) => {
        setProgressMap(map);
        setProgressLoaded(true);
      }, handleError),
    ];

    return () => {
      for (const u of unsubs) u();
    };
  }, []);

  const cycleInfo: CycleInfo = useMemo(() => {
    const effectiveStart = startDate ?? getISTDateString(new Date(nowTick));
    return computeCycleInfo(effectiveStart, new Date(nowTick));
  }, [startDate, nowTick]);

  const deriveForCycle = useCallback(
    (cycleNumber: number, applyWarnings: boolean): DerivedPerson[] => {
      return people
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((person) => {
          const paare = getPersonPaareForCycle(person, cycleNumber);
          const paareStatuses: PaaraStatus[] = paare.map((paara) => {
            const doc = progressMap[`${cycleNumber}_${paara}`];
            const rukuCount = rukuCounts[paara] ?? null;
            const doneRuku = doc?.doneRuku ?? null;
            const rawFrac =
              rukuCount !== null && doneRuku !== null
                ? computeFractionFromRuku(doneRuku, rukuCount)
                : (doc?.fraction ?? 0);
            const fraction = normalizeFraction(rawFrac);
            const isComplete = fraction >= 0.999999;
            return {
              paara,
              rukuCount,
              doneRuku,
              fraction,
              isComplete,
              quickLabel: rukuCount === null ? getQuickStatusLabel(fraction) : null,
            };
          });

          const fractionSum = paareStatuses.reduce((acc, s) => acc + s.fraction, 0);
          const percent = person.paaraCount > 0 ? (fractionSum / person.paaraCount) * 100 : 0;
          const remainingCount = paareStatuses.filter((s) => !s.isComplete).length;
          const isComplete = remainingCount === 0;
          const hasWarning = applyWarnings && cycleInfo.daysLeft <= RED_WARNING_DAYS && !isComplete;

          return {
            person,
            paare,
            firstPaara: paare[0] ?? 1,
            paareStatuses,
            fractionSum,
            percent,
            remainingCount,
            isComplete,
            hasWarning,
          };
        });
    },
    [people, progressMap, rukuCounts, cycleInfo.daysLeft],
  );

  const derivedPeople = useMemo(
    () => deriveForCycle(cycleInfo.cycleNumber, true),
    [deriveForCycle, cycleInfo.cycleNumber],
  );

  const groupFractionSum = useMemo(
    () => derivedPeople.reduce((acc, p) => acc + p.fractionSum, 0),
    [derivedPeople],
  );
  const groupPercent = useMemo(
    () => (groupFractionSum / TOTAL_PAARE) * 100,
    [groupFractionSum],
  );

  const warningPeople = useMemo(
    () => derivedPeople.filter((p) => p.hasWarning),
    [derivedPeople],
  );

  const pastCycles = useMemo(() => {
    const cycles: number[] = [];
    for (let c = cycleInfo.cycleNumber - 1; c >= 1; c--) {
      cycles.push(c);
    }
    return cycles.map((c) => {
      const list = deriveForCycle(c, false);
      const total = list.reduce((acc, p) => acc + p.fractionSum, 0);
      return {
        cycle: c,
        people: list,
        groupFractionSum: total,
        groupPercent: (total / TOTAL_PAARE) * 100,
      };
    });
  }, [cycleInfo.cycleNumber, deriveForCycle]);

  const updateProgress = useCallback(
    async (
      paara: number,
      fraction: number,
      doneRuku: number | null,
      targetCycle?: number,
    ): Promise<SaveResult> => {
      const cycle = targetCycle ?? cycleInfo.cycleNumber;
      const docId = `${cycle}_${paara}`;
      const previous = progressMapRef.current[docId];
      const safeFraction = normalizeFraction(fraction);

      // Optimistic update
      setProgressMap((prev) => ({
        ...prev,
        [docId]: {
          cycle,
          paara,
          fraction: safeFraction,
          doneRuku,
          updatedAt: Date.now(),
        },
      }));

      try {
        await saveProgressDoc(cycle, paara, safeFraction, doneRuku);
        return { ok: true };
      } catch (err) {
        // Roll back on failure
        setProgressMap((prev) => {
          const next = { ...prev };
          if (previous) next[docId] = previous;
          else delete next[docId];
          return next;
        });
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Save nahi ho paya',
        };
      }
    },
    [cycleInfo.cycleNumber],
  );

  const updateRukuCount = useCallback(async (paara: number, newCount: number): Promise<SaveResult> => {
    const prevCount = rukuCountsRef.current[paara] ?? null;
    const prevProgress = progressMapRef.current;

    const affectedEntries = Object.values(prevProgress).filter((p) => p.paara === paara);

    // Optimistic update for paras/{n} and recalculated progress docs
    setRukuCounts((prev) => ({ ...prev, [paara]: newCount }));
    setProgressMap((prev) => {
      const next = { ...prev };
      for (const entry of affectedEntries) {
        if (entry.doneRuku !== null) {
          const clampedDone = Math.max(0, Math.min(newCount, entry.doneRuku));
          next[`${entry.cycle}_${entry.paara}`] = {
            ...entry,
            doneRuku: clampedDone,
            fraction: normalizeFraction(computeFractionFromRuku(clampedDone, newCount)),
            updatedAt: Date.now(),
          };
        }
      }
      return next;
    });

    try {
      await saveParaRukuCount(paara, newCount, affectedEntries);
      return { ok: true };
    } catch (err) {
      // Roll back
      setRukuCounts((prev) => ({ ...prev, [paara]: prevCount }));
      setProgressMap(prevProgress);
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Ruku count save nahi ho paya',
      };
    }
  }, []);

  const loading = !(cycleLoaded && parasLoaded && progressLoaded);

  return {
    loading,
    loadError,
    people,
    cycleInfo,
    dedicationText,
    rukuCounts,
    progressMap,
    derivedPeople,
    groupFractionSum,
    groupPercent,
    warningPeople,
    pastCycles,
    updateProgress,
    updateRukuCount,
  };
}
