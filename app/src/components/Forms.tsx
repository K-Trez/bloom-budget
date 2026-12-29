import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import type { Settings, Transaction, Transfer } from '../types';
import { Sheet, Segmented, IconTile, Icon } from '../ui';
import { todayStr, uid, upsert, removeById, useStore } from '../store';

const inputProps = (settings: Settings): { currencySymbol: string } => ({
  currencySymbol: new Intl.NumberFormat(settings.locale, { style: 'currency', currency: settings.currency, currencyDisplay: 'narrowSymbol' })
    .format(0)
    .replace(/[\d.,\s]/g, ''),
});

export function TxSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Transaction | null;
}): ReactNode {
  const { state, update, toast } = useStore();
  const { settings } = state;
  const expenseCats = state.categories.filter((c) => c.kind === 'expense');
  const incomeCats = state.categories.filter((c) => c.kind === 'income');

  const [kind, setKind] = useState<'expense' | 'income'>(editing?.kind ?? 'expense');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '');
  const [accountId, setAccountId] = useState(editing?.accountId ?? state.accounts[0]?.id ?? '');
  const [date, setDate] = useState(editing?.date ?? todayStr());
  const [note, setNote] = useState(editing?.note ?? '');
  const [err, setErr] = useState('');

  const cats = kind === 'expense' ? expenseCats : incomeCats;
  const sym = inputProps(settings).currencySymbol;

  const submit = (e: FormEvent): void => {
    e.preventDefault();
    const amt = Number(amount.replace(',', '.'));
    if (!amt || amt <= 0) return setErr('Enter an amount greater than 0');
    if (!cats.length) return setErr('Add a category first in Settings');
    const catId = cats.some((c) => c.id === categoryId) ? categoryId : cats[0].id;
    const accId = accountId || state.accounts[0]?.id;
    if (!accId) return setErr('Add an account first');
    const tx: Transaction = {
      id: editing?.id ?? uid(),
      kind,
      amount: Math.round(amt * 100) / 100,
      categoryId: catId,
      accountId: accId,
      date,
      note: note.trim() || undefined,
      recurringId: editing?.recurringId,
    };
    update((s) => ({ ...s, transactions: upsert(s.transactions, tx) }));
    toast(editing ? 'Transaction updated' : `${kind === 'income' ? 'Income' : 'Expense'} added`);
    onClose();
  };

  const del = (): void => {
    if (!editing) return;
    update((s) => ({ ...s, transactions: removeById(s.transactions, editing.id) }));
    toast('Transaction deleted');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Edit transaction' : 'New transaction'}>
      <Segmented
        options={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' },
        ]}
        value={kind}
        onChange={(v) => {
          setKind(v);
          setCategoryId('');
          setErr('');
        }}
      />
      <div className="spacer" />
      <div className="field">
        <div className="hstack" style={{ background: 'var(--fill-2)', borderRadius: 14, padding: '4px 16px' }}>
          <span style={{ fontSize: 28, fontWeight: 650, color: 'var(--label-2)' }}>{sym}</span>
          <input
            className="input big"
            style={{ background: 'transparent', padding: '12px 0', textAlign: 'left' }}
            inputMode="decimal"
            autoFocus={!editing}
            placeholder="0.00"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value.replace(/[^\d.,]/g, ''));
              setErr('');
            }}
          />
        </div>
      </div>

      <div className="field">
        <label>Category</label>
        <div className="grid-pick">
          {cats.map((c) => (
            <button
              key={c.id}
              type="button"
              className={c.id === (categoryId || cats[0]?.id) ? 'cat-pick active' : 'cat-pick'}
              onClick={() => setCategoryId(c.id)}
            >
              <span className="emoji">{c.icon}</span>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Account</label>
        <select className="input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {state.accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.icon} {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Date</label>
        <input className="input" type="date" value={date} max="2100-12-31" onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="field">
        <label>Note (optional)</label>
        <input className="input" placeholder="What was it for?" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}

      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        {editing ? 'Save changes' : 'Add transaction'}
      </button>
      {editing && (
        <>
          <div className="spacer" />
          <button className="btn danger" onClick={del}>
            <Icon name="trash" size={19} />
            Delete
          </button>
        </>
      )}
    </Sheet>
  );
}

