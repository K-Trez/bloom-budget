import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Account, Category, Contribution, Goal, Recurring, Settings, State, Transaction, Transfer } from './types';

/* ── ids & dates ─────────────────────────────────────────────────── */

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const pad = (n: number): string => String(n).padStart(2, '0');

const parse = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const iso = (dt: Date): string =>
  `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;

export const todayStr = (): string => iso(new Date());

export const addDays = (s: string, n: number): string => {
  const dt = parse(s);
  dt.setUTCDate(dt.getUTCDate() + n);
  return iso(dt);
};

export const daysInMonth = (y: number, m: number): number => new Date(Date.UTC(y, m, 0)).getUTCDate();

export const shiftKey = (key: string, delta: number): string => {
  const [y, m] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`;
};

/** Period key = YYYY-MM after shifting the date back by (monthStartDay - 1). */
export const periodKey = (date: string, monthStartDay: number): string => {
  const dt = parse(date);
  dt.setUTCDate(dt.getUTCDate() - (monthStartDay - 1));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}`;
};

export const currentPeriodKey = (s: Settings): string => periodKey(todayStr(), s.monthStartDay);

export const monthName = (key: string, locale: string): string => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
};

export const monthShort = (key: string, locale: string): string => {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(locale, { month: 'short', timeZone: 'UTC' });
};

export const dayLabel = (date: string, locale: string): string =>
  parse(date).toLocaleDateString(locale, { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });

/* ── money ───────────────────────────────────────────────────────── */

export const fmtMoney = (n: number, s: Settings): string => {
  try {
    return new Intl.NumberFormat(s.locale, {
      style: 'currency',
      currency: s.currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${s.currency} ${n.toFixed(2)}`;
  }
};

export const fmtMoneyShort = (n: number, s: Settings): string => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  const cur = (() => {
    try {
      return new Intl.NumberFormat(s.locale, { style: 'currency', currency: s.currency, currencyDisplay: 'narrowSymbol' }).format(0).replace(/[\d.,\s]/g, '');
    } catch {
      return '$';
    }
  })();
  if (abs >= 1_000_000) return `${sign}${cur}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${sign}${cur}${(abs / 1000).toFixed(1)}k`;
  return `${sign}${cur}${Math.round(abs)}`;
};

export const fmtCompact = (n: number, s: Settings): string => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return `${sign}${s.currency} ${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${sign}${s.currency} ${(abs / 1000).toFixed(1)}k`;
  return `${sign}${Math.round(abs)}`;
};

/* ── default scaffold (no demo data) ──────────────────────────────── */

const mkCats = (): Category[] => [
  { id: 'c-home', name: 'Home', icon: '🏠', color: '#5e5ce6', kind: 'expense', budget: 0 },
  { id: 'c-groc', name: 'Groceries', icon: '🛒', color: '#34c759', kind: 'expense', budget: 0 },
  { id: 'c-dine', name: 'Dining', icon: '🍔', color: '#ff9f0a', kind: 'expense', budget: 0 },
  { id: 'c-trans', name: 'Transport', icon: '🚕', color: '#007aff', kind: 'expense', budget: 0 },
  { id: 'c-shop', name: 'Shopping', icon: '🛍️', color: '#ff2d55', kind: 'expense', budget: 0 },
  { id: 'c-fun', name: 'Fun', icon: '🎬', color: '#af52de', kind: 'expense', budget: 0 },
  { id: 'c-health', name: 'Health', icon: '🏥', color: '#ff3b30', kind: 'expense', budget: 0 },
  { id: 'c-util', name: 'Utilities', icon: '💡', color: '#30b0c7', kind: 'expense', budget: 0 },
  { id: 'c-sal', name: 'Salary', icon: '💰', color: '#34c759', kind: 'income', budget: 0 },
  { id: 'c-free', name: 'Freelance', icon: '💼', color: '#007aff', kind: 'income', budget: 0 },
  { id: 'c-gift', name: 'Gifts', icon: '🎁', color: '#af52de', kind: 'income', budget: 0 },
];

