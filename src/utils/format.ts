const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number, exact = false): string {
  if (!Number.isFinite(amount)) return '₹0';
  const safe = Math.abs(amount) < 0.005 ? 0 : amount;
  return exact ? inrExactFormatter.format(safe) : inrFormatter.format(safe);
}

export function formatNumber(value: number, maxDecimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  if (maxDecimals === 2) {
    return indianNumberFormatter.format(Math.abs(value) < 1e-9 ? 0 : value);
  }
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(Math.abs(value) < 1e-9 ? 0 : value);
}

export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export type GreetingPeriod = 'goodMorning' | 'goodAfternoon' | 'goodEvening';

export function getGreetingPeriod(date: Date = new Date()): GreetingPeriod {
  const hour = date.getHours();
  if (hour >= 4 && hour < 12) return 'goodMorning';
  if (hour >= 12 && hour < 17) return 'goodAfternoon';
  return 'goodEvening';
}

export function formatHoursMinutes(totalHours: number): string {
  if (!Number.isFinite(totalHours) || totalHours <= 0) return '0 mins';
  const wholeHours = Math.floor(totalHours);
  const mins = Math.round((totalHours - wholeHours) * 60);
  if (mins === 60) return `${wholeHours + 1} hrs 0 mins`;
  if (wholeHours === 0) return `${mins} mins`;
  if (mins === 0) return `${wholeHours} hrs`;
  return `${wholeHours} hrs ${mins} mins`;
}
