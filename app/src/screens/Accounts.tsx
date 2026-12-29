import type { ReactNode } from 'react';
import type { Account, Goal } from '../types';
import { accountBalance, fmtMoney, goalSaved, netWorth, useStore } from '../store';
import { Empty, Icon, IconTile, Ring } from '../ui';

export function Accounts({
  onOpenAccount,
  onAddAccount,
  onTransfer,
  onOpenGoal,
  onContribute,
  onAddGoal,
}: {
  onOpenAccount: (a: Account) => void;
  onAddAccount: () => void;
  onTransfer: () => void;
  onOpenGoal: (g: Goal) => void;
  onContribute: (g: Goal) => void;
  onAddGoal: () => void;
}): ReactNode {
  const { state } = useStore();
  const { settings } = state;
  const total = netWorth(state);
  const saved = state.goals.reduce((a, g) => a + goalSaved(g), 0);
  const target = state.goals.reduce((a, g) => a + g.target, 0);

  return (
    <div className="screen">
      <div className="title-row">
        <h1 className="large-title">Accounts</h1>
      </div>
      <div className="subtitle">Net worth {fmtMoney(total, settings)}</div>

      {/* goals hero */}
      {state.goals.length > 0 && (
        <div className="hero" style={{ background: 'linear-gradient(145deg, #30b0c7 0%, #0a84ff 60%, #5e5ce6 100%)' }}>
          <div className="hero-label">Saved for goals</div>
          <div className="hero-amount">{fmtMoney(saved, settings)}</div>
          <div className="muted" style={{ opacity: 0.9, fontSize: 14 }}>
            of {fmtMoney(target, settings)} across {state.goals.length} goal{state.goals.length > 1 ? 's' : ''}
          </div>
          <div style={{ marginTop: 14, position: 'relative', zIndex: 1 }}>
            <div className="progress" style={{ background: 'rgba(255,255,255,.28)' }}>
              <i style={{ width: `${Math.min(100, target ? (saved / target) * 100 : 0)}%`, background: '#fff' }} />
            </div>
          </div>
        </div>
      )}

      {/* accounts */}
      <div className="section-title">Your accounts</div>
      <div className="list">
        {state.accounts.map((a) => {
          const bal = accountBalance(state, a.id);
          return (
            <button className="row" key={a.id} onClick={() => onOpenAccount(a)}>
              <IconTile icon={a.icon} color={a.color} />
              <span className="row-main">
                <span className="row-title">{a.name}</span>
                <span className="row-sub">
                  {a.type === 'bank' ? 'Bank' : a.type === 'cash' ? 'Cash' : 'Credit card'}
                </span>
              </span>
              <span className={`row-trailing row-value ${bal < 0 ? 'neg' : ''}`}>{fmtMoney(bal, settings)}</span>
              <Icon name="chevronR" size={16} />
            </button>
          );
        })}
      </div>

      <div className="hstack" style={{ gap: 10, marginTop: 12 }}>
        <button className="btn secondary" onClick={onAddAccount}>
          <Icon name="plus" size={18} /> Account
        </button>
        <button className="btn secondary" onClick={onTransfer}>
          <Icon name="swap" size={18} /> Transfer
        </button>
      </div>

      {/* goals */}
      <div className="section-title">Savings goals</div>
      {state.goals.length === 0 ? (
        <div className="card">
          <Empty emoji="🎯" title="No goals yet" sub="Set money aside for something special" />
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {state.goals.map((g) => {
            const put = goalSaved(g);
            const pct = g.target > 0 ? put / g.target : 0;
            return (
              <div className="card card-pad" key={g.id}>
                <div className="hstack" style={{ gap: 14 }}>
                  <Ring
                    value={Math.min(pct, 1)}
                    size={64}
                    stroke={7}
                    color={pct >= 1 ? 'var(--green)' : g.color}
                  >
                    <div className="v" style={{ fontSize: 14 }}>{Math.round(pct * 100)}%</div>
                  </Ring>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="between">
                      <div className="hstack" style={{ gap: 8, minWidth: 0 }}>
                        <span style={{ fontSize: 20 }}>{g.icon}</span>
                        <span style={{ fontWeight: 650, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {g.name}
                        </span>
                      </div>
                      <button className="icon-btn" style={{ width: 30, height: 30 }} onClick={() => onOpenGoal(g)} aria-label="Edit goal">
                        <Icon name="pencil" size={15} />
                      </button>
                    </div>
                    <div className="muted small num" style={{ marginTop: 3 }}>
                      {fmtMoney(put, settings)} of {fmtMoney(g.target, settings)}
                    </div>
                    {g.deadline && (
                      <div className="muted small" style={{ marginTop: 2, opacity: 0.8 }}>
                        by {g.deadline}
                      </div>
                    )}
                  </div>
                </div>
                <div className="spacer" />
                <button className="btn small" style={{ width: '100%' }} onClick={() => onContribute(g)}>
                  <Icon name="plus" size={16} /> Add money
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="spacer" />
      <button className="btn secondary" onClick={onAddGoal}>
        <Icon name="plus" size={18} /> New goal
      </button>
    </div>
  );
}