const REGION_CURRENCY: Record<string, string> = {
  US: 'USD', CA: 'CAD', MX: 'MXN', BR: 'BRL', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN',
  UY: 'UYU', PY: 'PYG', BO: 'BOB', VE: 'VES', EC: 'USD', GT: 'GTQ', HN: 'HNL', NI: 'NIO',
  CR: 'CRC', PA: 'PAB', DO: 'DOP', CU: 'CUP', HT: 'HTG', JM: 'JMD', TT: 'TTD', BB: 'BBD',
  BS: 'BSD', BZ: 'BZD', GY: 'GYD', SR: 'SRD', AW: 'AWG', CW: 'ANG', KY: 'KYD', BM: 'BMD',
  GB: 'GBP', IE: 'EUR', FR: 'EUR', DE: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', NL: 'EUR',
  BE: 'EUR', AT: 'EUR', FI: 'EUR', GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR',
  LV: 'EUR', LT: 'EUR', CY: 'EUR', MT: 'EUR', HR: 'EUR', BG: 'BGN', RO: 'RON', PL: 'PLN',
  CZ: 'CZK', HU: 'HUF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', CH: 'CHF', RS: 'RSD',
  MK: 'MKD', BA: 'BAM', AL: 'ALL', MD: 'MDL', UA: 'UAH', BY: 'BYN', RU: 'RUB', TR: 'TRY',
  GE: 'GEL', AM: 'AMD', AZ: 'AZN', KZ: 'KZT', UZ: 'UZS', KG: 'KGS', TJ: 'TJS', TM: 'TMT',
  JP: 'JPY', KR: 'KRW', CN: 'CNY', TW: 'TWD', HK: 'HKD', MO: 'MOP', SG: 'SGD', MY: 'MYR',
  TH: 'THB', VN: 'VND', ID: 'IDR', PH: 'PHP', IN: 'INR', PK: 'PKR', BD: 'BDT', LK: 'LKR',
  NP: 'NPR', MM: 'MMK', KH: 'KHR', LA: 'LAK', BN: 'BND', MN: 'MNT', AU: 'AUD', NZ: 'NZD',
  FJ: 'FJD', PG: 'PGK', SB: 'SBD', VU: 'VUV', WS: 'WST', TO: 'TOP', IL: 'ILS', SA: 'SAR',
  AE: 'AED', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', LB: 'LBP', EG: 'EGP',
  MA: 'MAD', DZ: 'DZD', TN: 'TND', LY: 'LYD', NG: 'NGN', GH: 'GHS', KE: 'KES', TZ: 'TZS',
  UG: 'UGX', ET: 'ETB', ZA: 'ZAR', ZM: 'ZMW', ZW: 'ZWL', BW: 'BWP', NA: 'NAD', MZ: 'MZN',
  AO: 'AOA', CD: 'CDF', RW: 'RWF', MU: 'MUR', SC: 'SCR', MV: 'MVR',
};

/** Detect the device locale (e.g. "en-US") from the WebView. */
export function detectLocale(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
  } catch {
    return 'en-US';
  }
}

/** Detect the device region (ISO 3166-1 alpha-2) from the locale. */
export function detectRegion(): string {
  const loc = detectLocale();
  const parts = loc.split('-');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
}

/** Region → currency, falling back to USD. */
export function detectCurrency(): string {
  const region = detectRegion();
  return REGION_CURRENCY[region] || 'USD';
}

const defaultSettings = (): Settings => {
  const locale = detectLocale();
  return {
    currency: detectCurrency(),
    locale,
    theme: 'auto',
    monthlyBudget: 0,
    monthStartDay: 1,
  };
};

/* ── recurring ───────────────────────────────────────────────────── */