export function TransferSheet({ open, onClose }: { open: boolean; onClose: () => void }): ReactNode {
  const { state, update, toast } = useStore();
  const [amount, setAmount] = useState('');
  const [fromId, setFromId] = useState(state.accounts[0]?.id ?? '');
  const [toId, setToId] = useState(state.accounts[1]?.id ?? state.accounts[0]?.id ?? '');
  const [date, setDate] = useState(todayStr());
  const [err, setErr] = useState('');

  const submit = (): void => {
    const amt = Number(amount.replace(',', '.'));
    if (!amt || amt <= 0) return setErr('Enter an amount greater than 0');
    if (fromId === toId) return setErr('Pick two different accounts');
    const t: Transfer = { id: uid(), amount: Math.round(amt * 100) / 100, fromId, toId, date };
    update((s) => ({ ...s, transfers: upsert(s.transfers, t) }));
    toast('Transfer recorded');
    setAmount('');
    onClose();
  };

  const swap = (): void => {
    setFromId(toId);
    setToId(fromId);
  };

  const opts = state.accounts.map((a) => (
    <option key={a.id} value={a.id}>
      {a.icon} {a.name}
    </option>
  ));

  return (
    <Sheet open={open} onClose={onClose} title="Transfer between accounts">
      <div className="field">
        <label>Amount</label>
        <input
          className="input big"
          inputMode="decimal"
          autoFocus
          placeholder="0.00"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value.replace(/[^\d.,]/g, ''));
            setErr('');
          }}
        />
      </div>
      <div className="field">
        <label>From</label>
        <select className="input" value={fromId} onChange={(e) => setFromId(e.target.value)}>
          {opts}
        </select>
      </div>
      <div style={{ display: 'grid', placeItems: 'center', margin: '-4px 0 8px' }}>
        <button className="icon-btn" onClick={swap} aria-label="Swap accounts">
          <Icon name="swap" />
        </button>
      </div>
      <div className="field">
        <label>To</label>
        <select className="input" value={toId} onChange={(e) => setToId(e.target.value)}>
          {opts}
        </select>
      </div>
      <div className="field">
        <label>Date</label>
        <input className="input" type="date" value={date} max="2100-12-31" onChange={(e) => setDate(e.target.value)} />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        Add transfer
      </button>
    </Sheet>
  );
}

