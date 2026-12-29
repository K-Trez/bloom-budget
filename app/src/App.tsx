import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import type { Account, Category, Goal, Recurring, Transaction, Transfer } from './types';
import { StoreProvider, blankState, removeById, useStore } from './store';
import { Icon } from './ui';
import { Home } from './screens/Home';
import { Activity } from './screens/Activity';
import { Insights } from './screens/Insights';
import { Accounts } from './screens/Accounts';
import { Settings } from './screens/Settings';
import { TxSheet, TransferSheet, AccountSheet, GoalSheet, ContributeSheet, ConfirmSheet } from './components/Forms';
import { CategorySheet, RecurringSheet } from './components/Manage';

type Tab = 'home' | 'activity' | 'insights' | 'accounts' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'activity', label: 'Activity', icon: 'activity' },
  { id: 'insights', label: 'Insights', icon: 'insights' },
  { id: 'accounts', label: 'Accounts', icon: 'wallet' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
];

export default function App(): ReactElement {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell(): ReactElement {
  const { state, update, toast, toastMsg } = useStore();
  const [tab, setTab] = useState<Tab>('home');

  // sheets: null = closed
  const [tx, setTx] = useState<{ open: boolean; editing: Transaction | null }>({ open: false, editing: null });
  const [transfer, setTransfer] = useState<{ open: boolean; editing: Transfer | null }>({ open: false, editing: null });
  const [account, setAccount] = useState<{ open: boolean; editing: Account | null }>({ open: false, editing: null });
  const [goal, setGoal] = useState<{ open: boolean; editing: Goal | null }>({ open: false, editing: null });
  const [contribute, setContribute] = useState<string | null>(null);
  const [category, setCategory] = useState<{ open: boolean; editing: Category | null }>({ open: false, editing: null });
  const [recurring, setRecurring] = useState<{ open: boolean; editing: Recurring | null }>({ open: false, editing: null });
  const [confirmErase, setConfirmErase] = useState(false);
  const [deleteTransfer, setDeleteTransfer] = useState<Transfer | null>(null);

  // theme
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (): void => {
      const dark = state.settings.theme === 'dark' || (state.settings.theme === 'auto' && mq.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.settings.theme]);

  // scroll to top when switching tabs
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  const showFab = tab === 'home' || tab === 'activity';

  return (
    <>
      {tab === 'home' && <Home onOpenTx={(t) => setTx({ open: true, editing: t })} onSeeAll={() => setTab('activity')} />}
      {tab === 'activity' && (
        <Activity
          onOpenTx={(t) => setTx({ open: true, editing: t })}
          onOpenTransfer={(tr) => setDeleteTransfer(tr)}
        />
      )}
      {tab === 'insights' && <Insights />}
      {tab === 'accounts' && (
        <Accounts
          onOpenAccount={(a) => setAccount({ open: true, editing: a })}
          onAddAccount={() => setAccount({ open: true, editing: null })}
          onTransfer={() => setTransfer({ open: true, editing: null })}
          onOpenGoal={(g) => setGoal({ open: true, editing: g })}
          onContribute={(g) => setContribute(g.id)}
          onAddGoal={() => setGoal({ open: true, editing: null })}
        />
      )}
      {tab === 'settings' && (
        <Settings
          onEditCategory={(c) => setCategory({ open: true, editing: c })}
          onAddCategory={() => setCategory({ open: true, editing: null })}
          onEditRecurring={(r) => setRecurring({ open: true, editing: r })}
          onAddRecurring={() => setRecurring({ open: true, editing: null })}
          onErase={() => setConfirmErase(true)}
        />
      )}

      {showFab && (
        <button className="fab" onClick={() => setTx({ open: true, editing: null })} aria-label="Add transaction">
          <Icon name="plus" />
        </button>
      )}

      {/* tab bar */}
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <Icon name={t.icon} />
            {t.label}
          </button>
        ))}
      </nav>

      {/* sheets */}
      {tx.open && (
        <TxSheet
          key={tx.editing?.id ?? 'new'}
          open
          editing={tx.editing}
          onClose={() => setTx({ open: false, editing: null })}
        />
      )}
      {transfer.open && <TransferSheet open onClose={() => setTransfer({ open: false, editing: null })} />}
      {account.open && (
        <AccountSheet
          key={account.editing?.id ?? 'new'}
          open
          editing={account.editing}
          onClose={() => setAccount({ open: false, editing: null })}
        />
      )}
      {goal.open && (
        <GoalSheet
          key={goal.editing?.id ?? 'new'}
          open
          editing={goal.editing}
          onClose={() => setGoal({ open: false, editing: null })}
        />
      )}
      {contribute && <ContributeSheet key={contribute} open goalId={contribute} onClose={() => setContribute(null)} />}
      {category.open && (
        <CategorySheet
          key={category.editing?.id ?? 'new'}
          open
          editing={category.editing}
          onClose={() => setCategory({ open: false, editing: null })}
        />
      )}
      {recurring.open && (
        <RecurringSheet
          key={recurring.editing?.id ?? 'new'}
          open
          editing={recurring.editing}
          onClose={() => setRecurring({ open: false, editing: null })}
        />
      )}

      <ConfirmSheet
        open={confirmErase}
        onClose={() => setConfirmErase(false)}
        onConfirm={() => {
          update(() => blankState());
          toast('All data erased');
          setTab('home');
        }}
        title="Erase everything?"
        message="This permanently deletes all transactions, accounts, goals and settings on this device. This can’t be undone."
        confirmLabel="Erase all data"
      />

      <ConfirmSheet
        open={deleteTransfer !== null}
        onClose={() => setDeleteTransfer(null)}
        onConfirm={() => {
          if (!deleteTransfer) return;
          update((s) => ({ ...s, transfers: removeById(s.transfers, deleteTransfer.id) }));
          toast('Transfer deleted');
        }}
        title="Delete transfer?"
        message={`The transfer of ${deleteTransfer ? deleteTransfer.amount.toFixed(2) : ''} will be removed. Accounts balances will be adjusted.`}
        confirmLabel="Delete"
      />

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </>
  );
}
