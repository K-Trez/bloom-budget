import type { ReactNode } from 'react';
import { useState } from 'react';
import type { Category, Freq, Recurring } from '../types';
import { Sheet, Segmented, Icon } from '../ui';
import { todayStr, uid, upsert, removeById, useStore } from '../store';

export function CategorySheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Category | null;
}): ReactNode {
  const { state, update, toast } = useStore();
  const [name, setName] = useState(editing?.name ?? '');
  const [icon, setIcon] = useState(editing?.icon ?? '🛒');
  const [color, setColor] = useState(editing?.color ?? '#007aff');
  const [kind, setKind] = useState<'expense' | 'income'>(editing?.kind ?? 'expense');
  const [budget, setBudget] = useState(editing ? String(editing.budget) : '');
  const [err, setErr] = useState('');

  const icons = ['🛒', '🍔', '🚕', '🛍️', '🎬', '🏥', '💡', '🏠', '✈️', '🐱', '☕️', '📚', '💇', '⚙️', '🎁', '💼', '💰', '📈'];
  const colors = ['#007aff', '#34c759', '#ff9f0a', '#ff2d55', '#af52de', '#5e5ce6', '#30b0c7', '#ff3b30', '#a2845e', '#8e8e93'];

  const submit = (): void => {
    if (!name.trim()) return setErr('Give the category a name');
    update((s) => ({
      ...s,
      categories: upsert(s.categories, {
        id: editing?.id ?? uid(),
        name: name.trim(),
        icon,
        color,
        kind,
        budget: Math.max(0, Number(budget.replace(',', '.')) || 0),
      }),
    }));
    toast(editing ? 'Category updated' : 'Category added');
    onClose();
  };

  const del = (): void => {
    if (!editing) return;
    const used = state.transactions.some((t) => t.categoryId === editing.id);
    if (used) return setErr('Category has transactions — it can’t be deleted');
    update((s) => ({ ...s, categories: removeById(s.categories, editing.id) }));
    toast('Category deleted');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Edit category' : 'New category'}>
      <div className="field">
        <label>Name</label>
        <input className="input" autoFocus placeholder="e.g. Pets" value={name} onChange={(e) => { setName(e.target.value); setErr(''); }} />
      </div>
      <div className="field">
        <label>Kind</label>
        <Segmented
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
          value={kind}
          onChange={setKind}
        />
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
        <label>Color</label>
        <div className="grid-pick" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(44px, 1fr))' }}>
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{
                height: 38,
                borderRadius: 10,
                background: c,
                boxShadow: c === color ? `0 0 0 3px var(--card), 0 0 0 5.5px ${c}` : 'none',
                transition: 'box-shadow .15s',
              }}
              aria-label={c}
            />
          ))}
        </div>
      </div>
      <div className="field">
        <label>Monthly budget (0 = none)</label>
        <input className="input" inputMode="decimal" placeholder="0" value={budget} onChange={(e) => setBudget(e.target.value.replace(/[^\d.,]/g, ''))} />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        {editing ? 'Save' : 'Add category'}
      </button>
      {editing && (
        <>
          <div className="spacer" />
          <button className="btn danger" onClick={del}>
            <Icon name="trash" size={19} />
            Delete category
          </button>
        </>
      )}
    </Sheet>
  );
}

export function RecurringSheet({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Recurring | null;
}): ReactNode {
  const { state, update, toast } = useStore();
  const [kind, setKind] = useState<'expense' | 'income'>(editing?.kind ?? 'expense');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [categoryId, setCategoryId] = useState(editing?.categoryId ?? '');
  const [accountId, setAccountId] = useState(editing?.accountId ?? state.accounts[0]?.id ?? '');
  const [freq, setFreq] = useState<Freq>(editing?.freq ?? 'monthly');
  const [dayOfMonth, setDayOfMonth] = useState(editing?.dayOfMonth ?? 1);
  const [startDate, setStartDate] = useState(editing?.startDate ?? todayStr());
  const [note, setNote] = useState(editing?.note ?? '');
  const [err, setErr] = useState('');

  const cats = state.categories.filter((c) => c.kind === kind);
  const catId = cats.some((c) => c.id === categoryId) ? categoryId : cats[0]?.id ?? '';

  const submit = (): void => {
    const amt = Number(amount.replace(',', '.'));
    if (!amt || amt <= 0) return setErr('Enter an amount greater than 0');
    if (!catId) return setErr('No category available');
    if (!accountId) return setErr('No account available');
    const rec: Recurring = {
      id: editing?.id ?? uid(),
      kind,
      amount: Math.round(amt * 100) / 100,
      categoryId: catId,
      accountId,
      freq,
      dayOfMonth: Math.min(28, Math.max(1, dayOfMonth)),
      startDate,
      note: note.trim() || undefined,
    };
    update((s) => {
      // remove any previously posted future transactions when editing the series
      let transactions = s.transactions;
      if (editing) {
        const futureCutoff = todayStr();
        transactions = transactions.filter((t) => !(t.recurringId === editing.id && t.date >= futureCutoff));
      }
      return { ...s, recurring: upsert(s.recurring, rec), transactions };
    });
    toast(editing ? 'Recurring updated' : 'Recurring added');
    onClose();
  };

  const del = (): void => {
    if (!editing) return;
    update((s) => ({
      ...s,
      recurring: removeById(s.recurring, editing.id),
      transactions: s.transactions.filter((t) => t.recurringId !== editing.id),
    }));
    toast('Recurring deleted');
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={editing ? 'Edit recurring' : 'New recurring item'}>
      <Segmented
        options={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' },
        ]}
        value={kind}
        onChange={(v) => { setKind(v); setCategoryId(''); }}
      />
      <div className="spacer" />
      <div className="field">
        <label>Amount</label>
        <input
          className="input big"
          inputMode="decimal"
          autoFocus
          placeholder="0.00"
          value={amount}
          onChange={(e) => { setAmount(e.target.value.replace(/[^\d.,]/g, '')); setErr(''); }}
        />
      </div>
      <div className="field">
        <label>Category</label>
        <select className="input" value={catId} onChange={(e) => setCategoryId(e.target.value)}>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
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
        <label>Repeats</label>
        <Segmented
          options={[
            { value: 'weekly', label: 'Weekly' },
            { value: 'monthly', label: 'Monthly' },
            { value: 'yearly', label: 'Yearly' },
          ]}
          value={freq}
          onChange={setFreq}
        />
      </div>
      {freq !== 'weekly' && (
        <div className="field">
          <label>Day of month</label>
          <input
            className="input"
            type="number"
            min={1}
            max={28}
            value={dayOfMonth}
            onChange={(e) => setDayOfMonth(Number(e.target.value) || 1)}
          />
        </div>
      )}
      <div className="field">
        <label>Starts</label>
        <input className="input" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </div>
      <div className="field">
        <label>Note (optional)</label>
        <input className="input" placeholder="e.g. Netflix" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
      {err && <div className="small neg" style={{ margin: '0 4px 10px' }}>{err}</div>}
      <button className="btn" onClick={submit}>
        <Icon name="check" size={19} />
        {editing ? 'Save' : 'Add recurring'}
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
