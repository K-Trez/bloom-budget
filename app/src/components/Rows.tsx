import type { ReactNode } from 'react';
import type { Transaction, Transfer } from '../types';
import { accById, catById, fmtMoney, useStore } from '../store';
import { IconTile } from '../ui';

export function TxRow({ tx, onClick }: { tx: Transaction; onClick: () => void }): ReactNode {
  const { state } = useStore();
  const cat = catById(state, tx.categoryId);
  const acc = accById(state, tx.accountId);
  const income = tx.kind === 'income';
  const title = tx.note || cat?.name || 'Transaction';
  const sub = [cat && tx.note ? cat.name : null, acc?.name, tx.recurringId ? 'Recurring' : null].filter(Boolean).join(' · ');

  return (
    <button className="row" onClick={onClick}>
      <IconTile icon={cat?.icon ?? '•'} color={cat?.color ?? '#8e8e93'} />
      <span className="row-main">
        <span className="row-title">{title}</span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      <span className={`row-trailing row-value ${income ? 'pos' : 'neg'}`}>
        {income ? '+' : '−'}
        {fmtMoney(tx.amount, state.settings)}
      </span>
    </button>
  );
}

export function TransferRow({ tr, onClick }: { tr: Transfer; onClick: () => void }): ReactNode {
  const { state } = useStore();
  const from = accById(state, tr.fromId);
  const to = accById(state, tr.toId);

  return (
    <button className="row" onClick={onClick}>
      <IconTile icon="↔️" color="#8e8e93" />
      <span className="row-main">
        <span className="row-title">Transfer{tr.note ? ` · ${tr.note}` : ''}</span>
        <span className="row-sub">
          {from?.name} → {to?.name}
        </span>
      </span>
      <span className="row-trailing row-value">{fmtMoney(tr.amount, state.settings)}</span>
    </button>
  );
}
