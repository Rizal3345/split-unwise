/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap, Users, QrCode, ReceiptText, UserCircle, Wallet,
  ArrowDown, ArrowUp, Utensils, Car, PlaySquare, ShoppingBasket,
  Plus, Home, Plane, UserPlus, Share, ArrowRight, CircleCheck,
  Sun, Moon, Trash2, PlusCircle, X, Sparkles, Info, Copy,
  CreditCard, Smartphone, Building2, LogOut, Hash, ChevronDown,
  CheckCircle2, AlertCircle, Loader2, ShieldCheck, Landmark
} from 'lucide-react';
import { Screen, Expense, Settlement, Group } from './types';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { User } from '@supabase/supabase-js';
import { splitBillService } from './lib/splitBillService';
import { translations, Lang } from './lib/translations';

/* =========================================================
   TYPES
========================================================= */
type AppModal = 'none' | 'addExpense' | 'qrCode' | 'midtrans' | 'joinGroup' | 'createGroup' | 'withdraw';

/* =========================================================
   HELPERS
========================================================= */
function generateQRUrl(groupCode: string) {
  return `${window.location.origin}${window.location.pathname}?join=${groupCode}`;
}

function getAvatarBg(name: string) {
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const colors = ['bg-blue-500','bg-emerald-500','bg-orange-500','bg-indigo-500','bg-pink-500','bg-purple-500','bg-teal-500'];
  return colors[hash % colors.length];
}

/* =========================================================
   AUTHPAGE (Sign In & Sign Up - FORCED LOGIN)
 ========================================================= */
function AuthPage({ isDarkMode, onToggleDarkMode, onLoginSuccess, lang, onToggleLanguage, t }: {
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onLoginSuccess: (u: User) => void;
  lang: Lang;
  onToggleLanguage: (l: Lang) => void;
  t: (key: string, variables?: Record<string, string>) => string;
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg(lang === 'id' ? 'Email dan password wajib diisi.' : 'Email and password are required.');
      return;
    }
    if (!isLogin && !nickname.trim()) {
      setErrorMsg(t('auth_alert_nickname'));
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      if (!isSupabaseConfigured) {
        throw new Error(
          lang === 'id'
            ? 'Konfigurasi Supabase tidak ditemukan atau salah! Pastikan Anda telah memasukkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di dashboard environment variables Vercel, lalu lakukan REDEPLOY.'
            : 'Supabase configuration is missing or invalid! Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your Vercel environment variables, and trigger a REDEPLOY.'
        );
      }
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
        if (data?.user) {
          onLoginSuccess(data.user);
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            data: {
              nickname: nickname.trim(),
            },
          },
        });
        if (error) throw error;
        if (data?.user) {
          onLoginSuccess(data.user);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || (lang === 'id' ? 'Terjadi kesalahan sistem.' : 'System error occurred.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between relative transition-all duration-300">
      {/* Glow spots */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/15 rounded-full blur-[120px] pointer-events-none animate-pulse" />

      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center z-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Wallet size={20} className="stroke-[2.5px]" />
          </div>
          <span className="text-xl font-black tracking-tight text-on-surface">Split Unwise</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleLanguage(lang === 'id' ? 'en' : 'id')}
            className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-surface-container text-outline hover:text-primary transition-all uppercase"
          >
            {lang === 'id' ? '🇮🇩 ID' : '🇬🇧 EN'}
          </button>
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-surface-container text-outline hover:text-primary transition-all"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      {/* Main card */}
      <main className="flex-1 flex items-center justify-center p-4 z-10">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="bg-surface/80 backdrop-blur-md border border-outline-variant/25 w-full max-w-md p-8 rounded-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-3 mx-auto text-primary">
              <Zap size={24} className="stroke-[2.5px]" />
            </div>
            <h2 className="text-2xl font-black text-on-surface">
              {isLogin ? t('auth_welcome_back') : t('auth_create_account')}
            </h2>
            <p className="text-xs text-outline mt-1.5 leading-relaxed">
              {isLogin 
                ? t('auth_welcome_desc') 
                : t('auth_register_desc')}
            </p>
          </div>

          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3.5 rounded-xl bg-error/10 border border-error/20 text-error flex items-start gap-2 text-xs font-semibold"
            >
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('auth_label_nickname')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('auth_placeholder_nickname')}
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                  className="w-full h-12 px-4 bg-surface-container/60 border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold"
                />
              </div>
            )}
            <div>
              <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('auth_label_email')}</label>
              <input
                type="email"
                required
                placeholder={t('auth_placeholder_email')}
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-12 px-4 bg-surface-container/60 border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('auth_label_password')}</label>
              <input
                type="password"
                required
                placeholder={t('auth_placeholder_password')}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full h-12 px-4 bg-surface-container/60 border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 bg-primary hover:bg-primary/95 text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> {lang === 'id' ? 'Memproses...' : 'Processing...'}
                </>
              ) : (
                isLogin ? t('auth_btn_login') : t('auth_btn_register')
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-outline-variant/15 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setErrorMsg('');
              }}
              className="text-xs font-bold text-primary hover:underline transition-all"
            >
              {isLogin 
                ? `${t('auth_no_account')} ${lang === 'id' ? 'Daftar di sini' : 'Register here'}` 
                : `${t('auth_have_account')} ${lang === 'id' ? 'Masuk di sini' : 'Log in here'}`}
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center z-10 w-full">
        <p className="text-[10px] text-outline">
          &copy; {new Date().getFullYear()} Split Unwise · {lang === 'id' ? 'Semua data terenkripsi aman.' : 'All data securely encrypted.'}
        </p>
      </footer>
    </div>
  );
}