export function occurrences(r: Recurring, until: string): string[] {
  const out: string[] = [];
  const start = r.startDate;
  const end = r.endDate && r.endDate < until ? r.endDate : until;
  if (start > end) return out;

  if (r.freq === 'weekly') {
    let d = start;
    let guard = 0;
    while (d <= end && guard++ < 800) {
      out.push(d);
      d = addDays(d, 7);
    }
    return out;
  }

  if (r.freq === 'yearly') {
    const s = parse(start);
    let y = s.getUTCFullYear();
    let guard = 0;
    while (guard++ < 200) {
      const m = s.getUTCMonth() + 1;
      const day = Math.min(r.dayOfMonth, daysInMonth(y, m));
      const d = `${y}-${pad(m)}-${pad(day)}`;
      if (d > end) break;
      if (d >= start) out.push(d);
      y += 1;
    }
    return out;
  }

  // monthly
  const s = parse(start);
  let y = s.getUTCFullYear();
  let m = s.getUTCMonth() + 1;
  let guard = 0;
  while (guard++ < 600) {
    const day = Math.min(r.dayOfMonth, daysInMonth(y, m));
    const d = `${y}-${pad(m)}-${pad(day)}`;
    if (d > end) break;
    if (d >= start) out.push(d);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return out;
}

export function processRecurring(s: State): State {
  const today = todayStr();
  const existing = new Set(s.transactions.filter((t) => t.recurringId).map((t) => `${t.recurringId}|${t.date}`));
  const added: Transaction[] = [];
  for (const r of s.recurring) {
    for (const date of occurrences(r, today)) {
      const key = `${r.id}|${date}`;
      if (existing.has(key)) continue;
      existing.add(key);
      added.push({ id: uid(), kind: r.kind, amount: r.amount, categoryId: r.categoryId, accountId: r.accountId, date, note: r.note, recurringId: r.id });
    }
  }
  if (!added.length) return s;
  return { ...s, transactions: [...s.transactions, ...added].sort((a, b) => (a.date < b.date ? 1 : -1)) };
}

/* ── selectors ───────────────────────────────────────────────────── */

export const txOfPeriod = (s: State, key: string): Transaction[] =>
  s.transactions.filter((t) => periodKey(t.date, s.settings.monthStartDay) === key);

export const transfersOfPeriod = (s: State, key: string): Transfer[] =>
  s.transfers.filter((t) => periodKey(t.date, s.settings.monthStartDay) === key);

export const totalsOf = (s: State, key: string): { income: number; expense: number; net: number } => {
  let income = 0;
  let expense = 0;
  for (const t of txOfPeriod(s, key)) {
    if (t.kind === 'income') income += t.amount;
    else expense += t.amount;
  }
  income = round2(income);
  expense = round2(expense);
  return { income, expense, net: round2(income - expense) };
};

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export const accountBalance = (s: State, accountId: string): number => {
  let bal = s.accounts.find((a) => a.id === accountId)?.opening ?? 0;
  for (const t of s.transactions) {
    if (t.accountId !== accountId) continue;
    bal += t.kind === 'income' ? t.amount : -t.amount;
  }
  for (const t of s.transfers) {
    if (t.fromId === accountId) bal -= t.amount;
    if (t.toId === accountId) bal += t.amount;
  }
  return round2(bal);
};

export const netWorth = (s: State): number => round2(s.accounts.reduce((sum, a) => sum + accountBalance(s, a.id), 0));

export interface CatTotal { cat: Category; total: number; share: number }

export const categoryTotals = (s: State, key: string): CatTotal[] => {
  const map = new Map<string, number>();
  for (const t of txOfPeriod(s, key)) {
    if (t.kind !== 'expense') continue;
    map.set(t.categoryId, round2((map.get(t.categoryId) ?? 0) + t.amount));
  }
  const total = [...map.values()].reduce((a, b) => a + b, 0);
  const out: CatTotal[] = [];
  for (const [id, val] of map) {
    const cat = s.categories.find((c) => c.id === id);
    if (!cat) continue;
    out.push({ cat, total: val, share: total ? val / total : 0 });
  }
  return out.sort((a, b) => b.total - a.total);
};

export const periodKeysBack = (endKey: string, count: number): string[] => {
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) out.push(shiftKey(endKey, -i));
  return out;
};

export interface SeriesPoint { key: string; income: number; expense: number }

export const seriesOf = (s: State, endKey: string, count: number): SeriesPoint[] =>
  periodKeysBack(endKey, count).map((key) => {
    const t = totalsOf(s, key);
    return { key, income: t.income, expense: t.expense };
  });

export const goalSaved = (g: Goal): number => round2(g.contributions.reduce((a, c) => a + c.amount, 0));

export const catById = (s: State, id: string): Category | undefined => s.categories.find((c) => c.id === id);
export const accById = (s: State, id: string): Account | undefined => s.accounts.find((a) => a.id === id);

export interface UpcomingItem { date: string; rec: Recurring }

