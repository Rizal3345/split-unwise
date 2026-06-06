export type Screen = 'landing' | 'dashboard' | 'summary' | 'join';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paidBy: string;
  date?: string;
  category: 'food' | 'transport' | 'entertainment' | 'shopping' | 'other';
  created_at?: string;
  participants: string[]; // List of names participating in the split
}

export interface Settlement {
  from: string;
  to: string;
  amount: number;
  id: string;
  status: 'pending' | 'settled';
}

export interface GroupMember {
  id: string;
  name: string;
  created_at?: string;
}

export interface Group {
  code: string;
  name: string;
  creator: string;
  members: string[];
  expenses: Expense[];
  created_at?: string;
  walletBalance?: number;      // Accumulated group funds for the leader
  withdrawnTotal?: number;     // Total funds withdrawn by the leader
  isCollectionActive?: boolean; // Is centralized billing active
}
