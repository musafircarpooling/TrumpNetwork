import React, { createContext, useContext, useReducer, useEffect, useRef, useState, useCallback } from 'react';
import { FIREBASE_ENABLED } from './firebase/config';
import { syncStateToFirebase, loadStateFromFirebase, getChangedCollections, subscribeToAdminData } from './firebase/service';

// ============ TYPES ============
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  referralCode: string;
  referredBy: string | null;
  isAdmin: boolean;
  createdAt: string;
}

export interface Wallet {
  mainBalance: number;
  miningBalance: number;
  investmentBalance: number;
  referralBalance: number;
  bonusAmount?: number;
}

export interface Investment {
  id: string;
  userId: string;
  plan: number;
  profit: number;
  totalReturn: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed';
  profitCredited: boolean;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'investment' | 'profit' | 'referral' | 'mining' | 'signup_bonus' | 'referral_bonus';
  amount: number;
  date: string;
  status: 'pending' | 'completed' | 'rejected';
  description: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  date: string;
  read: boolean;
  type: 'success' | 'info' | 'warning';
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'bank' | 'crypto' | 'mobile' | 'other';
  accountTitle: string;
  accountNumber: string;
  extraInfo: string;
  enabled: boolean;
}

export interface DepositRequest {
  id: string;
  userId: string;
  amount: number;
  paymentMethodId: string;
  paymentMethodName: string;
  proofImage: string; // base64 data URI
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  processedDate?: string;
  transactionId: string; // linked transaction
}

export interface AdminSettings {
  signupBonus: number;
  referralJoinBonus: number;
  miningBaseSpeed: number;
  l1Commission: number;
  l2Commission: number;
  l3Commission: number;
  minWithdraw: number;
  minDeposit: number;
  withdrawEnabled: boolean;
  plans: { amount: number; profit: number; totalReturn: number; days: number }[];
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  wallets: Record<string, Wallet>;
  investments: Investment[];
  transactions: Transaction[];
  notifications: Notification[];
  paymentMethods: PaymentMethod[];
  depositRequests: DepositRequest[];
  miningActive: boolean;
  miningSpeed: number;
  miningStep: number;
  darkMode: boolean;
  activeTab: string;
  adminSettings: AdminSettings;
  appName: string;
  appLogo: string; // base64 data URI or empty string for default
  configUpdatedAt: string; // timestamp to track config changes for Firebase sync
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
}

type Action =
  | { type: 'SIGNUP'; payload: { name: string; email: string; password: string; phone: string; referralCode?: string } }
  | { type: 'LOGIN'; payload: { email: string; password: string } }
  | { type: 'LOGOUT' }
  | { type: 'SET_TAB'; payload: string }
  | { type: 'TOGGLE_THEME' }
  | { type: 'TOGGLE_MINING' }
  | { type: 'MINE_TICK' }
  | { type: 'CLAIM_MINING' }
  | { type: 'INVEST'; payload: { plan: number; profit: number; totalReturn: number } }
  | { type: 'CHECK_INVESTMENTS' }
  | { type: 'SUBMIT_DEPOSIT'; payload: { amount: number; paymentMethodId: string; paymentMethodName: string; proofImage: string } }
  | { type: 'WITHDRAW'; payload: number }
  | { type: 'TRANSFER_TO_MAIN'; payload: { from: 'mining' | 'investment' | 'referral'; amount: number } }
  | { type: 'SET_TOAST'; payload: { message: string; type: 'success' | 'error' | 'info' } | null }
  | { type: 'UPDATE_ADMIN_SETTINGS'; payload: Partial<AdminSettings> }
  | { type: 'UPDATE_APP_BRANDING'; payload: { appName?: string; appLogo?: string } }
  | { type: 'ADMIN_UPDATE_USER'; payload: { userId: string; updates: Partial<Wallet> } }
  | { type: 'ADMIN_PROCESS_WITHDRAWAL'; payload: { txId: string; action: 'completed' | 'rejected' } }
  | { type: 'ADMIN_PROCESS_DEPOSIT'; payload: { depositId: string; action: 'approved' | 'rejected' } }
  | { type: 'ADD_PAYMENT_METHOD'; payload: Omit<PaymentMethod, 'id'> }
  | { type: 'REMOVE_PAYMENT_METHOD'; payload: string }
  | { type: 'TOGGLE_PAYMENT_METHOD'; payload: string }
  | { type: 'READ_NOTIFICATIONS' }
  | { type: 'ADMIN_SEND_NOTIFICATION'; payload: { targetType: 'all' | 'specific'; targetUserId?: string; message: string; notifType: 'success' | 'info' | 'warning'; icon?: string } }
  | { type: 'LOAD_STATE'; payload: AppState };

// ============ HELPERS ============
const genId = () => Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
const genReferralCode = () => 'TN' + Math.random().toString(36).substring(2, 8).toUpperCase();

