import type { ReactNode } from 'react';
import {
  categoryTotals,
  currentPeriodKey,
  fmtMoney,
  fmtMoneyShort,
  monthName,
  monthShort,
  seriesOf,
  shiftKey,
  totalsOf,
  useStore,
} from '../store';
import { Donut, Empty, Icon, MonthNav, Progress } from '../ui';

export function Insights(): ReactNode {
  const { state, period, setPeriod } = useStore();
  const { settings } = state;
  const totals = totalsOf(state, period);
  const prevKey = shiftKey(period, -1);
  const prev = totalsOf(state, prevKey);
  const cats = categoryTotals(state, period);
  const series = seriesOf(state, period, 6);

  const delta = (cur: number, before: number): number | null => (before > 0 ? ((cur - before) / before) * 100 : null);
  const spendDelta = delta(totals.expense, prev.expense);

  const max = Math.max(1, ...series.flatMap((s) => [s.income, s.expense]));
  const donutSegs = cats.slice(0, 6).map((c) => ({ value: c.total, color: c.cat.color }));
  const restShare = cats.slice(6).reduce((a, c) => a + c.total, 0);
  if (restShare > 0) donutSegs.push({ value: restShare, color: '#8e8e93' });

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="large-title">Insights</h1>
        <MonthNav value={period} onChange={setPeriod} label="" max={currentPeriodKey(settings)} />
      </div>
      <div className="subtitle">{monthName(period, settings.locale)}</div>

      {/* comparison */}
      <div className="card card-pad">
        <div className="between">
          <div>
            <div className="muted small">Spent this month</div>
            <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: '-0.4px' }}>{fmtMoney(totals.expense, settings)}</div>
          </div>
          {spendDelta !== null && (
            <span
              className="hstack small"
              style={{
                gap: 5,
                fontWeight: 650,
                padding: '6px 11px',
                borderRadius: 999,
                background: spendDelta <= 0 ? 'rgba(52,199,89,.15)' : 'rgba(255,59,48,.13)',
                color: spendDelta <= 0 ? 'var(--green)' : 'var(--red)',
              }}
            >
              <Icon name={spendDelta <= 0 ? 'down' : 'up'} size={14} />
              {Math.abs(spendDelta).toFixed(1)}% vs {monthShort(prevKey, settings.locale)}
            </span>
          )}
        </div>
        <div className="spacer" />
        <div className="between muted small">
          <span>
            Income {fmtMoney(totals.income, settings)}
            {prev.income > 0 && ` (${totals.income >= prev.income ? '▲' : '▼'} ${Math.abs(((totals.income - prev.income) / prev.income) * 100).toFixed(0)}%)`}
          </span>
          <span>Saved {fmtMoney(totals.net, settings)}</span>
        </div>
      </div>

      {/* spending breakdown */}
      <div className="section-title">Where it went</div>
      {cats.length === 0 ? (
        <div className="card">
          <Empty emoji="📊" title="No spending yet" sub="Add expenses to see your breakdown" />
        </div>
      ) : (
        <div className="card card-pad">
          <div className="donut-wrap">
            <Donut segments={donutSegs} size={144}>
              <div className="k">Spent</div>
              <div className="v">{fmtMoneyShort(totals.expense, settings)}</div>
            </Donut>
            <div className="legend">
              {cats.slice(0, 5).map(({ cat, share }) => (
                <div className="legend-row" key={cat.id}>
                  <span className="legend-dot" style={{ background: cat.color }} />
                  <span className="legend-name">{cat.name}</span>
                  <span className="legend-val">{Math.round(share * 100)}%</span>
                </div>
              ))}
              {cats.length > 5 && (
                <div className="legend-row">
                  <span className="legend-dot" style={{ background: '#8e8e93' }} />
                  <span className="legend-name">Other</span>
                  <span className="legend-val">
                    {Math.round((cats.slice(5).reduce((a, c) => a + c.share, 0)) * 100)}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: 16, display: 'grid', gap: 12 }}>
            {cats.slice(0, 4).map(({ cat, total }) => (
              <div key={cat.id}>
                <div className="between small" style={{ marginBottom: 5 }}>
                  <span>
                    {cat.icon} {cat.name}
                  </span>
                  <span className="num">{fmtMoney(total, settings)}</span>
                </div>
                <Progress value={cats[0].total ? total / cats[0].total : 0} color={cat.color} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* trend */}
      <div className="section-title">Last 6 months</div>
      <div className="card card-pad">
        <div className="hstack" style={{ gap: 16, marginBottom: 6, fontSize: 13 }}>
          <span className="hstack" style={{ gap: 6 }}>
            <i style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--green)' }} /> Income
          </span>
          <span className="hstack" style={{ gap: 6 }}>
            <i style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--tint)' }} /> Expenses
          </span>
        </div>
        <div className="bars">
          {series.map((s) => (
            <div className="bar-col" key={s.key}>
              <div className="bar-pair">
                <div className="bar" style={{ height: `${(s.income / max) * 100}%`, background: 'var(--green)' }} />
                <div className="bar" style={{ height: `${(s.expense / max) * 100}%`, background: 'var(--tint)' }} />
              </div>
              <div className="bar-label">{monthShort(s.key, settings.locale)}</div>
            </div>
          ))}
        </div>
        <div className="between muted small" style={{ marginTop: 10, borderTop: '1px solid var(--separator)', paddingTop: 10 }}>
          <span>Avg spend {fmtMoney(series.reduce((a, s) => a + s.expense, 0) / series.length, settings)}</span>
          <span>Best saved {fmtMoney(Math.max(...series.map((s) => s.income - s.expense)), settings)}</span>
        </div>
      </div>
    </div>
  );
}
