import type { ReactNode } from 'react';
import { useState } from 'react';
import type { Category, Recurring } from '../types';
import { detectCurrency, exportCsv, fmtMoney, useStore } from '../store';
import { Icon, IconTile, Segmented } from '../ui';

const BASE_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR', 'AUD', 'CAD', 'CHF', 'KRW', 'BRL', 'MXN', 'SGD', 'AED', 'SEK', 'ZAR',
  'NZD', 'NOK', 'DKK', 'PLN', 'TRY', 'THB', 'IDR', 'MYR', 'PHP', 'VND', 'HKD', 'TWD', 'ILS', 'SAR', 'EGP', 'NGN',
  'KES', 'COP', 'CLP', 'ARS', 'PEN', 'UAH', 'CZK', 'HUF', 'RON', 'BGN', 'HRK', 'ISK', 'RSD', 'MAD', 'PKR', 'BDT',
  'LKR', 'NPR', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'LBP', 'AZN', 'GEL', 'AMD', 'KZT', 'UZS', 'BYN', 'MDL', 'ALL',
  'MKD', 'BAM', 'GHS', 'TZS', 'UGX', 'ETB', 'DZD', 'TND', 'LYD', 'XOF', 'XAF', 'XPF', 'FJD', 'PGK', 'JMD', 'TTD',
  'BBD', 'BSD', 'BZD', 'GYD', 'SRD', 'PYG', 'BOB', 'UYU', 'VES', 'GTQ', 'HNL', 'NIO', 'CRC', 'PAB', 'DOP', 'HTG',
  'CUP', 'AWG', 'ANG', 'BMD', 'KYD', 'XCD', 'MUR', 'SCR', 'MVR', 'MNT', 'LAK', 'KHR', 'MMK', 'BND', 'BNT', 'SBD',
  'WST', 'TOP', 'VUV', 'KMF', 'MGA', 'MWK', 'ZMW', 'ZWL', 'BWP', 'NAD', 'SZL', 'LSL', 'MZN', 'AOA', 'CDF', 'RWF',
  'BIF', 'DJF', 'ERN', 'SOS', 'SSP', 'SDG', 'GMD', 'GNF', 'SLE', 'LRD', 'CVE', 'STN', 'MRU', 'MOP',
];

// Detected local currency first, then the rest.
const CURRENCIES = (() => {
  const local = detectCurrency();
  return [local, ...BASE_CURRENCIES.filter((c) => c !== local)];
})();