const defaultSettings: AdminSettings = {
  signupBonus: 50,
  referralJoinBonus: 10,
  miningBaseSpeed: 0.00001,
  l1Commission: 10,
  l2Commission: 5,
  l3Commission: 2,
  minWithdraw: 200,
  minDeposit: 10,
  withdrawEnabled: true,
  plans: [
    { amount: 10, profit: 4, totalReturn: 14, days: 7 },
    { amount: 100, profit: 40, totalReturn: 140, days: 7 },
    { amount: 500, profit: 200, totalReturn: 700, days: 7 },
  ],
};

const defaultPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm_bank_01',
    name: 'Bank Transfer',
    type: 'bank',
    accountTitle: 'Trump Network LLC',
    accountNumber: '1234-5678-9012-3456',
    extraInfo: 'Branch: Main Street Branch, Swift: TNBKUS33',
    enabled: true,
  },
  {
    id: 'pm_crypto_01',
    name: 'Bitcoin (BTC)',
    type: 'crypto',
    accountTitle: 'BTC Wallet',
    accountNumber: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    extraInfo: 'Send only BTC to this address. Min confirmation: 3',
    enabled: true,
  },
  {
    id: 'pm_crypto_02',
    name: 'USDT (TRC20)',
    type: 'crypto',
    accountTitle: 'USDT TRC20 Wallet',
    accountNumber: 'TBdbXePvMt5kPZxwxW2dvcyZ7T1eNvuJca',
    extraInfo: 'TRC20 network only. Do not send from other networks.',
    enabled: true,
  },
];

const initialState: AppState = {
  currentUser: null,
  users: [
    {
      id: 'admin001',
      name: 'Admin',
      email: 'admin@trumpnetwork.com',
      password: 'admin123',
      phone: '0000000000',
      referralCode: 'TNADMIN',
      referredBy: null,
      isAdmin: true,
      createdAt: new Date().toISOString(),
    },
  ],
  wallets: {
    admin001: { mainBalance: 100000, miningBalance: 0, investmentBalance: 0, referralBalance: 0, bonusAmount: 0 },
  },
  investments: [],
  transactions: [],
  notifications: [],
  paymentMethods: defaultPaymentMethods,
  depositRequests: [],
  miningActive: false,
  miningSpeed: 0.00001,
  miningStep: 0,
  darkMode: false,
  activeTab: 'home',
  adminSettings: defaultSettings,
  appName: 'Trump Network',
  appLogo: '', // empty = use default letter logo
  configUpdatedAt: new Date().toISOString(),
  toast: null,
};

// ============ UTILITY FUNCTIONS ============
export function getUserReferralCount(state: AppState, userId: string): number {
  return state.users.filter((u) => u.referredBy === userId).length;
}

export function getL1Refs(state: AppState, userId: string): User[] {
  return state.users.filter((u) => u.referredBy === userId);
}

export function getL2Refs(state: AppState, userId: string): User[] {
  const l1Ids = getL1Refs(state, userId).map((u) => u.id);
  return state.users.filter((u) => u.referredBy && l1Ids.includes(u.referredBy));
}

export function getL3Refs(state: AppState, userId: string): User[] {
  const l2Ids = getL2Refs(state, userId).map((u) => u.id);
  return state.users.filter((u) => u.referredBy && l2Ids.includes(u.referredBy));
}

export function getTotalWallet(wallet: Wallet): number {
  return wallet.mainBalance + wallet.miningBalance + wallet.investmentBalance + wallet.referralBalance;
}

export function getInvestableBalance(wallet: Wallet): number {
  const effectiveBonus = Math.min(wallet.bonusAmount || 0, wallet.mainBalance);
  return Math.max(0, wallet.mainBalance - effectiveBonus);
}

export function getUserMiningSpeed(state: AppState, userId: string): number {
  const refCount = getUserReferralCount(state, userId);
  const base = state.adminSettings.miningBaseSpeed;
  const increment = base * (1 + refCount);
  return increment;
}

