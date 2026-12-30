import type { ReactNode } from 'react';
import type { Transaction } from '../types';
import {
  categoryTotals,
  currentPeriodKey,
  fmtMoney,
  fmtMoneyShort,
  monthName,
  netWorth,
  todayStr,
  totalsOf,
  txOfPeriod,
  upcoming,
  useStore,
} from '../store';
import { Icon, MonthNav, Progress, Ring } from '../ui';
import { TxRow } from '../components/Rows';

export function Home({
  onOpenTx,
  onSeeAll,
}: {
  onOpenTx: (tx: Transaction) => void;
  onSeeAll: () => void;
}): ReactNode {
  const { state, period, setPeriod } = useStore();
  const { settings } = state;
  const totals = totalsOf(state, period);
  const balance = netWorth(state);
  const budget = settings.monthlyBudget;
  const left = budget - totals.expense;
  const pct = budget > 0 ? totals.expense / budget : 0;
  const txs = txOfPeriod(state, period);
  const recent = txs.slice(0, 5);
  const soon = upcoming(state, 14).slice(0, 3);
  const topCats = categoryTotals(state, period).slice(0, 4);
  const now = todayStr();

  return (
    <div className="screen">
      <div className="title-row">
        <div style={{ minWidth: 0 }}>
          <h1 className="large-title">{monthName(period, settings.locale)}</h1>
          <div className="subtitle" style={{ marginBottom: 0 }}>Your money at a glance</div>
        </div>
        <MonthNav value={period} onChange={setPeriod} label="" max={currentPeriodKey(settings)} />
      </div>

      {/* hero */}
      <div className="hero">
        <div className="hero-label">Total balance</div>
        <div className="hero-amount">{fmtMoney(balance, settings)}</div>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="k">
              <Icon name="up" size={13} /> Income
            </div>
            <div className="v">{fmtMoneyShort(totals.income, settings)}</div>
          </div>
          <div className="hero-stat">
            <div className="k">
              <Icon name="down" size={13} /> Spent
            </div>
            <div className="v">{fmtMoneyShort(totals.expense, settings)}</div>
          </div>
          <div className="hero-stat">
            <div className="k">
              <Icon name="spark" size={13} /> Saved
            </div>
            <div className="v">{fmtMoneyShort(totals.net, settings)}</div>
          </div>
        </div>
      </div>

      {/* budget */}
      <div className="section-title">Monthly budget</div>
      <div className="card card-pad">
        <div className="between" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.4px' }}>
              {fmtMoney(Math.max(left, 0), settings)}
            </div>
            <div className="muted small">{left >= 0 ? 'left to spend' : 'over budget this month'}</div>
          </div>
          <Ring value={Math.min(pct, 1)} size={64} stroke={7} color={pct > 1 ? 'var(--red)' : pct > 0.85 ? 'var(--orange)' : 'var(--green)'}>
            <div className="v" style={{ fontSize: 15 }}>{Math.round(pct * 100)}%</div>
          </Ring>
        </div>
        <Progress value={Math.min(pct, 1)} color={pct > 1 ? 'var(--red)' : pct > 0.85 ? 'var(--orange)' : 'var(--green)'} />
        <div className="between muted small" style={{ marginTop: 8 }}>
          <span>Spent {fmtMoney(totals.expense, settings)}</span>
          <span>Budget {fmtMoney(budget, settings)}</span>
        </div>

        {topCats.length > 0 && (
          <div style={{ marginTop: 16, display: 'grid', gap: 11 }}>
            {topCats.map(({ cat, total }) => {
              const cp = cat.budget > 0 ? total / cat.budget : 0;
              return (
                <div key={cat.id}>
                  <div className="between small" style={{ marginBottom: 5 }}>
                    <span>
                      {cat.icon} {cat.name}
                    </span>
                    <span className="muted num">
                      {fmtMoney(total, settings)}
                      {cat.budget > 0 && ` / ${fmtMoney(cat.budget, settings)}`}
                    </span>
                  </div>
                  <Progress value={Math.min(cp, 1)} color={cp > 1 ? 'var(--red)' : cat.color} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* upcoming */}
      {soon.length > 0 && (
        <>
          <div className="section-title">Coming up</div>
          <div className="list">
            {soon.map(({ date, rec }) => (
              <div className="row" key={`${rec.id}-${date}`}>
                <span
                  className="icon-tile"
                  style={{
                    background: `color-mix(in srgb, ${rec.kind === 'income' ? 'var(--green)' : 'var(--tint)'} 15%, transparent)`,
                    color: rec.kind === 'income' ? 'var(--green)' : 'var(--tint)',
                  }}
                >
                  <Icon name="repeat" size={18} />
                </span>
                <span className="row-main">
                  <span className="row-title">{rec.note || rec.categoryId}</span>
                  <span className="row-sub">{date === now ? 'Today' : date}</span>
                </span>
                <span className={`row-trailing row-value ${rec.kind === 'income' ? 'pos' : ''}`}>
                  {rec.kind === 'income' ? '+' : '−'}
                  {fmtMoney(rec.amount, settings)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* recent */}
      <div className="section-title">Recent activity</div>
      {recent.length ? (
        <div className="list">
          {recent.map((t) => (
            <TxRow key={t.id} tx={t} onClick={() => onOpenTx(t)} />
          ))}
        </div>
      ) : (
        <div className="card card-pad empty">
          <div className="emoji">🧾</div>
          <div className="t">No transactions yet</div>
          <div className="s">Tap + to add your first one</div>
        </div>
      )}
      {txs.length > 5 && (
        <>
          <div className="spacer" />
          <button className="btn secondary" onClick={onSeeAll}>
            See all {txs.length} transactions
            <Icon name="chevronR" size={17} />
          </button>
        </>
      )}
    </div>
  );
}