export function Settings({
  onEditCategory,
  onAddCategory,
  onEditRecurring,
  onAddRecurring,
  onErase,
}: {
  onEditCategory: (c: Category) => void;
  onAddCategory: () => void;
  onEditRecurring: (r: Recurring) => void;
  onAddRecurring: () => void;
  onErase: () => void;
}): ReactNode {
  const { state, update, toast } = useStore();
  const { settings } = state;
  const [budget, setBudget] = useState(String(settings.monthlyBudget));
  const [exporting, setExporting] = useState(false);

  const patch = (p: Partial<typeof settings>): void => update((s) => ({ ...s, settings: { ...s.settings, ...p } }));

  const doExport = async (): Promise<void> => {
    setExporting(true);
    const res = await exportCsv(state);
    setExporting(false);
    toast(res.message);
  };

  const erase = (): void => onErase();

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="large-title">Settings</h1>
      </div>
      <div className="subtitle">Make it yours</div>

      {/* app card */}
      <div className="card card-pad hstack" style={{ gap: 14 }}>
        <span
          className="icon-tile"
          style={{ width: 52, height: 52, borderRadius: 13, fontSize: 26, background: 'linear-gradient(145deg,#0a84ff,#5e5ce6 60%,#af52de)' }}
        >
          🌸
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 19, fontWeight: 700 }}>Bloom</div>
          <div className="muted small">Budget tracker · everything stays on your device</div>
        </div>
      </div>

      {/* preferences */}
      <div className="section-title">Preferences</div>
      <div className="list">
        <div className="row no-icon">
          <span className="row-main">
            <span className="row-title">Monthly budget</span>
            <span className="row-sub">Used for the home screen progress</span>
          </span>
          <input
            className="input"
            style={{ width: 120, textAlign: 'right', padding: '9px 12px' }}
            inputMode="decimal"
            value={budget}
            onChange={(e) => setBudget(e.target.value.replace(/[^\d.,]/g, ''))}
            onBlur={() => patch({ monthlyBudget: Math.max(0, Number(budget.replace(',', '.')) || 0) })}
          />
        </div>
        <div className="row no-icon">
          <span className="row-main">
            <span className="row-title">Currency</span>
          </span>
          <select
            className="input"
            style={{ width: 130, padding: '9px 30px 9px 12px', textAlign: 'right', backgroundPosition: 'right 12px center' }}
            value={settings.currency}
            onChange={(e) => patch({ currency: e.target.value })}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="row no-icon">
          <span className="row-main">
            <span className="row-title">Month starts on</span>
            <span className="row-sub">Day {settings.monthStartDay} of the month</span>
          </span>
          <select
            className="input"
            style={{ width: 90, padding: '9px 30px 9px 12px', textAlign: 'right', backgroundPosition: 'right 12px center' }}
            value={settings.monthStartDay}
            onChange={(e) => patch({ monthStartDay: Number(e.target.value) })}
          >
            {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="row no-icon" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
          <span className="row-main">
            <span className="row-title">Appearance</span>
          </span>
          <Segmented
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            value={settings.theme}
            onChange={(v) => patch({ theme: v })}
          />
        </div>
      </div>

      {/* categories */}
      <div className="section-title">Categories</div>
      <div className="list">
        {state.categories.map((c) => (
          <button className="row" key={c.id} onClick={() => onEditCategory(c)}>
            <IconTile icon={c.icon} color={c.color} />
            <span className="row-main">
              <span className="row-title">{c.name}</span>
              <span className="row-sub">
                {c.kind === 'income' ? 'Income' : c.budget > 0 ? `Budget ${fmtMoney(c.budget, settings)}/mo` : 'Expense'}
              </span>
            </span>
            <Icon name="chevronR" size={16} />
          </button>
        ))}
        <button className="row" onClick={onAddCategory}>
          <span className="icon-tile" style={{ background: 'color-mix(in srgb, var(--tint) 15%, transparent)', color: 'var(--tint)' }}>
            <Icon name="plus" size={18} />
          </span>
          <span className="row-main">
            <span className="row-title" style={{ color: 'var(--tint)' }}>Add category</span>
          </span>
        </button>
      </div>

      {/* recurring */}
      <div className="section-title">Recurring</div>
      <div className="list">
        {state.recurring.length === 0 && (
          <div className="row no-icon">
            <span className="row-main">
              <span className="row-title muted">Nothing recurring yet</span>
              <span className="row-sub">Rent, salary, subscriptions…</span>
            </span>
          </div>
        )}
        {state.recurring.map((r) => {
          const cat = state.categories.find((c) => c.id === r.categoryId);
          return (
            <button className="row" key={r.id} onClick={() => onEditRecurring(r)}>
              <IconTile icon={cat?.icon ?? '🔁'} color={r.kind === 'income' ? 'var(--green)' : 'var(--tint)'} />
              <span className="row-main">
                <span className="row-title">{r.note || cat?.name || 'Recurring'}</span>
                <span className="row-sub">
                  {r.freq === 'weekly' ? 'Every week' : r.freq === 'yearly' ? 'Every year' : `Monthly on the ${r.dayOfMonth}th`}
                </span>
              </span>
              <span className={`row-trailing row-value ${r.kind === 'income' ? 'pos' : ''}`}>
                {r.kind === 'income' ? '+' : '−'}
                {fmtMoney(r.amount, settings)}
              </span>
            </button>
          );
        })}
        <button className="row" onClick={onAddRecurring}>
          <span className="icon-tile" style={{ background: 'color-mix(in srgb, var(--tint) 15%, transparent)', color: 'var(--tint)' }}>
            <Icon name="plus" size={18} />
          </span>
          <span className="row-main">
            <span className="row-title" style={{ color: 'var(--tint)' }}>Add recurring item</span>
          </span>
        </button>
      </div>

      {/* data */}
      <div className="section-title">Data</div>
      <div className="list">
        <button className="row no-icon" onClick={() => void doExport()} disabled={exporting}>
          <span className="row-main">
            <span className="row-title" style={{ color: 'var(--tint)' }}>Export CSV</span>
            <span className="row-sub">{exporting ? 'Preparing…' : 'All transactions & transfers'}</span>
          </span>
          <span className="row-trailing">
            <Icon name="export" size={19} />
          </span>
        </button>
        <button className="row no-icon" onClick={erase}>
          <span className="row-main">
            <span className="row-title" style={{ color: 'var(--red)' }}>Erase all data</span>
            <span className="row-sub">Fresh start with default categories</span>
          </span>
          <span className="row-trailing" style={{ color: 'var(--red)' }}>
            <Icon name="trash" size={19} />
          </span>
        </button>
      </div>

      <div className="empty small" style={{ paddingBottom: 10 }}>
        <div>Bloom 1.0 · Local-first, no account needed</div>
        <div style={{ marginTop: 4, opacity: 0.7 }}>Your data never leaves this device</div>
      </div>
    </div>
  );
}