// ============ REDUCER ============
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...action.payload, toast: null };

    case 'SIGNUP': {
      const { name, email, password, phone, referralCode } = action.payload;
      if (state.users.find((u) => u.email === email)) {
        return { ...state, toast: { message: 'Email already registered!', type: 'error' } };
      }
      const newId = genId();
      const newRefCode = genReferralCode();
      let referredByUser: User | undefined;
      let referredById: string | null = null;

      if (referralCode) {
        referredByUser = state.users.find((u) => u.referralCode === referralCode);
        if (!referredByUser) {
          return { ...state, toast: { message: 'Invalid referral code!', type: 'error' } };
        }
        referredById = referredByUser.id;
      }

      const newUser: User = {
        id: newId,
        name,
        email,
        password,
        phone,
        referralCode: newRefCode,
        referredBy: referredById,
        isAdmin: false,
        createdAt: new Date().toISOString(),
      };

      const newWallet: Wallet = {
        mainBalance: state.adminSettings.signupBonus,
        miningBalance: 0,
        investmentBalance: 0,
        referralBalance: 0,
        bonusAmount: state.adminSettings.signupBonus,
      };

      const newTransactions: Transaction[] = [
        {
          id: genId(),
          userId: newId,
          type: 'signup_bonus',
          amount: state.adminSettings.signupBonus,
          date: new Date().toISOString(),
          status: 'completed',
          description: `Welcome bonus of $${state.adminSettings.signupBonus}`,
        },
      ];

      const newNotifications: Notification[] = [
        {
          id: genId(),
          userId: newId,
          message: `Welcome to ${state.appName}! $${state.adminSettings.signupBonus} bonus credited to your wallet (bonus cannot be used for investments).`,
          date: new Date().toISOString(),
          read: false,
          type: 'success',
        },
      ];

      let updatedWallets = { ...state.wallets, [newId]: newWallet };
      let updatedNotifs = [...state.notifications, ...newNotifications];
      let updatedTxns = [...state.transactions, ...newTransactions];

      // Referral bonuses
      if (referredByUser) {
        const bonus = state.adminSettings.referralJoinBonus;
        const refWallet = updatedWallets[referredByUser.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
        updatedWallets = {
          ...updatedWallets,
          [referredByUser.id]: { ...refWallet, referralBalance: refWallet.referralBalance + bonus },
        };
        updatedTxns.push({
          id: genId(),
          userId: referredByUser.id,
          type: 'referral_bonus',
          amount: bonus,
          date: new Date().toISOString(),
          status: 'completed',
          description: `L1 referral bonus - ${name} joined`,
        });
        updatedNotifs.push({
          id: genId(),
          userId: referredByUser.id,
          message: `${name} joined using your referral! $${bonus} bonus credited.`,
          date: new Date().toISOString(),
          read: false,
          type: 'success',
        });

        // L2 bonus
        if (referredByUser.referredBy) {
          const l2User = state.users.find((u) => u.id === referredByUser!.referredBy);
          if (l2User) {
            const l2Bonus = state.adminSettings.referralJoinBonus * 0.5;
            const l2Wallet = updatedWallets[l2User.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
            updatedWallets = {
              ...updatedWallets,
              [l2User.id]: { ...l2Wallet, referralBalance: l2Wallet.referralBalance + l2Bonus },
            };
            updatedTxns.push({
              id: genId(),
              userId: l2User.id,
              type: 'referral_bonus',
              amount: l2Bonus,
              date: new Date().toISOString(),
              status: 'completed',
              description: `L2 referral bonus - ${name} joined`,
            });

            // L3 bonus
            if (l2User.referredBy) {
              const l3User = state.users.find((u) => u.id === l2User.referredBy);
              if (l3User) {
                const l3Bonus = state.adminSettings.referralJoinBonus * 0.25;
                const l3Wallet = updatedWallets[l3User.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
                updatedWallets = {
                  ...updatedWallets,
                  [l3User.id]: { ...l3Wallet, referralBalance: l3Wallet.referralBalance + l3Bonus },
                };
                updatedTxns.push({
                  id: genId(),
                  userId: l3User.id,
                  type: 'referral_bonus',
                  amount: l3Bonus,
                  date: new Date().toISOString(),
                  status: 'completed',
                  description: `L3 referral bonus - ${name} joined`,
                });
              }
            }
          }
        }
      }

      return {
        ...state,
        users: [...state.users, newUser],
        wallets: updatedWallets,
        transactions: updatedTxns,
        notifications: updatedNotifs,
        currentUser: newUser,
        miningSpeed: state.adminSettings.miningBaseSpeed,
        miningStep: 0,
        activeTab: 'home',
        toast: { message: 'Account created successfully! Welcome bonus credited.', type: 'success' },
      };
    }

    case 'LOGIN': {
      const user = state.users.find((u) => u.email === action.payload.email && u.password === action.payload.password);
      if (!user) {
        return { ...state, toast: { message: 'Invalid email or password!', type: 'error' } };
      }
      const refCount = getUserReferralCount(state, user.id);
      const speed = state.adminSettings.miningBaseSpeed * (1 + refCount);
      return {
        ...state,
        currentUser: user,
        miningSpeed: speed,
        miningStep: 0,
        miningActive: false,
        activeTab: 'home',
        toast: { message: `Welcome back, ${user.name}!`, type: 'success' },
      };
    }

    case 'LOGOUT':
      return { ...state, currentUser: null, miningActive: false, activeTab: 'home', toast: null };

    case 'SET_TAB':
      return { ...state, activeTab: action.payload };

    case 'TOGGLE_THEME':
      return { ...state, darkMode: !state.darkMode };

    case 'TOGGLE_MINING': {
      if (!state.currentUser) return state;
      return { ...state, miningActive: !state.miningActive };
    }

    case 'MINE_TICK': {
      if (!state.currentUser || !state.miningActive) return state;
      const userId = state.currentUser.id;
      const wallet = state.wallets[userId];
      if (!wallet) return state;

      const refCount = getUserReferralCount(state, userId);
      const baseSpeed = state.adminSettings.miningBaseSpeed;
      const stepIncrement = baseSpeed * (1 + refCount);
      const newStep = state.miningStep + 1;
      const currentSpeed = baseSpeed + newStep * stepIncrement * 0.01;

      return {
        ...state,
        wallets: {
          ...state.wallets,
          [userId]: { ...wallet, miningBalance: wallet.miningBalance + currentSpeed },
        },
        miningSpeed: currentSpeed,
        miningStep: newStep,
      };
    }

    case 'CLAIM_MINING': {
      if (!state.currentUser) return state;
      const userId = state.currentUser.id;
      const wallet = state.wallets[userId];
      if (!wallet || wallet.miningBalance <= 0) return state;

      const amount = wallet.miningBalance;
      return {
        ...state,
        wallets: {
          ...state.wallets,
          [userId]: { ...wallet, mainBalance: wallet.mainBalance + amount, miningBalance: 0 },
        },
        transactions: [
          ...state.transactions,
          {
            id: genId(),
            userId,
            type: 'mining',
            amount,
            date: new Date().toISOString(),
            status: 'completed',
            description: 'Mining earnings claimed',
          },
        ],
        miningStep: 0,
        toast: { message: `$${amount.toFixed(6)} mining earnings claimed!`, type: 'success' },
      };
    }

    case 'INVEST': {
      if (!state.currentUser) return state;
      const userId = state.currentUser.id;
      const wallet = state.wallets[userId];
      if (!wallet) return state;
      const { plan, profit, totalReturn } = action.payload;

      // Check investable balance (excluding bonus)
      const investable = getInvestableBalance(wallet);
      if (investable < plan) {
        return {
          ...state,
          toast: {
            message: 'Insufficient deposited balance! Bonus cannot be used for investments. Please deposit funds first.',
            type: 'error',
          },
        };
      }

      const startDate = new Date();
      const endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000);
      const investmentId = genId();

      // Commission to referrers
      let updatedWallets = {
        ...state.wallets,
        [userId]: { ...wallet, mainBalance: wallet.mainBalance - plan },
      };
      let updatedTxns = [
        ...state.transactions,
        {
          id: genId(),
          userId,
          type: 'investment' as const,
          amount: plan,
          date: startDate.toISOString(),
          status: 'completed' as const,
          description: `Investment of $${plan} - Expected return $${totalReturn}`,
        },
      ];

      const user = state.currentUser;
      if (user.referredBy) {
        const l1Ref = state.users.find((u) => u.id === user.referredBy);
        if (l1Ref) {
          const l1Comm = plan * (state.adminSettings.l1Commission / 100);
          const l1W = updatedWallets[l1Ref.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
          updatedWallets = { ...updatedWallets, [l1Ref.id]: { ...l1W, referralBalance: l1W.referralBalance + l1Comm } };
          updatedTxns.push({
            id: genId(), userId: l1Ref.id, type: 'referral', amount: l1Comm,
            date: startDate.toISOString(), status: 'completed',
            description: `L1 commission from ${user.name}'s $${plan} investment`,
          });

          if (l1Ref.referredBy) {
            const l2Ref = state.users.find((u) => u.id === l1Ref.referredBy);
            if (l2Ref) {
              const l2Comm = plan * (state.adminSettings.l2Commission / 100);
              const l2W = updatedWallets[l2Ref.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
              updatedWallets = { ...updatedWallets, [l2Ref.id]: { ...l2W, referralBalance: l2W.referralBalance + l2Comm } };
              updatedTxns.push({
                id: genId(), userId: l2Ref.id, type: 'referral', amount: l2Comm,
                date: startDate.toISOString(), status: 'completed',
                description: `L2 commission from ${user.name}'s $${plan} investment`,
              });

              if (l2Ref.referredBy) {
                const l3Ref = state.users.find((u) => u.id === l2Ref.referredBy);
                if (l3Ref) {
                  const l3Comm = plan * (state.adminSettings.l3Commission / 100);
                  const l3W = updatedWallets[l3Ref.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
                  updatedWallets = { ...updatedWallets, [l3Ref.id]: { ...l3W, referralBalance: l3W.referralBalance + l3Comm } };
                  updatedTxns.push({
                    id: genId(), userId: l3Ref.id, type: 'referral', amount: l3Comm,
                    date: startDate.toISOString(), status: 'completed',
                    description: `L3 commission from ${user.name}'s $${plan} investment`,
                  });
                }
              }
            }
          }
        }
      }

      return {
        ...state,
        wallets: updatedWallets,
        investments: [
          ...state.investments,
          {
            id: investmentId,
            userId,
            plan,
            profit,
            totalReturn,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            status: 'active',
            profitCredited: false,
          },
        ],
        transactions: updatedTxns,
        notifications: [
          ...state.notifications,
          {
            id: genId(),
            userId,
            message: `$${plan} investment activated! Profit of $${profit} will be credited in 7 days.`,
            date: startDate.toISOString(),
            read: false,
            type: 'info',
          },
        ],
        toast: { message: `$${plan} investment activated successfully!`, type: 'success' },
      };
    }

    case 'CHECK_INVESTMENTS': {
      const now = new Date();
      let updatedInvestments = [...state.investments];
      let updatedWallets = { ...state.wallets };
      let updatedTxns = [...state.transactions];
      let updatedNotifs = [...state.notifications];
      let changed = false;

      updatedInvestments = updatedInvestments.map((inv) => {
        if (inv.status === 'active' && new Date(inv.endDate) <= now && !inv.profitCredited) {
          changed = true;
          const wallet = updatedWallets[inv.userId] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
          updatedWallets = {
            ...updatedWallets,
            [inv.userId]: {
              ...wallet,
              investmentBalance: wallet.investmentBalance + inv.totalReturn,
            },
          };
          updatedTxns.push({
            id: genId(),
            userId: inv.userId,
            type: 'profit',
            amount: inv.totalReturn,
            date: now.toISOString(),
            status: 'completed',
            description: `Investment profit - $${inv.plan} plan returned $${inv.totalReturn}`,
          });
          updatedNotifs.push({
            id: genId(),
            userId: inv.userId,
            message: `Your $${inv.plan} investment is complete! $${inv.totalReturn} credited to your investment balance.`,
            date: now.toISOString(),
            read: false,
            type: 'success',
          });
          return { ...inv, status: 'completed' as const, profitCredited: true };
        }
        return inv;
      });

      if (!changed) return state;
      return { ...state, investments: updatedInvestments, wallets: updatedWallets, transactions: updatedTxns, notifications: updatedNotifs };
    }

    // ===== NEW: SUBMIT DEPOSIT REQUEST (Pending until admin approves) =====
    case 'SUBMIT_DEPOSIT': {
      if (!state.currentUser) return state;
      const userId = state.currentUser.id;
      const { amount, paymentMethodId, paymentMethodName, proofImage } = action.payload;

      if (amount < state.adminSettings.minDeposit) {
        return { ...state, toast: { message: `Minimum deposit is $${state.adminSettings.minDeposit}`, type: 'error' } };
      }

      const txId = genId();
      const depositId = genId();
      const now = new Date().toISOString();

      const newTx: Transaction = {
        id: txId,
        userId,
        type: 'deposit',
        amount,
        date: now,
        status: 'pending',
        description: `Deposit $${amount} via ${paymentMethodName} — Awaiting admin approval`,
      };

      const newDepositReq: DepositRequest = {
        id: depositId,
        userId,
        amount,
        paymentMethodId,
        paymentMethodName,
        proofImage,
        status: 'pending',
        date: now,
        transactionId: txId,
      };

      const newNotif: Notification = {
        id: genId(),
        userId,
        message: `Your deposit request of $${amount} via ${paymentMethodName} has been submitted. It will be credited after admin approval.`,
        date: now,
        read: false,
        type: 'info',
      };

      // Notify admin
      const adminNotif: Notification = {
        id: genId(),
        userId: 'admin001',
        message: `New deposit request: $${amount} from ${state.currentUser.name} via ${paymentMethodName}. Please review the proof and approve.`,
        date: now,
        read: false,
        type: 'warning',
      };

      return {
        ...state,
        transactions: [...state.transactions, newTx],
        depositRequests: [...state.depositRequests, newDepositReq],
        notifications: [...state.notifications, newNotif, adminNotif],
        toast: { message: 'Deposit request submitted! Awaiting admin approval.', type: 'success' },
      };
    }

    // ===== NEW: ADMIN PROCESS DEPOSIT =====
    case 'ADMIN_PROCESS_DEPOSIT': {
      const { depositId, action: depAction } = action.payload;
      const deposit = state.depositRequests.find((d) => d.id === depositId);
      if (!deposit) return state;

      const now = new Date().toISOString();

      // Update deposit request status
      const updatedDeposits = state.depositRequests.map((d) =>
        d.id === depositId ? { ...d, status: depAction, processedDate: now } : d
      );

      // Update linked transaction status
      const updatedTxns = state.transactions.map((tx) => {
        if (tx.id === deposit.transactionId) {
          return {
            ...tx,
            status: depAction === 'approved' ? ('completed' as const) : ('rejected' as const),
            description: depAction === 'approved'
              ? `Deposit $${deposit.amount} via ${deposit.paymentMethodName} — Approved`
              : `Deposit $${deposit.amount} via ${deposit.paymentMethodName} — Rejected`,
          };
        }
        return tx;
      });

      let updatedWallets = { ...state.wallets };
      const userNotifs: Notification[] = [];

      if (depAction === 'approved') {
        // Credit amount to user wallet
        const wallet = updatedWallets[deposit.userId] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0, bonusAmount: 0 };
        updatedWallets = {
          ...updatedWallets,
          [deposit.userId]: {
            ...wallet,
            mainBalance: wallet.mainBalance + deposit.amount,
          },
        };
        userNotifs.push({
          id: genId(),
          userId: deposit.userId,
          message: `Your deposit of $${deposit.amount} via ${deposit.paymentMethodName} has been approved and credited to your wallet! 🎉`,
          date: now,
          read: false,
          type: 'success',
        });
      } else {
        userNotifs.push({
          id: genId(),
          userId: deposit.userId,
          message: `Your deposit request of $${deposit.amount} via ${deposit.paymentMethodName} has been rejected. Please contact support or try again.`,
          date: now,
          read: false,
          type: 'warning',
        });
      }

      return {
        ...state,
        depositRequests: updatedDeposits,
        transactions: updatedTxns,
        wallets: updatedWallets,
        notifications: [...state.notifications, ...userNotifs],
        toast: { message: `Deposit ${depAction}!`, type: depAction === 'approved' ? 'success' : 'info' },
      };
    }

    // ===== Payment Method Management =====
    case 'ADD_PAYMENT_METHOD': {
      const newMethod: PaymentMethod = {
        id: genId(),
        ...action.payload,
      };
      return {
        ...state,
        paymentMethods: [...state.paymentMethods, newMethod],
        configUpdatedAt: new Date().toISOString(),
        toast: { message: 'Payment method added!', type: 'success' },
      };
    }

    case 'REMOVE_PAYMENT_METHOD': {
      return {
        ...state,
        paymentMethods: state.paymentMethods.filter((pm) => pm.id !== action.payload),
        configUpdatedAt: new Date().toISOString(),
        toast: { message: 'Payment method removed!', type: 'info' },
      };
    }

    case 'TOGGLE_PAYMENT_METHOD': {
      return {
        ...state,
        paymentMethods: state.paymentMethods.map((pm) =>
          pm.id === action.payload ? { ...pm, enabled: !pm.enabled } : pm
        ),
        configUpdatedAt: new Date().toISOString(),
        toast: { message: 'Payment method updated!', type: 'success' },
      };
    }

    case 'WITHDRAW': {
      if (!state.currentUser) return state;
      const userId = state.currentUser.id;
      const wallet = state.wallets[userId];
      if (!wallet) return state;

      if (wallet.mainBalance < action.payload) {
        return { ...state, toast: { message: 'Insufficient main balance!', type: 'error' } };
      }
      if (action.payload < state.adminSettings.minWithdraw) {
        return { ...state, toast: { message: `Minimum withdrawal is $${state.adminSettings.minWithdraw}`, type: 'error' } };
      }
      if (!state.adminSettings.withdrawEnabled) {
        return { ...state, toast: { message: 'Withdrawals are temporarily disabled.', type: 'error' } };
      }

      return {
        ...state,
        wallets: {
          ...state.wallets,
          [userId]: { ...wallet, mainBalance: wallet.mainBalance - action.payload },
        },
        transactions: [
          ...state.transactions,
          {
            id: genId(),
            userId,
            type: 'withdraw',
            amount: action.payload,
            date: new Date().toISOString(),
            status: 'pending',
            description: `Withdrawal request of $${action.payload}`,
          },
        ],
        toast: { message: 'Withdrawal request submitted!', type: 'success' },
      };
    }

    case 'TRANSFER_TO_MAIN': {
      if (!state.currentUser) return state;
      const userId = state.currentUser.id;
      const wallet = state.wallets[userId];
      if (!wallet) return state;
      const { from, amount } = action.payload;

      const sourceKey = from === 'mining' ? 'miningBalance' : from === 'investment' ? 'investmentBalance' : 'referralBalance';
      if (wallet[sourceKey] < amount) {
        return { ...state, toast: { message: 'Insufficient balance!', type: 'error' } };
      }

      return {
        ...state,
        wallets: {
          ...state.wallets,
          [userId]: {
            ...wallet,
            mainBalance: wallet.mainBalance + amount,
            [sourceKey]: wallet[sourceKey] - amount,
          },
        },
        toast: { message: `$${amount.toFixed(2)} transferred to main balance!`, type: 'success' },
      };
    }

    case 'SET_TOAST':
      return { ...state, toast: action.payload };

    case 'UPDATE_ADMIN_SETTINGS':
      return { ...state, adminSettings: { ...state.adminSettings, ...action.payload }, configUpdatedAt: new Date().toISOString(), toast: { message: 'Settings updated!', type: 'success' } };

    case 'UPDATE_APP_BRANDING': {
      const updates: Partial<AppState> = {};
      if (action.payload.appName !== undefined) updates.appName = action.payload.appName;
      if (action.payload.appLogo !== undefined) updates.appLogo = action.payload.appLogo;
      return { ...state, ...updates, configUpdatedAt: new Date().toISOString(), toast: { message: 'App branding updated!', type: 'success' } };
    }

    case 'ADMIN_UPDATE_USER': {
      const { userId, updates } = action.payload;
      const wallet = state.wallets[userId] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
      return {
        ...state,
        wallets: { ...state.wallets, [userId]: { ...wallet, ...updates } },
        toast: { message: 'User wallet updated!', type: 'success' },
      };
    }

    case 'ADMIN_PROCESS_WITHDRAWAL': {
      const { txId, action: txAction } = action.payload;
      const updatedTxns = state.transactions.map((tx) => {
        if (tx.id === txId) return { ...tx, status: txAction as 'completed' | 'rejected' };
        return tx;
      });

      if (txAction === 'rejected') {
        const tx = state.transactions.find((t) => t.id === txId);
        if (tx) {
          const wallet = state.wallets[tx.userId];
          if (wallet) {
            return {
              ...state,
              transactions: updatedTxns,
              wallets: { ...state.wallets, [tx.userId]: { ...wallet, mainBalance: wallet.mainBalance + tx.amount } },
              toast: { message: 'Withdrawal rejected and amount refunded.', type: 'info' },
            };
          }
        }
      }

      return { ...state, transactions: updatedTxns, toast: { message: `Withdrawal ${txAction}!`, type: 'success' } };
    }

    case 'ADMIN_SEND_NOTIFICATION': {
      const { targetType, targetUserId, message, notifType } = action.payload;
      const now = new Date().toISOString();
      const newNotifs: Notification[] = [];

      if (targetType === 'all') {
        // Send to all non-admin users
        state.users
          .filter((u) => !u.isAdmin)
          .forEach((u) => {
            newNotifs.push({
              id: genId(),
              userId: u.id,
              message,
              date: now,
              read: false,
              type: notifType,
            });
          });
        if (newNotifs.length === 0) {
          return { ...state, toast: { message: 'No users to send notifications to.', type: 'error' } };
        }
        return {
          ...state,
          notifications: [...state.notifications, ...newNotifs],
          toast: { message: `Notification sent to all ${newNotifs.length} users!`, type: 'success' },
        };
      } else if (targetType === 'specific' && targetUserId) {
        const targetUser = state.users.find((u) => u.id === targetUserId);
        if (!targetUser) {
          return { ...state, toast: { message: 'User not found!', type: 'error' } };
        }
        newNotifs.push({
          id: genId(),
          userId: targetUserId,
          message,
          date: now,
          read: false,
          type: notifType,
        });
        return {
          ...state,
          notifications: [...state.notifications, ...newNotifs],
          toast: { message: `Notification sent to ${targetUser.name}!`, type: 'success' },
        };
      }
      return state;
    }

    case 'READ_NOTIFICATIONS': {
      if (!state.currentUser) return state;
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.userId === state.currentUser!.id ? { ...n, read: true } : n
        ),
      };
    }

    default:
      return state;
  }
}

