export type TxKind = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  kind: TxKind;
  budget: number; // monthly budget, 0 = no budget
}

export interface Account {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'cash' | 'bank' | 'credit';
  opening: number; // opening balance
}

export interface Transaction {
  id: string;
  kind: TxKind;
  amount: number;
  categoryId: string;
  accountId: string;
  date: string; // YYYY-MM-DD
  note?: string;
  recurringId?: string;
}

export interface Transfer {
  id: string;
  amount: number;
  fromId: string;
  toId: string;
  date: string;
  note?: string;
}

export type Freq = 'weekly' | 'monthly' | 'yearly';

export interface Recurring {
  id: string;
  kind: TxKind;
  amount: number;
  categoryId: string;
  accountId: string;
  freq: Freq;
  dayOfMonth: number; // 1-28 (clamped)
  startDate: string;
  endDate?: string;
  note?: string;
}

export interface Contribution {
  id: string;
  date: string;
  amount: number;
}

export interface Goal {
  id: string;
  name: string;
  icon: string;
  color: string;
  target: number;
  deadline?: string; // YYYY-MM-DD
  contributions: Contribution[];
}

export interface Settings {
  currency: string;
  locale: string;
  theme: 'auto' | 'light' | 'dark';
  monthlyBudget: number;
  monthStartDay: number;
}

export interface State {
  transactions: Transaction[];
  transfers: Transfer[];
  categories: Category[];
  accounts: Account[];
  recurring: Recurring[];
  goals: Goal[];
  settings: Settings;
}
