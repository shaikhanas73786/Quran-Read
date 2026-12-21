export interface PersonConfig {
  id: string;
  name: string;
  order: number;
  paaraCount: number;
  basePara: number[];
}

export interface ParaMeta {
  paara: number;
  rukuCount: number | null;
}

export interface ProgressDoc {
  cycle: number;
  paara: number;
  fraction: number; // 0..1
  doneRuku: number | null;
  updatedAt?: number | null; // epoch ms locally or converted from Firestore Timestamp
}

export interface CycleConfig {
  startDate: string; // YYYY-MM-DD in IST
}

export interface AppConfig {
  dedicationText: string;
}

export interface CycleInfo {
  startDate: string; // YYYY-MM-DD (IST)
  todayIST: string; // YYYY-MM-DD (IST)
  daysSinceStart: number;
  cycleNumber: number;
  dayInCycle: number; // 1..12
  daysLeft: number; // 12..1
}

export interface PaaraStatus {
  paara: number;
  rukuCount: number | null;
  doneRuku: number | null;
  fraction: number;
  isComplete: boolean;
  quickLabel: string | null;
}

export interface DerivedPerson {
  person: PersonConfig;
  paare: number[]; // assigned paare for the cycle, ordered (may wrap e.g. [30, 1, 2])
  firstPaara: number;
  paareStatuses: PaaraStatus[];
  fractionSum: number;
  percent: number; // 0..100
  remainingCount: number; // number of paare below 100%
  isComplete: boolean;
  hasWarning: boolean; // daysLeft <= RED_WARNING_DAYS && !isComplete
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'error' | 'info' | 'success';
  actionLabel?: string;
  onAction?: () => void;
}