export const upcoming = (s: State, days = 14): UpcomingItem[] => {
  const today = todayStr();
  const horizon = addDays(today, days);
  const out: UpcomingItem[] = [];
  for (const r of s.recurring) {
    for (const d of occurrences(r, horizon)) {
      if (d >= today) out.push({ date: d, rec: r });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
};

/* ── CSV export ───────────────────────────────────────────────────── */

export async function exportCsv(s: State): Promise<{ ok: boolean; message: string }> {
  const q = (v: unknown): string => {
    const str = String(v ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows: string[] = ['Date,Type,Category,Account,Amount,Note'];
  const catName = (id: string): string => s.categories.find((c) => c.id === id)?.name ?? '';
  const accName = (id: string): string => s.accounts.find((a) => a.id === id)?.name ?? '';

  const all = [...s.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const t of all) {
    rows.push([t.date, t.kind, catName(t.categoryId), accName(t.accountId), t.amount.toFixed(2), q(t.note ?? '')].map(q).join(','));
  }
  for (const t of [...s.transfers].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    rows.push([t.date, 'transfer', 'Transfer', `${accName(t.fromId)} → ${accName(t.toId)}`, t.amount.toFixed(2), q(t.note ?? '')].map(q).join(','));
  }
  const csv = rows.join('\n');
  const name = `bloom-export-${todayStr()}.csv`;

  try {
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
      const { Share } = await import('@capacitor/share');
      const written = await Filesystem.writeFile({ path: name, data: csv, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: 'Bloom export', files: [written.uri] });
      return { ok: true, message: 'CSV ready to share' };
    }
  } catch (err) {
    // fall through to web-style export / clipboard
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(csv);
        return { ok: true, message: 'Export failed to share — CSV copied to clipboard' };
      } catch { /* ignore */ }
    }
    return { ok: false, message: `Export failed: ${err instanceof Error ? err.message : String(err)}` };
  }

  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { ok: true, message: 'CSV downloaded' };
  } catch {
    return { ok: false, message: 'Export failed' };
  }
}

/* ── persistence ─────────────────────────────────────────────────── */

const STORAGE_KEY = 'bloom.budget.v4';

function load(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (parsed && Array.isArray(parsed.transactions) && parsed.settings) return parsed;
    }
  } catch { /* corrupted → reset */ }
  const empty = blankState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
  } catch { /* ignore */ }
  return empty;
}

export interface StoreValue {
  state: State;
  update: (fn: (s: State) => State) => void;
  period: string;
  setPeriod: (p: string) => void;
  toast: (msg: string) => void;
  toastMsg: string | null;
  ready: boolean;
}

const StoreCtx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }): ReactNode {
  const [state, setState] = useState<State>(() => processRecurring(load()));
  const [period, setPeriod] = useState<string>(() => currentPeriodKey(load().settings));
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [ready, setReady] = useState(false);

  const update = useCallback((fn: (s: State) => State) => setState((s) => fn(s)), []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  // catch-up of recurring items whenever the app (re)opens
  useEffect(() => {
    setState((s) => processRecurring(s));
    setReady(true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* quota */ }
  }, [state]);

  const value = useMemo<StoreValue>(
    () => ({ state, update, period, setPeriod, toast, toastMsg, ready }),
    [state, update, period, toast, toastMsg, ready],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}

/* ── list helpers ────────────────────────────────────────────────── */

export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const i = list.findIndex((x) => x.id === item.id);
  if (i === -1) return [item, ...list];
  const copy = list.slice();
  copy[i] = item;
  return copy;
}

export function removeById<T extends { id: string }>(list: T[], id: string): T[] {
  return list.filter((x) => x.id !== id);
}

export const blankState = (): State => ({
  transactions: [],
  transfers: [],
  categories: mkCats(),
  accounts: [
    { id: uid(), name: 'Card', icon: '💳', color: '#ff2d55', type: 'credit', opening: 0 },
    { id: uid(), name: 'Cash', icon: '💵', color: '#34c759', type: 'cash', opening: 0 },
    { id: uid(), name: 'Bank', icon: '🏦', color: '#007aff', type: 'bank', opening: 0 },
  ],
  recurring: [],
  goals: [],
  settings: defaultSettings(),
});

export type { Contribution, Goal };
