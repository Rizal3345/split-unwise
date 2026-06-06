import { supabase } from './supabase';
import { Expense, Settlement, Group } from '../types';

const STORAGE_KEYS = {
  GROUPS: 'split_unwise_groups',
  CURRENT_GROUP_CODE: 'split_unwise_current_group_code',
  GUEST_NAME: 'split_unwise_guest_name',
};

// Default groups to provide an initial interactive playground
const INITIAL_DEMO_GROUPS: Record<string, Group> = {
  'BALI-82': {
    code: 'BALI-82',
    name: 'Liburan Bali',
    creator: 'Anda',
    members: ['Anda', 'Budi', 'Siti'],
    expenses: [
      {
        id: 'demo-1',
        title: 'Sewa Villa Seminyak',
        amount: 3000000,
        paidBy: 'Anda',
        category: 'other',
        participants: ['Anda', 'Budi', 'Siti'],
        date: new Date().toLocaleDateString('id-ID'),
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'demo-2',
        title: 'Makan Malam Seafood Jimbaran',
        amount: 600000,
        paidBy: 'Budi',
        category: 'food',
        participants: ['Anda', 'Budi', 'Siti'],
        date: new Date().toLocaleDateString('id-ID'),
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
    ],
    created_at: new Date().toISOString(),
    walletBalance: 0,
    withdrawnTotal: 0,
    isCollectionActive: false,
  },
};

export const splitBillService = {
  /**
   * Fetch all room sessions from LocalStorage cache
   */
  getGroupsLocal(): Record<string, Group> {
    const stored = localStorage.getItem(STORAGE_KEYS.GROUPS);
    if (!stored) {
      localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(INITIAL_DEMO_GROUPS));
      return INITIAL_DEMO_GROUPS;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return INITIAL_DEMO_GROUPS;
    }
  },

  /**
   * Save groups to LocalStorage cache
   */
  saveGroupsLocal(groups: Record<string, Group>): void {
    localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify(groups));
  },

  /**
   * Get a specific room session by code (Supabase + Local fallback)
   */
  async getGroup(code: string): Promise<Group | null> {
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return null;

    // 1. Try Supabase first
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .eq('code', cleanCode)
        .maybeSingle();

      if (!error && data) {
        let parsedExpenses: Expense[] = [];
        if (data.expenses) {
          parsedExpenses = typeof data.expenses === 'string' 
            ? JSON.parse(data.expenses) 
            : data.expenses;
        }

        const group: Group = {
          code: data.code,
          name: data.name,
          creator: data.creator,
          members: data.members || [],
          expenses: parsedExpenses,
          created_at: data.created_at,
          walletBalance: Number(data.wallet_balance) || 0,
          withdrawnTotal: Number(data.withdrawn_total) || 0,
          isCollectionActive: Boolean(data.is_collection_active),
        };

        // Cache locally
        const groups = this.getGroupsLocal();
        groups[cleanCode] = group;
        this.saveGroupsLocal(groups);

        return group;
      } else if (error) {
        console.warn('Supabase fetch group error:', error.message);
      }
    } catch (e) {
      console.warn('Supabase offline or table missing, using local storage:', e);
    }

    // 2. Fallback to LocalStorage
    const groups = this.getGroupsLocal();
    return groups[cleanCode] || null;
  },

  /**
   * Create a new room session (Supabase + LocalStorage)
   */
  async createGroup(groupName: string, creatorName: string): Promise<Group> {
    const groups = this.getGroupsLocal();
    
    // Generate a unique 6-character room code (e.g. BALI-82, TRIP-XZ)
    const prefix = groupName.replace(/[^a-zA-Z]/g, '').substring(0, 4).toUpperCase() || 'ROOM';
    const num = Math.floor(10 + Math.random() * 90);
    let code = `${prefix}-${num}`;
    
    let attempts = 0;
    while ((groups[code] || await this.groupExistsInSupabase(code)) && attempts < 100) {
      code = `${prefix}-${Math.floor(10 + Math.random() * 90)}`;
      attempts++;
    }

    const creatorTrimmed = creatorName.trim() || 'Anda';

    const newGroup: Group = {
      code,
      name: groupName.trim(),
      creator: creatorTrimmed,
      members: [creatorTrimmed],
      expenses: [],
      created_at: new Date().toISOString(),
      walletBalance: 0,
      withdrawnTotal: 0,
      isCollectionActive: false,
    };

    // Save locally
    groups[code] = newGroup;
    this.saveGroupsLocal(groups);
    localStorage.setItem(STORAGE_KEYS.CURRENT_GROUP_CODE, code);
    localStorage.setItem(STORAGE_KEYS.GUEST_NAME, creatorTrimmed);

    // Save to Supabase
    try {
      await supabase
        .from('groups')
        .insert({
          code,
          name: newGroup.name,
          creator: newGroup.creator,
          members: newGroup.members,
          expenses: newGroup.expenses,
          wallet_balance: 0,
          withdrawn_total: 0,
          is_collection_active: false,
        });
    } catch (e) {
      console.warn('Failed to insert group in Supabase:', e);
    }

    return newGroup;
  },

  /**
   * Check if a group exists in Supabase
   */
  async groupExistsInSupabase(code: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('code')
        .eq('code', code.toUpperCase())
        .maybeSingle();
      return !error && data !== null;
    } catch {
      return false;
    }
  },

  /**
   * Join an existing room session by code (Supabase + LocalStorage)
   */
  async joinGroup(code: string, memberName: string): Promise<Group | null> {
    const cleanCode = code.trim().toUpperCase();
    const group = await this.getGroup(cleanCode);

    if (!group) return null;

    const memberTrimmed = memberName.trim();
    if (memberTrimmed && !group.members.includes(memberTrimmed)) {
      group.members.push(memberTrimmed);
    }

    // Save locally
    const groups = this.getGroupsLocal();
    groups[cleanCode] = group;
    this.saveGroupsLocal(groups);
    localStorage.setItem(STORAGE_KEYS.CURRENT_GROUP_CODE, cleanCode);
    localStorage.setItem(STORAGE_KEYS.GUEST_NAME, memberTrimmed);

    // Sync update to Supabase
    try {
      await supabase
        .from('groups')
        .update({
          members: group.members,
        })
        .eq('code', cleanCode);
    } catch (e) {
      console.warn('Failed to update group members in Supabase:', e);
    }

    return group;
  },

  /**
   * Get active group code from local storage
   */
  getCurrentGroupCode(): string | null {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_GROUP_CODE);
  },

  /**
   * Set active group code
   */
  setCurrentGroupCode(code: string | null): void {
    if (code) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_GROUP_CODE, code);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_GROUP_CODE);
    }
  },

  /**
   * Disband a group permanently (Supabase + LocalStorage)
   */
  async disbandGroup(code: string): Promise<boolean> {
    const groups = this.getGroupsLocal();
    const cleanCode = code.toUpperCase();

    if (groups[cleanCode]) {
      delete groups[cleanCode];
      this.saveGroupsLocal(groups);
      
      const currentCode = this.getCurrentGroupCode();
      if (currentCode === cleanCode) {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_GROUP_CODE);
      }

      // Delete from Supabase
      try {
        await supabase
          .from('groups')
          .delete()
          .eq('code', cleanCode);
      } catch (e) {
        console.warn('Failed to delete group from Supabase:', e);
      }

      return true;
    }
    return false;
  },

  // -------------------------------------------------------------
  // LEADER WALLET OPERATIONS
  // -------------------------------------------------------------
  async triggerCollection(code: string, active: boolean): Promise<Group | null> {
    const group = await this.getGroup(code);
    if (!group) return null;

    group.isCollectionActive = active;

    const groups = this.getGroupsLocal();
    groups[code] = group;
    this.saveGroupsLocal(groups);

    try {
      await supabase
        .from('groups')
        .update({ is_collection_active: active })
        .eq('code', code);
    } catch (e) {
      console.warn('Failed to sync collection status in Supabase:', e);
    }

    return group;
  },

  async addFundsToWallet(code: string, amount: number): Promise<Group | null> {
    const group = await this.getGroup(code);
    if (!group) return null;

    const currentBalance = group.walletBalance || 0;
    group.walletBalance = currentBalance + amount;

    const groups = this.getGroupsLocal();
    groups[code] = group;
    this.saveGroupsLocal(groups);

    try {
      await supabase
        .from('groups')
        .update({ wallet_balance: group.walletBalance })
        .eq('code', code);
    } catch (e) {
      console.warn('Failed to add funds in Supabase:', e);
    }

    return group;
  },

  async withdrawFunds(code: string, amount: number): Promise<Group | null> {
    const group = await this.getGroup(code);
    if (!group) return null;

    const currentBalance = group.walletBalance || 0;
    const currentWithdrawn = group.withdrawnTotal || 0;

    if (amount > currentBalance) throw new Error('Saldo tidak mencukupi untuk penarikan.');

    group.walletBalance = currentBalance - amount;
    group.withdrawnTotal = currentWithdrawn + amount;

    // Save locally
    const groups = this.getGroupsLocal();
    groups[code] = group;
    this.saveGroupsLocal(groups);

    // Record the withdrawal transaction in the expense log
    const withdrawalExpense: Expense = {
      id: 'withdraw-' + Math.random().toString(36).substring(2, 9),
      title: `Penarikan Dana ke Rekening`,
      amount: amount,
      paidBy: group.creator, // Withdrawal is initiated by the leader
      category: 'other',
      participants: [group.creator],
      date: new Date().toLocaleDateString('id-ID'),
      created_at: new Date().toISOString()
    };
    group.expenses.unshift(withdrawalExpense);
    this.saveGroupsLocal(groups);

    try {
      await supabase
        .from('groups')
        .update({
          wallet_balance: group.walletBalance,
          withdrawn_total: group.withdrawnTotal,
          expenses: group.expenses
        })
        .eq('code', code);
    } catch (e) {
      console.warn('Failed to update withdraw details in Supabase:', e);
    }

    return group;
  },

  // -------------------------------------------------------------
  // ISOLATED GROUP OPERATIONS
  // -------------------------------------------------------------

  async getExpenses(user: any, groupCode?: string): Promise<Expense[]> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) return [];
    
    const group = await this.getGroup(code);
    return group ? group.expenses : [];
  },

  async addExpense(
    user: any,
    expenseData: Omit<Expense, 'id' | 'created_at'>,
    groupCode?: string
  ): Promise<Expense> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) throw new Error('No active group code');

    const newExpense: Expense = {
      ...expenseData,
      id: Math.random().toString(36).substring(2, 9),
      created_at: new Date().toISOString(),
      date: expenseData.date || new Date().toLocaleDateString('id-ID'),
    };

    const group = await this.getGroup(code);
    if (group) {
      group.expenses.unshift(newExpense);
      
      // Save locally
      const groups = this.getGroupsLocal();
      groups[code] = group;
      this.saveGroupsLocal(groups);

      // Sync update to Supabase
      try {
        await supabase
          .from('groups')
          .update({
            expenses: group.expenses,
          })
          .eq('code', code);
      } catch (e) {
        console.warn('Failed to sync expense in Supabase:', e);
      }
    }

    return newExpense;
  },

  async deleteExpense(user: any, id: string, groupCode?: string): Promise<boolean> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) return false;

    const group = await this.getGroup(code);
    if (group) {
      group.expenses = group.expenses.filter((e) => e.id !== id);
      
      // Save locally
      const groups = this.getGroupsLocal();
      groups[code] = group;
      this.saveGroupsLocal(groups);

      // Sync update to Supabase
      try {
        await supabase
          .from('groups')
          .update({
            expenses: group.expenses,
          })
          .eq('code', code);
      } catch (e) {
        console.warn('Failed to sync deleted expense in Supabase:', e);
      }
      return true;
    }
    return false;
  },

  async getMembers(user: any, groupCode?: string): Promise<string[]> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) return [];

    const group = await this.getGroup(code);
    return group ? group.members : [];
  },

  async addMember(user: any, name: string, groupCode?: string): Promise<string[]> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) return [];

    const nameTrimmed = name.trim();
    if (!nameTrimmed) return this.getMembers(user, code);

    const group = await this.getGroup(code);
    if (group) {
      if (!group.members.includes(nameTrimmed)) {
        group.members.push(nameTrimmed);
        
        // Save locally
        const groups = this.getGroupsLocal();
        groups[code] = group;
        this.saveGroupsLocal(groups);

        // Sync update to Supabase
        try {
          await supabase
            .from('groups')
            .update({
              members: group.members,
            })
            .eq('code', code);
        } catch (e) {
          console.warn('Failed to sync member addition in Supabase:', e);
        }
      }
      return group.members;
    }
    return [];
  },

  async deleteMember(user: any, name: string, groupCode?: string): Promise<string[]> {
    const code = groupCode || this.getCurrentGroupCode();
    if (!code) return [];

    const group = await this.getGroup(code);
    if (group) {
      group.members = group.members.filter((m) => m !== name);
      
      // Save locally
      const groups = this.getGroupsLocal();
      groups[code] = group;
      this.saveGroupsLocal(groups);

      // Sync update to Supabase
      try {
        await supabase
          .from('groups')
          .update({
            members: group.members,
          })
          .eq('code', code);
      } catch (e) {
        console.warn('Failed to sync member deletion in Supabase:', e);
      }
      return group.members;
    }
    return [];
  },

  /**
   * Calculates dynamic balances for all members in a group
   */
  calculateBalances(
    expenses: Expense[],
    members: string[],
    activeUser: string,
    isCollectionActive: boolean = false,
    leaderName: string = ''
  ) {
    const netBalances: Record<string, number> = {};
    members.forEach((m) => (netBalances[m] = 0));

    let totalExpense = 0;

    expenses.forEach((expense) => {
      // Don't count "Transfer: " payments or "Penarikan Dana" in the group purchase totals
      if (!expense.title.startsWith('Transfer:') && !expense.title.startsWith('Penarikan')) {
        totalExpense += expense.amount;
      }

      const payer = expense.paidBy;
      const participants = expense.participants && expense.participants.length > 0
        ? expense.participants
        : members;

      if (members.includes(payer)) {
        netBalances[payer] += expense.amount;
      }

      const share = expense.amount / participants.length;
      participants.forEach((p) => {
        if (members.includes(p)) {
          netBalances[p] -= share;
        }
      });
    });

    // Determine settlements
    let settlements: Settlement[] = [];
    if (isCollectionActive && leaderName) {
      // Direct Collection Mode: members who owe pay directly to the leader.
      // Creditor members (who paid more) will be reimbursed by the leader.
      members.forEach((m) => {
        const bal = netBalances[m] || 0;
        if (m !== leaderName) {
          if (bal < 0) {
            // Member owes the Leader
            settlements.push({
              id: `settle-collect-${m}-${leaderName}-${Math.random().toString(36).substring(2, 5)}`,
              from: m,
              to: leaderName,
              amount: Math.round(Math.abs(bal)),
              status: 'pending',
            });
          } else if (bal > 0) {
            // Leader reimburses the Member
            settlements.push({
              id: `settle-refund-${leaderName}-${m}-${Math.random().toString(36).substring(2, 5)}`,
              from: leaderName,
              to: m,
              amount: Math.round(bal),
              status: 'pending',
            });
          }
        }
      });
    } else {
      // Standard transaction minimization
      settlements = this.minimizeDebts(netBalances);
    }
    
    let piutang = 0; // Total activeUser is owed
    let hutang = 0;  // Total activeUser owes

    settlements.forEach((s) => {
      if (s.to === activeUser) {
        piutang += s.amount;
      } else if (s.from === activeUser) {
        hutang += s.amount;
      }
    });

    const balance = netBalances[activeUser] || 0;

    return {
      totalExpense,
      balance,
      piutang,
      hutang,
      netBalances,
      settlements,
    };
  },

  minimizeDebts(netBalances: Record<string, number>): Settlement[] {
    const settlements: Settlement[] = [];

    const participants = Object.keys(netBalances)
      .map((name) => ({ name, balance: netBalances[name] }))
      .filter((p) => Math.abs(p.balance) > 0.5);

    const debtors = participants.filter((p) => p.balance < 0);
    const creditors = participants.filter((p) => p.balance > 0);

    debtors.sort((a, b) => a.balance - b.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i];
      const creditor = creditors[j];

      const amountToSettle = Math.min(-debtor.balance, creditor.balance);

      settlements.push({
        id: `settle-${debtor.name}-${creditor.name}-${Math.random().toString(36).substring(2, 5)}`,
        from: debtor.name,
        to: creditor.name,
        amount: Math.round(amountToSettle),
        status: 'pending',
      });

      debtor.balance += amountToSettle;
      creditor.balance -= amountToSettle;

      if (Math.abs(debtor.balance) < 0.5) {
        i++;
      }
      if (Math.abs(creditor.balance) < 0.5) {
        j++;
      }
    }

    return settlements;
  },
};