export function AccountSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: { id: string; name: string; icon: string; color: string; type: 'cash' | 'bank' | 'credit'; opening: number } | null;
}): ReactNode {
  const { state, update, toast } = useStore();
  const [name, setName] = useState(editing?.name ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? '🏦');
  const [type, setType] = useState<'cash' | 'bank' | 'credit'>(editing?.type ?? 'bank');
  const [opening, setOpening] = useState(editing ? String(editing.opening) : '0');
  const [err, setErr] = useState('');
  const icons = ['🏦', '💵', '💳', '🐷', '📈', '💰', '🔐', '🪙'];

  const submit = (): void => {
    if (!name.trim()) return setErr('Give the account a name');
    const acc = {
      id: editing?.id ?? uid(),
      name: name.trim(),
      icon,
      color: editing?.color ?? ({ bank: '#007aff', cash: '#34c759', credit: '#ff2d55' }[type]),
      type,
      opening: Number(opening.replace(',', '.')) || 0,
    };
    update((s) => ({ ...s, accounts: upsert(s.accounts, acc) }));
    toast(editing ? 'Account updated' : 'Account added');
    onClose();
  };

  const del = (): void => {
    if (!editing) return;
    if (state.accounts.length <= 1) return setErr('Keep at least one account');
    if (state.transactions.some((t) => t.accountId === editing.id)) return setErr('Account has transactions — it can’t be deleted');
    update((s) => ({ ...s, accounts: removeById(s.accounts, editing.id) }));
    toast('Account deleted');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Edit account' : 'New account'}>
      <div className="field">
        <label>Name</label>
        <input className="input" autoFocus placeholder="e.g. Savings" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} />
      </div>
      <div className="field">
        <label>Icon</label>
        <div className="grid-pick" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))' }}>
          {icons.map((i) => (
            <button key={i} type="button" className={i === icon ? 'cat-pick active' : 'cat-pick'} onClick={() => setIcon(i)}>
              <span className="emoji">{i}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Type</label>
        <Segmented
          options={[
            { value: 'bank', label: 'Bank' },
            { value: 'cash', label: 'Cash' },
            { value: 'credit', label: 'Credit' },
          ]}
          value={type}
          onChange={setType}
        />
      </div>
      <div className="field">
        <label>Opening balance</label>
        <input className="input" inputMode="decimal" value={opening} onChange={(e) => setOpening(e.target.value.replace(/[^\d.,-]/g, ''))} />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        {editing ? 'Save' : 'Add account'}
      </button>
      {editing && (
        <>
          <div className="spacer" />
          <button className="btn danger" onClick={del}>
            <Icon name="trash" size={19} />
            Delete account
          </button>
        </>
      )}
    </Sheet>
  );
}

export function GoalSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: { id: string; name: string; icon: string; color: string; target: number; deadline?: string; contributions: { id: string; date: string; amount: number }[] } | null;
}): ReactNode {
  const { update, toast } = useStore();
  const [name, setName] = useState(editing?.name ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? '🎯');
  const [target, setTarget] = useState(editing ? String(editing.target) : '');
  const [deadline, setDeadline] = useState(editing?.deadline ?? '');
  const [err, setErr] = useState('');
  const icons = ['🎯', '🌴', '💻', '🚗', '🏠', '🎓', '💍', '🎁', '📱', '🎸'];

  const submit = (): void => {
    if (!name.trim()) return setErr('Give the goal a name');
    const tgt = Number(target.replace(',', '.'));
    if (!tgt || tgt <= 0) return setErr('Enter a target amount');
    update((s) => ({
      ...s,
      goals: upsert(s.goals, {
        id: editing?.id ?? uid(),
        name: name.trim(),
        icon,
        color: editing?.color ?? '#0a84ff',
        target: Math.round(tgt * 100) / 100,
        deadline: deadline || undefined,
        contributions: editing?.contributions ?? [],
      }),
    }));
    toast(editing ? 'Goal updated' : 'Goal created');
    onClose();
  };

  const del = (): void => {
    if (!editing) return;
    update((s) => ({ ...s, goals: removeById(s.goals, editing.id) }));
    toast('Goal deleted');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Edit goal' : 'New savings goal'}>
      <div className="field">
        <label>Name</label>
        <input className="input" autoFocus placeholder="e.g. New camera" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} />
      </div>
      <div className="field">
        <label>Icon</label>
        <div className="grid-pick" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(52px, 1fr))' }}>
          {icons.map((i) => (
            <button key={i} type="button" className={i === icon ? 'cat-pick active' : 'cat-pick'} onClick={() => setIcon(i)}>
              <span className="emoji">{i}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Target amount</label>
        <input className="input" inputMode="decimal" placeholder="0.00" value={target} onChange={(e) => { setTarget(e.target.value.replace(/[^\d.,]/g, '')); setErr(''); }} />
      </div>
      <div className="field">
        <label>Deadline (optional)</label>
        <input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        {editing ? 'Save' : 'Create goal'}
      </button>
      {editing && (
        <>
          <div className="spacer" />
          <button className="btn danger" onClick={del}>
            <Icon name="trash" size={19} />
            Delete goal
          </button>
        </>
      )}
    </Sheet>
  );
}

export function ContributeSheet({
  open,
  onClose,
  goalId,
}: {
  open: boolean;
  onClose: () => void;
  goalId: string | null;
}): ReactNode {
  const { state, update, toast } = useStore();
  const goal = state.goals.find((g) => g.id === goalId);
  const [amount, setAmount] = useState('');
  const [err, setErr] = useState('');

  const submit = (): void => {
    const amt = Number(amount.replace(',', '.'));
    if (!amt || amt <= 0) return setErr('Enter an amount greater than 0');
    if (!goal) return;
    update((s) => ({
      ...s,
      goals: s.goals.map((g) =>
        g.id === goal.id
          ? { ...g, contributions: [{ id: uid(), date: todayStr(), amount: Math.round(amt * 100) / 100 }, ...g.contributions] }
          : g,
      ),
    }));
    toast(`Added to ${goal.name}`);
    setAmount('');
    setErr('');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={goal ? `Add to ${goal.name}` : 'Contribute'}>
      {goal && (
        <div className="hstack" style={{ justifyContent: 'center', marginBottom: 14 }}>
          <IconTile icon={goal.icon} color={goal.color} size={44} />
        </div>
      )}
      <div className="field">
        <input
          className="input big"
          inputMode="decimal"
          autoFocus
          placeholder="0.00"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value.replace(/[^\d.,]/g, ''));
            setErr('');
          }}
        />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        Add money
      </button>
    </Sheet>
  );
}

export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
}): ReactNode {
  return (
    <Sheet open={open} onClose={onClose} center>
      <div className="sheet-title" style={{ marginBottom: 6 }}>{title}</div>
      <p className="muted small" style={{ textAlign: 'center', margin: '0 0 18px', lineHeight: 1.45 }}>{message}</p>
      <button
        className="btn"
        style={{ background: 'var(--red)' }}
        onClick={() => {
          onConfirm();
          onClose();
        }}
      >
        {confirmLabel}
      </button>
      <div className="spacer" />
      <button className="btn secondary" onClick={onClose}>Cancel</button>
    </Sheet>
  );
}