// ============ CONTEXT ============
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem('trump_network_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...init,
          ...parsed,
          toast: null,
          miningActive: false,
          paymentMethods: parsed.paymentMethods || init.paymentMethods,
          depositRequests: parsed.depositRequests || init.depositRequests,
          appName: parsed.appName || init.appName,
          appLogo: parsed.appLogo !== undefined ? parsed.appLogo : init.appLogo,
          configUpdatedAt: parsed.configUpdatedAt || init.configUpdatedAt,
        };
      }
    } catch { /* ignore */ }
    return init;
  });

  const [firebaseLoaded, setFirebaseLoaded] = useState(false);

  // Load from Firebase on first mount (merge with localStorage)
  const loadFirebaseData = useCallback(async () => {
    if (!FIREBASE_ENABLED || firebaseLoaded) return;
    try {
      const fbData = await loadStateFromFirebase();
      if (fbData && fbData.users && fbData.users.length > 0) {
        // ── SMART MERGE: Compare timestamps for config data ──
        // Config (logo, payment methods, admin settings) uses timestamp comparison
        // User data (users, wallets, etc.) always takes Firebase as source of truth
        const localConfigTime = new Date(state.configUpdatedAt || '2000-01-01').getTime();
        const fbConfigTime = new Date(fbData.configUpdatedAt || '2000-01-01').getTime();
        const localConfigIsNewer = localConfigTime > fbConfigTime;

        if (localConfigIsNewer) {
          console.log('%c📌 Local config is newer — keeping local logo, payment methods, settings', 'color: #f59e0b; font-weight: bold;');
        } else {
          console.log('%c☁️ Firebase config is newer — using Firebase logo, payment methods, settings', 'color: #3b82f6; font-weight: bold;');
        }

        const merged: AppState = {
          ...state,
          // User data: Firebase is source of truth (multi-device sync)
          users: fbData.users || state.users,
          wallets: fbData.wallets || state.wallets,
          investments: fbData.investments || state.investments,
          transactions: fbData.transactions || state.transactions,
          notifications: fbData.notifications || state.notifications,
          depositRequests: fbData.depositRequests || state.depositRequests,
          // Config data: NEWER timestamp wins
          paymentMethods: localConfigIsNewer ? state.paymentMethods : (fbData.paymentMethods || state.paymentMethods),
          adminSettings: localConfigIsNewer ? state.adminSettings : (fbData.adminSettings || state.adminSettings),
          appName: localConfigIsNewer ? state.appName : (fbData.appName || state.appName),
          appLogo: localConfigIsNewer ? state.appLogo : (fbData.appLogo !== undefined ? fbData.appLogo : state.appLogo),
          configUpdatedAt: localConfigIsNewer ? state.configUpdatedAt : (fbData.configUpdatedAt || state.configUpdatedAt),
          // Keep local UI state
          currentUser: state.currentUser,
          miningActive: false,
          miningSpeed: state.miningSpeed,
          miningStep: state.miningStep,
          darkMode: state.darkMode,
          activeTab: state.activeTab,
          toast: null,
        };
        // Merge deposit proofImages from localStorage (not stored in Firebase)
        if (state.depositRequests.length > 0 && merged.depositRequests) {
          merged.depositRequests = merged.depositRequests.map((dr) => {
            const localDr = state.depositRequests.find((l) => l.id === dr.id);
            if (localDr && localDr.proofImage && !dr.proofImage) {
              return { ...dr, proofImage: localDr.proofImage };
            }
            return dr;
          });
        }
        dispatch({ type: 'LOAD_STATE', payload: merged });

        // If local config was newer, immediately sync it TO Firebase
        if (localConfigIsNewer) {
          console.log('%c📤 Syncing newer local config to Firebase...', 'color: #f59e0b; font-weight: bold;');
          syncStateToFirebase(merged, ['config']);
        }

        console.log('%c🔄 Firebase data merged with local state', 'color: #10b981; font-weight: bold;');
      } else {
        // Firebase is empty — seed it with current localStorage data
        console.log('%c📤 Seeding Firebase with initial data...', 'color: #f59e0b; font-weight: bold;');
        await syncStateToFirebase(state, ['all']);
        console.log('%c✅ Firebase seeded successfully', 'color: #10b981; font-weight: bold;');
      }
    } catch (err) {
      console.warn('⚠️ Firebase load failed, continuing with localStorage:', err);
    }
    setFirebaseLoaded(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseLoaded]);

  useEffect(() => {
    loadFirebaseData();
  }, [loadFirebaseData]);

  // Save to localStorage
  useEffect(() => {
    const toSave = { ...state, toast: null, miningActive: false };
    localStorage.setItem('trump_network_state', JSON.stringify(toSave));
  }, [state]);

  // Check investments periodically
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'CHECK_INVESTMENTS' });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Mining tick
  useEffect(() => {
    if (!state.miningActive) return;
    const interval = setInterval(() => {
      dispatch({ type: 'MINE_TICK' });
    }, 800);
    return () => clearInterval(interval);
  }, [state.miningActive]);

  // ═══ FIREBASE SYNC ═══
  // Debounced sync to Firestore — only syncs changed collections
  const lastSyncedRef = useRef<AppState | null>(null);

  useEffect(() => {
    if (!FIREBASE_ENABLED) return;

    const changed = getChangedCollections(lastSyncedRef.current, state);
    if (changed.length === 0) return;

    // Config changes (logo, payment methods, settings) sync fast (500ms)
    // Other data syncs with normal debounce (2s)
    const hasConfigChange = changed.includes('config');
    const debounceMs = hasConfigChange ? 500 : 2000;

    const syncTimer = setTimeout(() => {
      syncStateToFirebase(state, changed);
      lastSyncedRef.current = state;
    }, debounceMs);

    return () => clearTimeout(syncTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.users,
    state.wallets,
    state.investments,
    state.transactions,
    state.notifications,
    state.depositRequests,
    state.paymentMethods,
    state.adminSettings,
    state.appName,
    state.appLogo,
    state.configUpdatedAt,
  ]);

  // Real-time Firestore listeners for admin dashboard
  useEffect(() => {
    if (!FIREBASE_ENABLED) return;
    if (!state.currentUser?.isAdmin) return;

    const unsubscribers = subscribeToAdminData(({ collectionName, docs }) => {
      console.log(
        `🔄 Firebase real-time: ${collectionName} updated (${docs.length} docs)`
      );
    });

    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentUser?.isAdmin]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
