import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import type { Transaction, Transfer } from '../types';
import {
  catById,
  currentPeriodKey,
  dayLabel,
  fmtMoney,
  monthName,
  totalsOf,
  transfersOfPeriod,
  txOfPeriod,
  useStore,
} from '../store';
import { Empty, Icon, MonthNav } from '../ui';
import { TxRow, TransferRow } from '../components/Rows';

type KindFilter = 'all' | 'expense' | 'income';
type Item =
  | { kind: 'tx'; date: string; tx: Transaction }
  | { kind: 'tr'; date: string; tr: Transfer };

export function Activity({
  onOpenTx,
  onOpenTransfer,
}: {
  onOpenTx: (tx: Transaction) => void;
  onOpenTransfer: (tr: Transfer) => void;
}): ReactNode {
  const { state, period, setPeriod } = useStore();
  const { settings } = state;
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<KindFilter>('all');
  const [catId, setCatId] = useState<string | null>(null);

  const totals = totalsOf(state, period);

  const items = useMemo<Item[]>(() => {
    const list: Item[] = [
      ...txOfPeriod(state, period).map((tx) => ({ kind: 'tx' as const, date: tx.date, tx })),
      ...transfersOfPeriod(state, period).map((tr) => ({ kind: 'tr' as const, date: tr.date, tr })),
    ];
    const query = q.trim().toLowerCase();
    return list
      .filter((it) => {
        if (filter !== 'all') {
          if (it.kind === 'tr') return false;
          if (it.tx.kind !== filter) return false;
        }
        if (catId && (it.kind !== 'tx' || it.tx.categoryId !== catId)) return false;
        if (!query) return true;
        if (it.kind === 'tr') {
          return `transfer ${it.tr.note ?? ''}`.toLowerCase().includes(query);
        }
        const cat = catById(state, it.tx.categoryId);
        const acc = state.accounts.find((a) => a.id === it.tx.accountId);
        return `${it.tx.note ?? ''} ${cat?.name ?? ''} ${acc?.name ?? ''}`.toLowerCase().includes(query);
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [state, period, q, filter, catId]);

  const groups = useMemo(() => {
    const map = new Map<string, Item[]>();
    for (const it of items) {
      const arr = map.get(it.date);
      if (arr) arr.push(it);
      else map.set(it.date, [it]);
    }
    return [...map.entries()];
  }, [items]);

  const usedCats = useMemo(() => {
    const ids = new Set(txOfPeriod(state, period).map((t) => t.categoryId));
    return state.categories.filter((c) => ids.has(c.id));
  }, [state, period]);

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="large-title">Activity</h1>
        <MonthNav value={period} onChange={setPeriod} label="" max={currentPeriodKey(settings)} />
      </div>
      <div className="subtitle">
        {monthName(period, settings.locale)} · {fmtMoney(totals.income, settings)} in, {fmtMoney(totals.expense, settings)} out
      </div>

      <div className="hstack" style={{ gap: 8, marginBottom: 10 }}>
        <div className="hstack" style={{ flex: 1, background: 'var(--fill-2)', borderRadius: 10, padding: '0 10px', color: 'var(--label-2)' }}>
          <Icon name="search" size={18} />
          <input
            className="input"
            style={{ background: 'transparent', padding: '10px 6px', fontSize: 16 }}
            placeholder="Search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button onClick={() => setQ('')} aria-label="Clear" style={{ color: 'var(--label-2)' }}>
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="chips" style={{ marginBottom: 4 }}>
        {(['all', 'expense', 'income'] as KindFilter[]).map((f) => (
          <button key={f} className={filter === f ? 'chip active' : 'chip'} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'expense' ? 'Spent' : 'Income'}
          </button>
        ))}
        {catId && (
          <button className="chip active" onClick={() => setCatId(null)}>
            ✕ Clear category
          </button>
        )}
      </div>

      {usedCats.length > 0 && (filter !== 'income') && (
        <div className="chips" style={{ marginBottom: 4 }}>
          {usedCats.map((c) => (
            <button
              key={c.id}
              className={catId === c.id ? 'chip active' : 'chip'}
              onClick={() => setCatId(catId === c.id ? null : c.id)}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      )}

      {groups.length === 0 ? (
        <Empty emoji="🔍" title="Nothing here" sub="Try another filter or add a transaction" />
      ) : (
        groups.map(([date, list]) => {
          const dayNet = list.reduce((sum, it) => {
            if (it.kind === 'tr') return sum;
            return sum + (it.tx.kind === 'income' ? it.tx.amount : -it.tx.amount);
          }, 0);
          return (
            <div key={date}>
              <div className="day-header">
                <span>{dayLabel(date, settings.locale)}</span>
                <span className={dayNet >= 0 ? 'pos' : 'muted'}>
                  {dayNet !== 0 ? `${dayNet > 0 ? '+' : '−'}${fmtMoney(Math.abs(dayNet), settings)}` : ''}
                </span>
              </div>
              <div className="list">
                {list.map((it) =>
                  it.kind === 'tx' ? (
                    <TxRow key={it.tx.id} tx={it.tx} onClick={() => onOpenTx(it.tx)} />
                  ) : (
                    <TransferRow key={it.tr.id} tr={it.tr} onClick={() => onOpenTransfer(it.tr)} />
                  ),
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