/* =========================================================
   ROOT APP
========================================================= */
export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<AppModal>('none');

  // i18n language state
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem('split_unwise_lang') as Lang) || 'id';
  });

  const t = useCallback((key: string, variables?: Record<string, string>) => {
    let text = translations[lang]?.[key] || key;
    if (variables) {
      Object.keys(variables).forEach((v) => {
        text = text.replace(`{${v}}`, variables[v]);
      });
    }
    return text;
  }, [lang]);

  const handleToggleLanguage = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('split_unwise_lang', newLang);
  };

  // Group state
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [members, setMembers] = useState<string[]>([]);

  // Midtrans target settlement
  const [midtransTarget, setMidtransTarget] = useState<Settlement | null>(null);

  // Active user profile name
  const activeUser = user
    ? (user.user_metadata?.nickname || user.email?.split('@')[0] || 'User')
    : 'Anda';

  const isLeader = currentGroup && activeUser === currentGroup.creator;

  // Detect ?join=CODE in URL on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const joinCode = params.get('join');
    if (joinCode) {
      sessionStorage.setItem('pending_join_code', joinCode.toUpperCase());
    }
  }, []);

  const loadGroup = useCallback((group: Group) => {
    setCurrentGroup(group);
    setMembers(group.members);
    setExpenses(group.expenses);
  }, []);

  const refreshGroup = useCallback(async () => {
    const code = splitBillService.getCurrentGroupCode();
    if (code) {
      const group = await splitBillService.getGroup(code);
      if (group) loadGroup(group);
    }
  }, [loadGroup]);

  const resolveInitialScreen = useCallback(async (u: User | null) => {
    if (!u) {
      setLoading(false);
      return;
    }

    const savedCode = splitBillService.getCurrentGroupCode();
    const pendingJoin = sessionStorage.getItem('pending_join_code');

    if (pendingJoin) {
      // Auto-join group for logged in user
      const nick = u.user_metadata?.nickname || u.email?.split('@')[0] || 'User';
      const group = await splitBillService.joinGroup(pendingJoin, nick);
      sessionStorage.removeItem('pending_join_code');
      if (group) {
        loadGroup(group);
        window.history.replaceState({}, '', `${window.location.pathname}?join=${pendingJoin}`);
        setCurrentScreen('dashboard');
        setLoading(false);
        return;
      } else {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    if (savedCode) {
      const group = await splitBillService.getGroup(savedCode);
      if (group) {
        loadGroup(group);
        window.history.replaceState({}, '', `${window.location.pathname}?join=${savedCode}`);
        setCurrentScreen('dashboard');
        setLoading(false);
        return;
      } else {
        window.history.replaceState({}, '', window.location.pathname);
      }
    }

    setCurrentScreen('landing');
    setLoading(false);
  }, [loadGroup]);

  // Auth & initial load
  useEffect(() => {
    if (!isSupabaseConfigured) {
      resolveInitialScreen(null);
      return;
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      resolveInitialScreen(u);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      resolveInitialScreen(u);
    });

    return () => subscription.unsubscribe();
  }, [resolveInitialScreen]);

  // ---- REAL-TIME SYNC: Supabase Realtime + polling fallback ----
  useEffect(() => {
    const code = splitBillService.getCurrentGroupCode();
    if (!code || !user || !isSupabaseConfigured) return;

    // 1. Supabase Realtime subscription — fires instantly on any DB change
    const channel = supabase
      .channel(`group-sync-${code}`)
      .on(
        'postgres_changes',
        {
          event: '*',          // INSERT | UPDATE | DELETE
          schema: 'public',
          table: 'groups',
          filter: `code=eq.${code}`,
        },
        (payload) => {
          console.log('Realtime sync payload received:', payload);
          if (payload.eventType === 'DELETE') {
            // Group was disbanded by leader
            splitBillService.setCurrentGroupCode(null);
            setCurrentGroup(null);
            setMembers([]);
            setExpenses([]);
            window.history.replaceState({}, '', window.location.pathname);
            setCurrentScreen('landing');
            return;
          }
          const raw = payload.new as any;
          if (!raw) return;
          let parsedExpenses: Expense[] = [];
          try {
            parsedExpenses = typeof raw.expenses === 'string'
              ? JSON.parse(raw.expenses)
              : (raw.expenses || []);
          } catch { parsedExpenses = []; }
          const updated: Group = {
            code: raw.code,
            name: raw.name,
            creator: raw.creator,
            members: raw.members || [],
            expenses: parsedExpenses,
            created_at: raw.created_at,
            walletBalance: Number(raw.wallet_balance) || 0,
            withdrawnTotal: Number(raw.withdrawn_total) || 0,
            isCollectionActive: Boolean(raw.is_collection_active),
          };
          loadGroup(updated);
        }
      )
      .subscribe((status) => {
        console.log(`Realtime sync subscription status for ${code}:`, status);
      });

    // 2. Polling every 5 seconds as fallback (in case Realtime is disabled)
    const pollInterval = setInterval(() => {
      refreshGroup();
    }, 5000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(pollInterval);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, currentGroup?.code]);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const allMembers = members.includes(activeUser) ? members : [activeUser, ...members];

  // Modified balances calculation to support centralized Leader Collections
  const { totalExpense, piutang, hutang, netBalances, settlements } =
    splitBillService.calculateBalances(
      expenses,
      allMembers,
      activeUser,
      currentGroup?.isCollectionActive || false,
      currentGroup?.creator || ''
    );

  // Check if the group is fully settled
  const isFullySettled = settlements.length === 0 && expenses.length > 0;

  /* ---- handlers ---- */
  const handleCreateGroup = async (groupName: string) => {
    try {
      const group = await splitBillService.createGroup(groupName, activeUser);
      loadGroup(group);
      window.history.replaceState({}, '', `${window.location.pathname}?join=${group.code}`);
      setActiveModal('none');
      setCurrentScreen('dashboard');
    } catch (err: any) {
      console.error("Error creating group:", err);
      alert("Gagal membuat grup: " + (err.message || err));
    }
  };

  const handleJoinGroup = async (code: string) => {
    try {
      const group = await splitBillService.joinGroup(code, activeUser);
      if (!group) {
        alert(`Kode grup "${code}" tidak ditemukan. Pastikan kode yang dimasukkan benar.`);
        return;
      }
      loadGroup(group);
      setActiveModal('none');
      window.history.replaceState({}, '', `${window.location.pathname}?join=${code}`);
      sessionStorage.removeItem('pending_join_code');
      setCurrentScreen('dashboard');
    } catch (err: any) {
      console.error("Error joining group:", err);
      alert("Gagal bergabung ke grup: " + (err.message || err));
    }
  };

  const handleAddExpense = async (title: string, amount: number, category: any, paidBy: string, participants: string[]) => {
    const code = splitBillService.getCurrentGroupCode();
    await splitBillService.addExpense(user, { title, amount, category, paidBy, participants }, code || undefined);
    refreshGroup();
    setActiveModal('none');
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm(t('dialog_confirm_delete_expense'))) return;
    await splitBillService.deleteExpense(user, id);
    refreshGroup();
  };

  const handleAddMember = async (name: string) => {
    if (!name.trim()) return;
    if (allMembers.includes(name.trim())) { alert(t('dialog_alert_name_exists')); return; }
    await splitBillService.addMember(user, name.trim());
    refreshGroup();
  };

  const handleDeleteMember = async (name: string) => {
    if (name === activeUser) { alert(t('dialog_alert_own_delete')); return; }
    const used = expenses.some(e => e.paidBy === name || e.participants.includes(name));
    if (used) { alert(t('dialog_alert_active_trans')); return; }
    await splitBillService.deleteMember(user, name);
    refreshGroup();
  };

  const handleOpenMidtrans = (settlement: Settlement) => {
    setMidtransTarget(settlement);
    setActiveModal('midtrans');
  };

  const handleMidtransSuccess = async (s: Settlement) => {
    const code = splitBillService.getCurrentGroupCode();
    if (!code) return;

    // Add direct transaction balance record
    await splitBillService.addExpense(user, {
      title: `Transfer: ${s.from} ke ${s.to}`,
      amount: s.amount,
      category: 'other',
      paidBy: s.from,
      participants: [s.to],
    }, code || undefined);

    // If a member paid the Leader, accumulate the paid amount into the Leader Wallet
    if (currentGroup && s.to === currentGroup.creator) {
      await splitBillService.addFundsToWallet(code, s.amount);
    }

    await refreshGroup();
    setActiveModal('none');
    setMidtransTarget(null);
  };

  const handleDisband = async () => {
    const code = splitBillService.getCurrentGroupCode();
    if (!code) return;
    if (!confirm(t('dialog_confirm_disband', { name: currentGroup?.name || '' }))) return;
    await splitBillService.disbandGroup(code);
    setCurrentGroup(null);
    setMembers([]);
    setExpenses([]);
    window.history.replaceState({}, '', window.location.pathname);
    setCurrentScreen('landing');
  };

  const handleLeaveGroup = () => {
    splitBillService.setCurrentGroupCode(null);
    setCurrentGroup(null);
    window.history.replaceState({}, '', window.location.pathname);
    setCurrentScreen('landing');
  };

  const handleLogout = async () => {
    splitBillService.setCurrentGroupCode(null);
    await supabase.auth.signOut();
    setCurrentGroup(null);
    setMembers([]);
    setExpenses([]);
    window.history.replaceState({}, '', window.location.pathname);
    setCurrentScreen('landing');
  };

  const handleToggleCollection = async () => {
    const code = splitBillService.getCurrentGroupCode();
    if (!code || !currentGroup) return;

    const currentStatus = currentGroup.isCollectionActive || false;
    const newStatus = !currentStatus;
    
    if (newStatus) {
      const confirmStart = confirm(t('dialog_confirm_pool_on'));
      if (!confirmStart) return;
    } else {
      const confirmStop = confirm(t('dialog_confirm_pool_off'));
      if (!confirmStop) return;
    }

    await splitBillService.triggerCollection(code, newStatus);
    await refreshGroup();
  };

  const handleWithdrawFunds = async (amount: number) => {
    const code = splitBillService.getCurrentGroupCode();
    if (!code) return;
    await splitBillService.withdrawFunds(code, amount);
    await refreshGroup();
    setActiveModal('none');
  };

  // 1. Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-center items-center">
        <Loader2 className="animate-spin text-primary mb-4" size={48} />
        <p className="text-sm font-bold text-outline tracking-wider animate-pulse">{t('app_loading')}</p>
      </div>
    );
  }

  // 2. FORCED LOGIN SCREEN
  if (!user) {
    return (
      <AuthPage
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onLoginSuccess={(u) => {
          setUser(u);
          resolveInitialScreen(u);
        }}
        lang={lang}
        onToggleLanguage={handleToggleLanguage}
        t={t}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface transition-all duration-300">
      <TopNavBar
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        user={user}
        activeUser={activeUser}
        currentGroup={currentGroup}
        onShowQR={() => setActiveModal('qrCode')}
        onLeaveGroup={handleLeaveGroup}
        onLogout={handleLogout}
        lang={lang}
        onToggleLanguage={handleToggleLanguage}
        t={t}
      />

      <main className="pt-16 pb-20 lg:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.28 }}
          >
            {currentScreen === 'landing' && (
              <LandingPage
                onCreateGroup={() => setActiveModal('createGroup')}
                onJoinGroup={() => setActiveModal('joinGroup')}
                t={t}
              />
            )}
            {currentScreen === 'dashboard' && currentGroup && (
              <Dashboard
                group={currentGroup}
                expenses={expenses}
                members={allMembers}
                activeUser={activeUser}
                totalExpense={totalExpense}
                piutang={piutang}
                hutang={hutang}
                settlements={settlements}
                isFullySettled={isFullySettled}
                onNavigate={setCurrentScreen}
                onAddExpenseOpen={() => setActiveModal('addExpense')}
                onDeleteExpense={handleDeleteExpense}
                onAddMember={handleAddMember}
                onDeleteMember={handleDeleteMember}
                onShowQR={() => setActiveModal('qrCode')}
                onDisband={handleDisband}
                onLeaveGroup={handleLeaveGroup}
                user={user}
                isLeader={isLeader || false}
                onToggleCollection={handleToggleCollection}
                onWithdrawOpen={() => setActiveModal('withdraw')}
                lang={lang}
                t={t}
              />
            )}
            {currentScreen === 'summary' && currentGroup && (
              <SummaryPage
                settlements={settlements}
                activeUser={activeUser}
                isFullySettled={isFullySettled}
                onNavigate={setCurrentScreen}
                onOpenMidtrans={handleOpenMidtrans}
                onDisband={handleDisband}
                onLeaveGroup={handleLeaveGroup}
                isLeader={isLeader || false}
                lang={lang}
                t={t}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {['dashboard', 'summary'].includes(currentScreen) && (
        <BottomNavBar currentScreen={currentScreen} onNavigate={setCurrentScreen} t={t} />
      )}

      {/* FAB */}
      {currentScreen === 'dashboard' && (
        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={() => setActiveModal('addExpense')}
          className="fixed bottom-24 right-6 bg-primary text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 z-40 md:hidden"
        >
          <Plus size={28} />
        </motion.button>
      )}

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'addExpense' && (
          <AddExpenseModal
            members={allMembers}
            activeUser={activeUser}
            onClose={() => setActiveModal('none')}
            onAddExpense={handleAddExpense}
            lang={lang}
            t={t}
          />
        )}
        {activeModal === 'qrCode' && currentGroup && (
          <QRCodeModal
            group={currentGroup}
            onClose={() => setActiveModal('none')}
            t={t}
          />
        )}
        {activeModal === 'midtrans' && midtransTarget && (
          <MidtransModal
            settlement={midtransTarget}
            groupName={currentGroup?.name || 'Patungan'}
            onClose={() => { setActiveModal('none'); setMidtransTarget(null); }}
            onSuccess={handleMidtransSuccess}
            lang={lang}
            t={t}
          />
        )}
        {activeModal === 'createGroup' && (
          <CreateGroupModal
            onClose={() => setActiveModal('none')}
            onCreate={handleCreateGroup}
            t={t}
          />
        )}
        {activeModal === 'joinGroup' && (
          <JoinGroupModal
            defaultCode={sessionStorage.getItem('pending_join_code') || ''}
            onClose={() => setActiveModal('none')}
            onJoin={handleJoinGroup}
            t={t}
          />
        )}
        {activeModal === 'withdraw' && currentGroup && (
          <WithdrawModal
            balance={currentGroup.walletBalance || 0}
            onClose={() => setActiveModal('none')}
            onWithdraw={handleWithdrawFunds}
            lang={lang}
            t={t}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* =========================================================
   COMPONENTS
========================================================= */

/* =========================================================
   TOP NAV BAR
========================================================= */
function TopNavBar({ isDarkMode, onToggleDarkMode, currentScreen, onNavigate, user, activeUser, currentGroup, onShowQR, onLeaveGroup, onLogout, lang, onToggleLanguage, t }: {
  isDarkMode: boolean; onToggleDarkMode: () => void; currentScreen: Screen;
  onNavigate: (s: Screen) => void; user: User | null; activeUser: string;
  currentGroup: Group | null; onShowQR: () => void; onLeaveGroup: () => void; onLogout: () => void;
  lang: Lang; onToggleLanguage: (l: Lang) => void;
  t: (key: string, variables?: Record<string, string>) => string;
}) {
  const [showMenu, setShowMenu] = useState(false);

  const navItems = [
    { id: 'landing', label: t('nav_home'), icon: Home },
    { id: 'dashboard', label: t('nav_dashboard'), icon: ReceiptText },
    { id: 'summary', label: t('nav_summary'), icon: Users },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/20 shadow-sm">
      <div className="flex justify-between items-center px-4 h-16 max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <Wallet size={18} className="stroke-[2.5px]" />
          </div>
          <span className="text-lg font-black tracking-tight text-on-surface">Split Unwise</span>
          {currentGroup && (
            <span className="hidden sm:inline-flex items-center gap-1 ml-2 text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              <Hash size={9} />{currentGroup.code}
            </span>
          )}
        </div>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as Screen)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                currentScreen === item.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-outline hover:text-primary hover:bg-primary/5'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {currentGroup && (
            <button
              onClick={onShowQR}
              className="p-2 rounded-xl bg-surface-container text-outline hover:text-primary transition-all"
              title={t('nav_share_group')}
            >
              <QrCode size={18} />
            </button>
          )}
          <button
            onClick={() => onToggleLanguage(lang === 'id' ? 'en' : 'id')}
            className="px-2.5 py-1.5 text-xs font-bold rounded-xl bg-surface-container text-outline hover:text-primary transition-all uppercase"
          >
            {lang === 'id' ? '🇮🇩 ID' : '🇬🇧 EN'}
          </button>
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-surface-container text-outline hover:text-primary transition-all"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMenu(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container text-outline hover:text-primary transition-all"
            >
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${getAvatarBg(activeUser)}`}>
                {activeUser.substring(0, 2).toUpperCase()}
              </div>
              <ChevronDown size={12} />
            </button>
            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-52 bg-surface rounded-2xl shadow-2xl border border-outline-variant/30 p-2 z-[100]"
                >
                  <div className="px-3 py-2.5 border-b border-outline-variant/20 mb-1">
                    <p className="text-sm font-bold text-on-surface">{activeUser}</p>
                    <p className="text-[10px] text-outline truncate">{user?.email}</p>
                  </div>
                  {currentGroup && (
                    <>
                      <button onClick={() => { onShowQR(); setShowMenu(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container rounded-xl transition-all flex items-center gap-2">
                        <QrCode size={14} className="text-primary" /> {t('nav_share_group')}
                      </button>
                      <button onClick={() => { onLeaveGroup(); setShowMenu(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-outline hover:bg-surface-container rounded-xl transition-all flex items-center gap-2">
                        <LogOut size={14} /> {t('nav_leave_group')}
                      </button>
                    </>
                  )}
                  <button onClick={() => { onLogout(); setShowMenu(false); }} className="w-full text-left px-3 py-2 text-xs font-semibold text-error hover:bg-error/5 rounded-xl transition-all flex items-center gap-2">
                    <LogOut size={14} /> {t('nav_logout')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  );
}

/* =========================================================
   LANDING PAGE
========================================================= */
function LandingPage({ onCreateGroup, onJoinGroup, t }: { onCreateGroup: () => void; onJoinGroup: () => void; t: (key: string) => string; }) {
  return (
    <div className="relative px-6 py-12 md:py-20 max-w-6xl mx-auto">
      <section className="text-center mb-20">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary font-semibold text-xs mb-8 border border-secondary/20">
          <Zap size={12} />{t('landing_badge')}
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl font-black text-on-surface mb-5 leading-tight tracking-tight">
          {t('landing_title_1')}<br /><span className="text-primary italic">{t('landing_title_2')}</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="text-base text-outline mb-10 max-w-xl mx-auto leading-relaxed">
          {t('landing_desc')}
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onCreateGroup}
            className="bg-primary text-white px-10 py-4 rounded-2xl font-bold text-sm shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            id="btn-create-group"
          >
            <PlusCircle size={18} /> {t('landing_btn_create')}
          </button>
          <button
            onClick={onJoinGroup}
            className="bg-surface-container text-on-surface border border-outline-variant/40 px-10 py-4 rounded-2xl font-bold text-sm hover:bg-surface-container-high hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            id="btn-join-group"
          >
            <UserPlus size={18} /> {t('landing_btn_join')}
          </button>
        </motion.div>
      </section>

      {/* Feature cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {[
          { icon: <Zap size={28} className="text-primary" />, title: t('feature_1_title'), desc: t('feature_1_desc'), bg: 'bg-primary/5 border-primary/10' },
          { icon: <QrCode size={28} className="text-secondary" />, title: t('feature_2_title'), desc: t('feature_2_desc'), bg: 'bg-secondary/5 border-secondary/10' },
          { icon: <CreditCard size={28} className="text-tertiary" />, title: t('feature_3_title'), desc: t('feature_3_desc'), bg: 'bg-tertiary/5 border-tertiary/10' },
          { icon: <Sparkles size={28} className="text-purple-500" />, title: t('feature_4_title'), desc: t('feature_4_desc'), bg: 'bg-purple-500/5 border-purple-500/10' },
          { icon: <Users size={28} className="text-orange-500" />, title: t('feature_5_title'), desc: t('feature_5_desc'), bg: 'bg-orange-500/5 border-orange-500/10' },
          { icon: <ShieldCheck size={28} className="text-green-500" />, title: t('feature_6_title'), desc: t('feature_6_desc'), bg: 'bg-green-500/5 border-green-500/10' },
        ].map((f, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}
            className={`p-6 rounded-2xl border ${f.bg} flex flex-col gap-3 hover:shadow-lg hover:scale-[1.01] transition-all`}>
            {f.icon}
            <h3 className="font-bold text-on-surface text-sm">{f.title}</h3>
            <p className="text-xs text-outline leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </section>
    </div>
  );
}

/* =========================================================
   DASHBOARD
========================================================= */
function Dashboard({ group, expenses, members, activeUser, totalExpense, piutang, hutang, settlements, isFullySettled, onNavigate, onAddExpenseOpen, onDeleteExpense, onAddMember, onDeleteMember, onShowQR, onDisband, onLeaveGroup, user, isLeader, onToggleCollection, onWithdrawOpen, lang, t }: {
  group: Group; expenses: Expense[]; members: string[]; activeUser: string;
  totalExpense: number; piutang: number; hutang: number; settlements: Settlement[];
  isFullySettled: boolean; onNavigate: (s: Screen) => void;
  onAddExpenseOpen: () => void; onDeleteExpense: (id: string) => void;
  onAddMember: (n: string) => void; onDeleteMember: (n: string) => void;
  onShowQR: () => void; onDisband: () => void; onLeaveGroup: () => void; user: User | null;
  isLeader: boolean; onToggleCollection: () => void; onWithdrawOpen: () => void;
  lang: Lang; t: (key: string, variables?: Record<string, string>) => string;
}) {
  const [newMemberName, setNewMemberName] = useState('');

  return (
    <div className="px-4 sm:px-6 py-8 max-w-7xl mx-auto pb-32">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8 animate-fadeIn">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-xs font-bold text-outline uppercase tracking-widest">{t('db_active_group')}</p>
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">{group.code}</span>
            {isLeader && <span className="text-[9px] font-black bg-secondary/15 text-secondary px-2.5 py-0.5 rounded-full uppercase tracking-wider">{t('db_leader_role')}</span>}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-on-surface">{group.name}</h1>
          <p className="text-xs text-outline mt-1 font-medium">{t('db_created_by')} <span className="font-bold text-on-surface">{group.creator}</span> · {members.length} {t('db_members')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isLeader && (
            <button onClick={onToggleCollection}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-all border ${
                group.isCollectionActive 
                  ? 'bg-secondary text-white border-secondary shadow-lg shadow-secondary/20' 
                  : 'bg-transparent text-on-surface border-outline-variant/40 hover:bg-surface-container'
              }`}>
              <Sparkles size={14} /> {group.isCollectionActive ? t('db_collect_active') : t('db_collect_inactive')}
            </button>
          )}
          <button onClick={onShowQR} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/40 text-xs font-bold text-on-surface hover:bg-surface-container transition-all">
            <QrCode size={14} /> {t('db_invite_link')}
          </button>
          <button onClick={onAddExpenseOpen} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
            <Plus size={14} /> {t('db_add_bill')}
          </button>
        </div>
      </div>

      {/* Leader Wallet Bento Card (Shown to Leader Only) */}
      {isLeader && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="md:col-span-3 bg-surface border border-secondary/35 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary">
                <Landmark size={24} className="stroke-[2.5px]" />
              </div>
              <div>
                <p className="text-[10px] font-black text-outline uppercase tracking-wider">{t('db_wallet_title')}</p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <h3 className="text-2xl font-black text-on-surface">Rp {(group.walletBalance || 0).toLocaleString('id-ID')}</h3>
                  <span className="text-[10px] text-outline font-bold">{t('db_wallet_collected')}</span>
                </div>
                <p className="text-[10px] text-outline mt-1 font-semibold">{t('db_wallet_withdrawn_info')}{(group.withdrawnTotal || 0).toLocaleString('id-ID')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onWithdrawOpen}
                disabled={!(group.walletBalance && group.walletBalance > 0)}
                className="w-full md:w-auto px-6 py-3 bg-secondary text-white font-black text-xs rounded-xl shadow-lg shadow-secondary/20 hover:scale-102 active:scale-98 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
              >
                <Landmark size={14} /> {t('db_wallet_withdraw_btn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-primary text-white p-6 rounded-2xl shadow-lg shadow-primary/20 flex flex-col justify-between min-h-[140px] hover:shadow-xl hover:shadow-primary/30 transition-all">
          <div className="flex justify-between items-start">
            <Wallet size={22} />
            <span className="text-[10px] font-bold bg-white/20 px-2.5 py-1 rounded-full">{t('db_group_total')}</span>
          </div>
          <div>
            <p className="text-xs font-medium opacity-75 mb-1">{t('db_total_expense')}</p>
            <p className="text-2xl font-black">Rp {totalExpense.toLocaleString('id-ID')}</p>
          </div>
        </div>
        <div className="bg-surface border border-secondary/20 p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[140px] hover:border-secondary/40 transition-all">
          <div className="flex justify-between items-start">
            <ArrowDown className="text-secondary" size={22} />
            <span className="text-[10px] font-bold text-secondary bg-secondary/10 px-2.5 py-1 rounded-full">{t('db_piutang')}</span>
          </div>
          <div>
            <p className="text-xs font-medium text-outline mb-1">{t('db_piutang_sub')}</p>
            <p className="text-2xl font-black text-secondary">Rp {piutang.toLocaleString('id-ID')}</p>
          </div>
        </div>
        <div className="bg-surface border border-error/20 p-6 rounded-2xl shadow-sm flex flex-col justify-between min-h-[140px] hover:border-error/40 transition-all">
          <div className="flex justify-between items-start">
            <ArrowUp className="text-error" size={22} />
            <span className="text-[10px] font-bold text-error bg-error/10 px-2.5 py-1 rounded-full">{t('db_hutang')}</span>
          </div>
          <div>
            <p className="text-xs font-medium text-outline mb-1">{t('db_hutang_sub')}</p>
            <p className="text-2xl font-black text-error">Rp {hutang.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      {/* Fully settled banner */}
      {isFullySettled && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-5 rounded-2xl bg-secondary/10 border border-secondary/30 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
          <div className="flex items-center gap-3 flex-1">
            <CheckCircle2 className="text-secondary flex-shrink-0" size={28} />
            <div>
              <p className="font-black text-on-surface text-sm">{t('db_settled_title')}</p>
              <p className="text-xs text-outline font-medium">
                {isLeader ? t('db_settled_leader') : t('db_settled_member')}
              </p>
            </div>
          </div>
          {isLeader ? (
            <button onClick={onDisband} className="bg-error text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-error/20 flex-shrink-0 flex items-center gap-1.5">
              <Trash2 size={13} /> {t('db_disband_btn')}
            </button>
          ) : (
            <button onClick={onLeaveGroup} className="bg-outline/80 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:scale-105 active:scale-95 transition-all shadow-lg flex-shrink-0 flex items-center gap-1.5">
              <LogOut size={13} /> {t('db_leave_btn')}
            </button>
          )}
        </motion.div>
      )}

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses list */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-black text-on-surface flex items-center gap-2">
              <ReceiptText size={16} className="text-primary" /> {t('db_recent_activities')}
            </h2>
            <span className="text-[10px] font-bold text-outline bg-surface-container px-2.5 py-1 rounded-full">{expenses.length} {t('db_transactions_count')}</span>
          </div>

          {expenses.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-outline-variant/30 rounded-2xl bg-surface/30">
              <ReceiptText size={32} className="text-outline/30 mx-auto mb-3" />
              <p className="text-outline text-sm font-medium">{t('db_empty_expenses')}</p>
              <button onClick={onAddExpenseOpen} className="text-primary font-bold text-xs mt-2 hover:underline">
                {t('db_empty_expenses_sub')}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {expenses.map(expense => {
                const isTransfer = expense.title.startsWith('Transfer:');
                const isWithdraw = expense.title.startsWith('Penarikan');
                return (
                  <motion.div key={expense.id} whileHover={{ scale: 1.002 }}
                    className="bg-surface border border-outline-variant/25 p-4 rounded-2xl flex items-center gap-4 hover:shadow-md transition-all group relative overflow-hidden">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isWithdraw ? 'bg-orange-500/10 text-orange-600' :
                      isTransfer ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'
                    }`}>
                      {isWithdraw ? <Landmark size={20} /> :
                        isTransfer ? <CircleCheck size={20} /> :
                        expense.category === 'food' ? <Utensils size={20} /> :
                        expense.category === 'transport' ? <Car size={20} /> :
                        expense.category === 'entertainment' ? <PlaySquare size={20} /> :
                        expense.category === 'shopping' ? <ShoppingBasket size={20} /> :
                        <ReceiptText size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-on-surface truncate">{expense.title}</p>
                      <p className="text-[11px] text-outline font-semibold">
                        {isWithdraw ? t('db_withdraw_info') :
                         isTransfer ? t('db_transfer_info') :
                          <>{t('db_paid_by')}: <b className="text-on-surface font-black">{expense.paidBy}</b> · {expense.participants?.length || 1} {t('db_participants')}</>}
                      </p>
                    </div>
                    <div className="text-right flex items-center gap-3">
                      <div>
                        <p className={`font-black text-sm ${
                          isWithdraw ? 'text-orange-600' :
                          isTransfer ? 'text-secondary' : 'text-on-surface'
                        }`}>
                          Rp {expense.amount.toLocaleString('id-ID')}
                        </p>
                        <p className="text-[9px] text-outline font-bold">{expense.date || new Date(expense.created_at || '').toLocaleDateString('id-ID')}</p>
                      </div>
                      <button onClick={() => onDeleteExpense(expense.id)}
                        className="p-1.5 text-outline hover:text-error hover:bg-error/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                        title={lang === 'id' ? 'Hapus' : 'Delete'}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Members sidebar */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-black text-on-surface flex items-center gap-2">
              <Users size={16} className="text-primary" /> {t('db_members_header')}
            </h2>
            <span className="text-[10px] font-bold text-outline bg-surface-container px-2.5 py-1 rounded-full">{members.length} {t('db_people_count')}</span>
          </div>

          <div className="bg-surface border border-outline-variant/25 p-5 rounded-2xl space-y-4 shadow-sm">
            <form onSubmit={e => { e.preventDefault(); if (newMemberName.trim()) { onAddMember(newMemberName.trim()); setNewMemberName(''); }}} className="flex gap-2">
              <input
                placeholder={t('db_add_friend_placeholder')}
                value={newMemberName}
                onChange={e => setNewMemberName(e.target.value)}
                className="flex-1 h-10 px-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold"
              />
              <button type="submit" className="bg-primary hover:bg-primary/90 text-white w-10 h-10 rounded-xl flex items-center justify-center transition-all flex-shrink-0">
                <PlusCircle size={16} />
              </button>
            </form>

            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {members.map(name => (
                <div key={name} className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container/50 group">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full text-white flex items-center justify-center text-[10px] font-bold ${getAvatarBg(name)}`}>
                      {name.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm font-semibold text-on-surface font-semibold">
                      {name} 
                      {name === activeUser && <span className="text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-full ml-1 font-black">{t('nav_you')}</span>}
                      {name === group.creator && <span className="text-[9px] text-secondary bg-secondary/10 px-1.5 py-0.5 rounded-full ml-1 font-black">{t('nav_leader')}</span>}
                    </span>
                  </div>
                  {/* KICK BUTTON: Only Leader can kick other members */}
                  {isLeader && name !== activeUser && (
                    <button onClick={() => onDeleteMember(name)}
                      className="p-1 text-outline hover:text-error hover:bg-error/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      title={t('db_kick_title')}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/* =========================================================
   SUMMARY PAGE
========================================================= */
function SummaryPage({ settlements, activeUser, isFullySettled, onNavigate, onOpenMidtrans, onDisband, onLeaveGroup, isLeader, lang, t }: {
  settlements: Settlement[]; activeUser: string; isFullySettled: boolean;
  onNavigate: (s: Screen) => void; onOpenMidtrans: (s: Settlement) => void;
  onDisband: () => void; onLeaveGroup: () => void; isLeader: boolean;
  lang: Lang; t: (key: string, variables?: Record<string, string>) => string;
}) {
  return (
    <div className="px-4 sm:px-6 py-8 max-w-3xl mx-auto pb-32">
      <div className="text-center mb-8">
        <p className="text-xs font-bold text-outline uppercase tracking-widest mb-1">{t('sum_title_sub')}</p>
        <h1 className="text-3xl font-black text-on-surface">{t('sum_title')}</h1>
        <p className="text-xs text-outline mt-1 font-medium">{t('sum_desc')}</p>
      </div>

      {isFullySettled ? (
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }}
          className="bg-surface border border-secondary/20 p-8 rounded-3xl text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto text-secondary">
            <CheckCircle2 size={36} className="stroke-[2.5px]" />
          </div>
          <div>
            <h3 className="text-lg font-black text-on-surface">{t('sum_fully_settled')}</h3>
            <p className="text-xs text-outline mt-1">
              {isLeader
                ? t('sum_fully_settled_leader')
                : t('sum_fully_settled_member')}
            </p>
          </div>
          {isLeader ? (
            <button onClick={onDisband}
              className="px-6 py-3 bg-error text-white font-bold rounded-2xl text-xs shadow-lg shadow-error/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 mx-auto">
              <Trash2 size={14} /> {t('sum_disband_now')}
            </button>
          ) : (
            <button onClick={onLeaveGroup}
              className="px-6 py-3 bg-outline/80 text-white font-bold rounded-2xl text-xs shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 mx-auto">
              <LogOut size={14} /> {t('db_leave_btn')}
            </button>
          )}
        </motion.div>
      ) : (
        <div className="space-y-3">
          {settlements.length === 0 ? (
            <div className="py-12 text-center border-2 border-dashed border-outline-variant/30 rounded-3xl bg-surface/30">
              <Info size={28} className="text-outline/40 mx-auto mb-2" />
              <p className="text-outline text-xs font-semibold">{lang === 'id' ? 'Tidak ada transaksi hutang terdeteksi.' : 'No outstanding debts detected.'}</p>
            </div>
          ) : (
            settlements.map((s, idx) => {
              const isDebtor = s.from === activeUser;
              return (
                <motion.div key={s.id || idx} whileHover={{ scale: 1.002 }}
                  className={`bg-surface border p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all shadow-sm ${
                    isDebtor ? 'border-error/20 hover:border-error/40' : 'border-outline-variant/30 hover:border-outline-variant/50'
                  }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${getAvatarBg(s.from)}`}>
                      {s.from.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-on-surface">{s.from}</span>
                      <ArrowRight size={14} className="text-outline" />
                      <span className="text-sm font-semibold text-on-surface">{s.to}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 pt-3 sm:pt-0 border-outline-variant/10">
                    <div>
                      <p className="text-[10px] text-outline text-left sm:text-right uppercase tracking-wider font-bold">{lang === 'id' ? 'Harus Dibayar' : 'Must Pay'}</p>
                      <p className={`text-base font-black ${isDebtor ? 'text-error' : 'text-on-surface'}`}>
                        Rp {s.amount.toLocaleString('id-ID')}
                      </p>
                    </div>

                    {isDebtor ? (
                      <button onClick={() => onOpenMidtrans(s)}
                        className="bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5">
                        <CreditCard size={13} /> {lang === 'id' ? 'Bayar' : 'Pay'}
                      </button>
                    ) : (
                      <span className="text-[10px] font-black uppercase tracking-widest text-outline bg-surface-container px-3 py-2 rounded-xl flex items-center gap-1">
                        <Info size={11} /> {lang === 'id' ? 'Tunggu' : 'Wait'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MODAL: CREATE GROUP (NAME INPUT ONLY)
========================================================= */
function CreateGroupModal({ onClose, onCreate, t }: {
  onClose: () => void;
  onCreate: (groupName: string) => void;
  t: (key: string) => string;
}) {
  const [groupName, setGroupName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) { alert(t('modal_create_placeholder_name')); return; }
    onCreate(groupName.trim());
  };

  return (
    <ModalWrapper onClose={onClose}>
      <div className="flex justify-between items-center pb-4 border-b border-outline-variant/20">
        <h3 className="text-lg font-black text-on-surface">{t('modal_create_title')}</h3>
        <button onClick={onClose} className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container rounded-xl transition-all"><X size={18} /></button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div>
          <label className="text-xs font-bold text-outline uppercase tracking-wider block mb-2">{t('modal_create_label_name')}</label>
          <input autoFocus value={groupName} onChange={e => setGroupName(e.target.value)}
            placeholder={t('modal_create_placeholder_name')}
            className="w-full h-12 px-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold" />
        </div>
        <button type="submit" className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
          <PlusCircle size={16} /> {t('modal_create_btn')}
        </button>
      </form>
    </ModalWrapper>
  );
}

/* =========================================================
   MODAL: JOIN GROUP (CODE INPUT ONLY)
========================================================= */
function JoinGroupModal({ defaultCode, onClose, onJoin, t }: {
  defaultCode: string; onClose: () => void;
  onJoin: (code: string) => void;
  t: (key: string) => string;
}) {
  const [code, setCode] = useState(defaultCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) { alert(t('modal_join_placeholder_code')); return; }
    onJoin(code.trim().toUpperCase());
  };

  return (
    <ModalWrapper onClose={onClose}>
      <div className="flex justify-between items-center pb-4 border-b border-outline-variant/20">
        <h3 className="text-lg font-black text-on-surface">{t('modal_join_title')}</h3>
        <button onClick={onClose} className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container rounded-xl transition-all"><X size={18} /></button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div>
          <label className="text-xs font-bold text-outline uppercase tracking-wider block mb-2">{t('modal_join_label_code')}</label>
          <input autoFocus value={code} onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder={t('modal_join_placeholder_code')}
            className="w-full h-12 px-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm font-black text-on-surface tracking-widest focus:outline-none focus:border-primary transition-all uppercase" />
        </div>
        <button type="submit" className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
          <UserPlus size={16} /> {t('modal_join_btn')}
        </button>
      </form>
    </ModalWrapper>
  );
}

/* =========================================================
   MODAL: ADD EXPENSE
========================================================= */
function AddExpenseModal({ members, activeUser, onClose, onAddExpense, lang, t }: {
  members: string[]; activeUser: string; onClose: () => void;
  onAddExpense: (title: string, amount: number, category: any, paidBy: string, participants: string[]) => void;
  lang: Lang; t: (key: string, variables?: Record<string, string>) => string;
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'food' | 'transport' | 'entertainment' | 'shopping' | 'other'>('other');
  const [paidBy, setPaidBy] = useState(activeUser);
  const [participants, setParticipants] = useState<string[]>(members);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || participants.length === 0) {
      alert(t('modal_add_alert_empty'));
      return;
    }
    const amtNum = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (!amtNum || amtNum <= 0) { alert(t('modal_add_alert_empty')); return; }

    onAddExpense(title.trim(), amtNum, category, paidBy, participants);
  };

  const toggleParticipant = (name: string) => {
    setParticipants(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleSelectAll = () => setParticipants(members);
  const handleSelectNone = () => setParticipants([]);

  const formatAmountInput = (val: string) => {
    const raw = val.replace(/[^0-9]/g, '');
    if (!raw) return '';
    return parseInt(raw).toLocaleString('id-ID');
  };

  return (
    <ModalWrapper onClose={onClose}>
      <div className="flex justify-between items-center pb-4 border-b border-outline-variant/20 flex-shrink-0">
        <h3 className="text-lg font-black text-on-surface">{t('modal_add_title')}</h3>
        <button onClick={onClose} className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container rounded-xl transition-all"><X size={18} /></button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 pt-4 overflow-y-auto flex-1 pr-1">
        {/* Title */}
        <div>
          <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('modal_add_label_title')}</label>
          <input autoFocus value={title} onChange={e => setTitle(e.target.value)}
            placeholder={t('modal_add_placeholder_title')}
            className="w-full h-11 px-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold" />
        </div>

        {/* Amount */}
        <div>
          <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('modal_add_label_amount')}</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-outline">Rp</span>
            <input value={amount} onChange={e => setAmount(formatAmountInput(e.target.value))}
              placeholder="0"
              className="w-full h-11 pl-11 pr-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm font-black text-on-surface focus:outline-none focus:border-primary transition-all" />
          </div>
        </div>

        {/* Category & PaidBy (Grid) */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('modal_add_label_category')}</label>
            <select value={category} onChange={e => setCategory(e.target.value as any)}
              className="w-full h-11 px-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold">
              <option value="other">{t('modal_add_cat_other')}</option>
              <option value="food">{t('modal_add_cat_food')}</option>
              <option value="transport">{t('modal_add_cat_transport')}</option>
              <option value="entertainment">{t('modal_add_cat_entertainment')}</option>
              <option value="shopping">{t('modal_add_cat_shopping')}</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('modal_add_label_paidby')}</label>
            <select value={paidBy} onChange={e => setPaidBy(e.target.value)}
              className="w-full h-11 px-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold">
              {members.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Participants checklist */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-[10px] font-bold text-outline uppercase tracking-wider">{t('modal_add_label_participants')}</label>
            <div className="flex gap-2">
              <button type="button" onClick={handleSelectAll} className="text-[9px] font-bold text-primary hover:underline">{lang === 'id' ? 'Semua' : 'All'}</button>
              <span className="text-[9px] text-outline">|</span>
              <button type="button" onClick={handleSelectNone} className="text-[9px] font-bold text-primary hover:underline">{lang === 'id' ? 'Kosongkan' : 'None'}</button>
            </div>
          </div>

          <div className="bg-surface-container/60 border border-outline-variant/20 rounded-2xl p-3.5 space-y-1.5 max-h-44 overflow-y-auto">
            {members.map(name => {
              const checked = participants.includes(name);
              return (
                <div key={name} onClick={() => toggleParticipant(name)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-all border ${
                    checked ? 'bg-primary/5 border-primary/20 text-on-surface' : 'bg-transparent border-transparent text-outline'
                  }`}>
                  <input type="checkbox" checked={checked} readOnly
                    className="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer pointer-events-none" />
                  <span className="text-xs font-semibold">{name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <button type="submit" className="w-full h-12 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2 flex-shrink-0 mt-2">
          <Plus size={16} /> {t('modal_add_btn_submit')}
        </button>
      </form>
    </ModalWrapper>
  );
}

/* =========================================================
   MODAL: QR CODE INVITE
========================================================= */
function QRCodeModal({ group, onClose, t }: { group: Group; onClose: () => void; t: (key: string) => string; }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = generateQRUrl(group.code);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ModalWrapper onClose={onClose}>
      <div className="flex justify-between items-center pb-4 border-b border-outline-variant/20">
        <h3 className="text-lg font-black text-on-surface">{t('modal_qr_title')}</h3>
        <button onClick={onClose} className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container rounded-xl transition-all"><X size={18} /></button>
      </div>

      <div className="py-6 flex flex-col items-center gap-5 text-center">
        {/* QR Image */}
        <div className="p-4 bg-white rounded-3xl shadow-xl border border-gray-100 flex items-center justify-center">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(shareUrl)}&margin=10&color=003087`}
            alt="QR Code Invite"
            className="w-48 h-48 rounded-xl"
          />
        </div>

        <div className="space-y-1">
          <p className="text-xs text-outline">{t('modal_qr_desc_1')} <b>{group.name}</b> {t('modal_qr_desc_2')}</p>
          <p className="text-[10px] font-bold text-on-surface">{t('modal_qr_code_label')} <span className="text-primary font-black tracking-widest">{group.code}</span></p>
        </div>

        {/* Link Share input */}
        <div className="w-full flex gap-2">
          <input readOnly value={shareUrl}
            className="flex-1 h-11 px-4 bg-surface-container/60 border border-outline-variant/40 rounded-xl text-xs font-semibold text-outline text-ellipsis select-all focus:outline-none" />
          <button onClick={handleCopy}
            className="bg-primary hover:bg-primary/95 text-white px-4 h-11 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-md">
            {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />} {copied ? t('modal_qr_copied') : t('modal_qr_copy')}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

/* =========================================================
   MODAL: WITHDRAW FUNDS (TARIK DANA)
========================================================= */
function WithdrawModal({ balance, onClose, onWithdraw, lang, t }: {
  balance: number; onClose: () => void; onWithdraw: (amount: number) => void;
  lang: Lang; t: (key: string, variables?: Record<string, string>) => string;
}) {
  const [amount, setAmount] = useState('');
  const [bank, setBank] = useState('bca');
  const [accNo, setAccNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const formatAmountInput = (val: string) => {
    const raw = val.replace(/[^0-9]/g, '');
    if (!raw) return '';
    return parseInt(raw).toLocaleString('id-ID');
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmt = parseFloat(amount.replace(/[^0-9]/g, ''));
    if (!cleanAmt || cleanAmt <= 0) { alert(lang === 'id' ? 'Masukkan nominal penarikan yang valid!' : 'Enter a valid withdrawal amount!'); return; }
    if (cleanAmt > balance) { alert(lang === 'id' ? 'Saldo tidak mencukupi untuk penarikan ini!' : 'Insufficient balance for this withdrawal!'); return; }
    if (!accNo.trim()) { alert(lang === 'id' ? 'Masukkan nomor rekening tujuan!' : 'Enter a destination account number!'); return; }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1800);
  };

  const handleDone = () => {
    const cleanAmt = parseFloat(amount.replace(/[^0-9]/g, ''));
    onWithdraw(cleanAmt);
  };

  const banks = [
    { id: 'bca', label: 'Bank BCA' },
    { id: 'mandiri', label: 'Bank Mandiri' },
    { id: 'bni', label: 'Bank BNI' },
    { id: 'bri', label: 'Bank BRI' },
  ];

  return (
    <ModalWrapper onClose={onClose}>
      <div className="flex justify-between items-center pb-4 border-b border-outline-variant/20">
        <h3 className="text-lg font-black text-on-surface">{t('modal_withdraw_title')}</h3>
        {!loading && !success && (
          <button onClick={onClose} className="p-1.5 text-outline hover:text-on-surface hover:bg-surface-container rounded-xl transition-all"><X size={18} /></button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!loading && !success && (
          <motion.form key="form" onSubmit={handleWithdrawSubmit} className="space-y-4 pt-4">
            <div className="p-3.5 bg-secondary/5 border border-secondary/15 rounded-xl text-[11px] text-secondary font-semibold flex items-center gap-2">
              <Info size={14} className="flex-shrink-0" />
              <span>{t('modal_withdraw_desc')} <b>Rp {balance.toLocaleString('id-ID')}</b></span>
            </div>

            {/* Nominal */}
            <div>
              <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{t('modal_withdraw_label_amount')}</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-outline">Rp</span>
                <input autoFocus value={amount} onChange={e => setAmount(formatAmountInput(e.target.value))}
                  placeholder={t('modal_withdraw_placeholder_amount')}
                  className="w-full h-11 pl-11 pr-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm font-black text-on-surface focus:outline-none focus:border-primary transition-all" />
              </div>
            </div>

            {/* Bank Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{lang === 'id' ? 'Pilih Bank' : 'Select Bank'}</label>
                <select value={bank} onChange={e => setBank(e.target.value)}
                  className="w-full h-11 px-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold">
                  {banks.map(b => (
                    <option key={b.id} value={b.id}>{b.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-outline uppercase tracking-wider block mb-1.5">{lang === 'id' ? 'Nomor Rekening' : 'Account Number'}</label>
                <input type="text" placeholder="1234567890" value={accNo} onChange={e => setAccNo(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full h-11 px-4 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-on-surface focus:outline-none focus:border-primary transition-all font-semibold" />
              </div>
            </div>

            <button type="submit"
              className="w-full h-12 bg-secondary text-white font-black text-xs rounded-xl shadow-lg shadow-secondary/20 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2">
              <Landmark size={14} /> {t('modal_withdraw_btn')}
            </button>
          </motion.form>
        )}

        {loading && (
          <motion.div key="loading" className="py-12 flex flex-col items-center gap-4 text-center">
            <Loader2 className="animate-spin text-secondary" size={40} />
            <p className="text-xs text-outline font-black tracking-wider animate-pulse">{lang === 'id' ? 'Memproses transfer bank aman...' : 'Processing secure bank transfer...'}</p>
          </motion.div>
        )}

        {success && (
          <motion.div key="success" className="py-8 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-500">
              <CheckCircle2 size={36} className="stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="text-lg font-black text-on-surface">{lang === 'id' ? 'Penarikan Berhasil!' : 'Withdrawal Successful!'}</h3>
              <p className="text-xs text-outline mt-1 font-semibold">
                {lang === 'id' ? 'Dana sebesar' : 'Amount'} <b>Rp {parseFloat(amount.replace(/[^0-9]/g, '')).toLocaleString('id-ID')}</b> {lang === 'id' ? 'telah ditransfer ke rekening bank Anda.' : 'has been transferred to your bank account.'}
              </p>
              <p className="text-[9px] text-outline mt-1 uppercase tracking-wider font-bold">{lang === 'id' ? 'Tujuan:' : 'Destination:'} {banks.find(b => b.id === bank)?.label} · {accNo}</p>
            </div>
            <button onClick={handleDone}
              className="w-full h-11 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg transition-all">
              {lang === 'id' ? 'Selesai' : 'Done'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </ModalWrapper>
  );
}

/* =========================================================
   MODAL: MIDTRANS SNAP SIMULATOR
========================================================= */
type PayMethod = 'qris' | 'bca' | 'mandiri' | 'bni';

function MidtransModal({ settlement, groupName, onClose, onSuccess, lang, t }: {
  settlement: Settlement; groupName: string; onClose: () => void;
  onSuccess: (s: Settlement) => void;
  lang: Lang; t: (key: string) => string;
}) {
  const [state, setState] = useState<'selecting' | 'paying' | 'success'>('selecting');
  const [method, setMethod] = useState<PayMethod>('qris');

  const handlePay = () => {
    setState('paying');
    setTimeout(() => {
      setState('success');
    }, 1800);
  };

  const handleDone = () => {
    onSuccess(settlement);
  };

  const vaNumbers: Record<string, string> = {
    bca: '88012 ' + Math.floor(10000000 + Math.random() * 90000000),
    mandiri: '90012 ' + Math.floor(10000000 + Math.random() * 90000000),
    bni: '88552 ' + Math.floor(10000000 + Math.random() * 90000000),
  };

  const methods = [
    { id: 'qris' as PayMethod, label: t('modal_midtrans_qris'), sub: t('modal_midtrans_qris_sub'), icon: <Smartphone size={18} />, color: 'text-primary' },
    { id: 'bca' as PayMethod, label: 'BCA Virtual Account', sub: t('modal_midtrans_va_sub'), icon: <Building2 size={18} />, color: 'text-blue-600' },
    { id: 'mandiri' as PayMethod, label: 'Mandiri Virtual Account', sub: t('modal_midtrans_va_sub'), icon: <Building2 size={18} />, color: 'text-yellow-600' },
    { id: 'bni' as PayMethod, label: 'BNI Virtual Account', sub: t('modal_midtrans_va_sub'), icon: <Building2 size={18} />, color: 'text-orange-600' },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={state === 'selecting' ? onClose : undefined}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      <motion.div initial={{ scale: 0.93, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.93, opacity: 0, y: 20 }}
        className="relative z-10 w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* Midtrans SNAP header */}
        <div className="bg-gradient-to-r from-[#003087] to-[#0050c8] px-5 pt-5 pb-8 text-white">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-4 h-4 bg-white rounded-full opacity-90" />
                <span className="text-[10px] font-bold opacity-75 uppercase tracking-widest">Midtrans</span>
              </div>
              <p className="text-xs opacity-70">Split Unwise · {groupName}</p>
            </div>
            {state === 'selecting' && (
              <button onClick={onClose} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all">
                <X size={14} />
              </button>
            )}
          </div>
          <div>
            <p className="text-[10px] font-semibold opacity-60 uppercase tracking-wider mb-0.5">{t('modal_midtrans_amount')}</p>
            <p className="text-3xl font-black">Rp {settlement.amount.toLocaleString('id-ID')}</p>
            <p className="text-[10px] opacity-60 mt-1">{settlement.from} → {settlement.to}</p>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-5 -mt-3 bg-white rounded-t-3xl relative">
          <AnimatePresence mode="wait">
            {state === 'selecting' && (
              <motion.div key="selecting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{t('modal_midtrans_select')}</p>
                <div className="space-y-2 mb-5">
                  {methods.map(m => (
                    <button key={m.id} onClick={() => setMethod(m.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all ${method === m.id ? 'border-blue-600 bg-blue-50' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}>
                      <span className={method === m.id ? m.color : 'text-gray-400'}>{m.icon}</span>
                      <div className="text-left">
                        <span className={`text-sm font-semibold block ${method === m.id ? 'text-gray-900' : 'text-gray-500'}`}>{m.label}</span>
                        <span className="text-[10px] text-gray-400">{m.sub}</span>
                      </div>
                      {method === m.id && <CheckCircle2 size={16} className="text-blue-600 ml-auto" />}
                    </button>
                  ))}
                </div>
                <button onClick={handlePay}
                  className="w-full h-12 bg-gradient-to-r from-[#003087] to-[#0050c8] text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
                  <CreditCard size={16} /> {t('modal_midtrans_btn_pay')}
                </button>
                <p className="text-center text-[9px] text-gray-400 mt-3 flex items-center justify-center gap-1">
                  <ShieldCheck size={10} /> {lang === 'id' ? 'Transaksi aman dienkripsi oleh Midtrans' : 'Transactions securely encrypted by Midtrans'}
                </p>
              </motion.div>
            )}

            {state === 'paying' && (
              <motion.div key="paying" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="py-8 flex flex-col items-center gap-4">
                {method === 'qris' ? (
                  <>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=midtrans://pay/${settlement.amount}&bgcolor=ffffff&color=003087&margin=10`}
                      alt="QR Payment" className="rounded-xl shadow-lg border-4 border-gray-100 w-44 h-44"
                    />
                    <p className="text-sm font-bold text-gray-700">{lang === 'id' ? 'Scan QR dengan GoPay / QRIS' : 'Scan QR with GoPay / QRIS'}</p>
                    <div className="flex items-center gap-2 text-gray-400 text-xs animate-pulse">
                      <Loader2 size={14} className="animate-spin" /> {lang === 'id' ? 'Menunggu konfirmasi pembayaran...' : 'Waiting for payment confirmation...'}
                    </div>
                  </>
                ) : (
                  <>
                    <Building2 size={48} className="text-blue-600" />
                    <div className="text-center">
                      <p className="text-xs text-gray-500 mb-1">{methods.find(m => m.id === method)?.label}</p>
                      <p className="text-[10px] text-gray-400 mb-3 font-semibold">{lang === 'id' ? 'Nomor Virtual Account' : 'Virtual Account Number'}</p>
                      <div className="bg-gray-50 border-2 border-gray-200 rounded-xl px-5 py-3 text-xl font-black text-gray-800 tracking-widest">
                        {vaNumbers[method]}
                      </div>
                      <p className="text-[10px] text-gray-400 mt-2">{lang === 'id' ? 'Nominal:' : 'Amount:'} <b>Rp {settlement.amount.toLocaleString('id-ID')}</b></p>
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-xs animate-pulse">
                      <Loader2 size={14} className="animate-spin" /> {lang === 'id' ? 'Memverifikasi pembayaran...' : 'Verifying payment...'}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {state === 'success' && (
              <motion.div key="success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="py-8 flex flex-col items-center gap-4 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}>
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 size={44} className="text-green-500" />
                  </div>
                </motion.div>
                <div>
                  <p className="text-xl font-black text-gray-900">{t('modal_midtrans_success')}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Rp {settlement.amount.toLocaleString('id-ID')} {lang === 'id' ? 'telah dikonfirmasi' : 'confirmed'}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{settlement.from} → {settlement.to}</p>
                </div>
                <button onClick={handleDone}
                  className="w-full h-11 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all">
                  {lang === 'id' ? 'Kembali ke Grup' : 'Back to Group'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

/* =========================================================
   BOTTOM NAV BAR
========================================================= */
function BottomNavBar({ currentScreen, onNavigate, t }: { currentScreen: Screen; onNavigate: (s: Screen) => void; t: (key: string) => string; }) {
  return (
    <nav className="fixed bottom-0 left-0 w-full md:hidden bg-surface/95 backdrop-blur-md border-t border-outline-variant/20 shadow-lg px-6 py-2 z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {[
          { id: 'landing', label: t('nav_home'), icon: Home },
          { id: 'dashboard', label: t('nav_dashboard'), icon: ReceiptText },
          { id: 'summary', label: t('nav_summary'), icon: CreditCard },
        ].map(tab => (
          <button key={tab.id} onClick={() => onNavigate(tab.id as Screen)}
            className={`flex flex-col items-center gap-1.5 px-5 py-2 rounded-xl transition-all ${
              currentScreen === tab.id ? 'text-primary bg-primary/8' : 'text-outline hover:text-on-surface'}`}>
            <tab.icon size={19} className={currentScreen === tab.id ? 'stroke-[2.5px]' : ''} />
            <span className="text-[9px] font-black uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

/* =========================================================
   MODAL WRAPPER
========================================================= */
function ModalWrapper({ children, onClose }: { children: React.ReactNode; onClose: () => void; }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.95, opacity: 0, y: 15 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 15 }}
        className="bg-surface w-full max-w-lg rounded-3xl shadow-2xl border border-outline-variant/25 p-6 relative max-h-[92vh] flex flex-col z-10">
        {children}
      </motion.div>
    </div>
  );
}
