/**
 * Format a list of paare neatly, preserving cycle wrap order.
 * Examples:
 *  [8, 9, 10, 11, 12] -> "8-12"
 *  [30, 1, 2] -> "30, 1, 2"
 *  [15] -> "15"
 *  [13, 14] -> "13-14"
 */
export function formatPaaraList(paare: readonly number[]): string {
  if (paare.length === 0) return '';
  if (paare.length === 1) return String(paare[0]);

  let isContiguousIncreasing = true;
  for (let i = 1; i < paare.length; i++) {
    if (paare[i] !== paare[i - 1] + 1) {
      isContiguousIncreasing = false;
      break;
    }
  }

  if (isContiguousIncreasing) {
    return `${paare[0]}-${paare[paare.length - 1]}`;
  }

  return paare.join(', ');
}

export function formatPaaraSummaryLabel(paare: readonly number[]): string {
  const prefix = paare.length === 1 ? 'Paara' : 'Paare';
  return `${prefix} ${formatPaaraList(paare)}`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0%';
  return `${Math.round(Math.max(0, Math.min(100, value)))}%`;
}

export function formatPaaraSum(sum: number): string {
  const rounded = Math.round(sum * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getQuickStatusLabel(fraction: number): string | null {
  if (fraction >= 0.999999) return 'Complete ✔';
  if (fraction <= 0.0001) return 'Shuru nahi';
  if (Math.abs(fraction - 0.25) < 0.02) return 'Paau (25%)';
  if (Math.abs(fraction - 0.5) < 0.02) return 'Aadha (50%)';
  if (Math.abs(fraction - 0.75) < 0.02) return 'Paun (75%)';
  return `${Math.round(fraction * 100)}%`;
}

export function formatShortDateIST(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return dateStr;
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
  }).format(d);
}
