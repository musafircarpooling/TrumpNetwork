/*
 * ================================================================
 * 🔥 FIREBASE SERVICE — Firestore CRUD & Real-time Sync
 * ================================================================
 * 
 * This module handles all Firestore operations:
 *  - syncStateToFirebase()     → Write changed data to Firestore
 *  - loadStateFromFirebase()   → Read full state from Firestore
 *  - subscribeToAdminData()    → Real-time listeners for admin
 *  - getChangedCollections()   → Smart diff for efficient writes
 *
 * Firestore Collections:
 *  /appConfig/main          → App settings, branding, payment methods
 *  /users/{userId}          → User profiles
 *  /wallets/{userId}        → Wallet balances
 *  /investments/{id}        → Investment records
 *  /transactions/{id}       → Transaction history
 *  /notifications/{id}      → User notifications
 *  /depositRequests/{id}    → Deposit requests with status
 *
 * ================================================================
 */

import { db, FIREBASE_ENABLED } from './config';
import {
  doc,
  setDoc,
  getDocs,
  collection,
  writeBatch,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  AppState,
  User,
  Wallet,
  Investment,
  Transaction,
  Notification as AppNotification,
  DepositRequest,
  PaymentMethod,
  AdminSettings,
} from '../context';

// ════════════════════════════════════════════
// 📁 COLLECTION NAMES
// ════════════════════════════════════════════
export const COLLECTIONS = {
  APP_CONFIG: 'appConfig',
  USERS: 'users',
  WALLETS: 'wallets',
  INVESTMENTS: 'investments',
  TRANSACTIONS: 'transactions',
  NOTIFICATIONS: 'notifications',
  DEPOSIT_REQUESTS: 'depositRequests',
} as const;

// ════════════════════════════════════════════
// 🔄 SMART DIFF — Detect which collections changed
// ════════════════════════════════════════════
export function getChangedCollections(
  prev: AppState | null,
  curr: AppState
): string[] {
  if (!prev) return ['all'];
  const changed: string[] = [];

  if (prev.users !== curr.users) changed.push('users');
  if (prev.wallets !== curr.wallets) changed.push('wallets');
  if (prev.investments !== curr.investments) changed.push('investments');
  if (prev.transactions !== curr.transactions) changed.push('transactions');
  if (prev.notifications !== curr.notifications) changed.push('notifications');
  if (prev.depositRequests !== curr.depositRequests) changed.push('depositRequests');
  if (
    prev.paymentMethods !== curr.paymentMethods ||
    prev.adminSettings !== curr.adminSettings ||
    prev.appName !== curr.appName ||
    prev.appLogo !== curr.appLogo ||
    prev.configUpdatedAt !== curr.configUpdatedAt
  ) {
    changed.push('config');
  }

  return changed;
}

// ════════════════════════════════════════════
// ⬆️ SYNC STATE TO FIREBASE
// ════════════════════════════════════════════
export async function syncStateToFirebase(
  state: AppState,
  changedCollections?: string[]
): Promise<void> {
  if (!FIREBASE_ENABLED || !db) return;

  try {
    const syncAll =
      !changedCollections || changedCollections.includes('all');

    // ── 1. App Config (single document) ──
    // Logo is compressed to ~12KB, safe for Firestore's 1MB doc limit
    if (syncAll || changedCollections?.includes('config')) {
      const configData: Record<string, unknown> = {
        appName: state.appName || 'Trump Network',
        appLogo: state.appLogo || '', // Compressed base64 (~12KB), safe for Firestore
        adminSettings: JSON.parse(JSON.stringify(state.adminSettings)),
        paymentMethods: state.paymentMethods.map((pm) =>
          JSON.parse(JSON.stringify(pm))
        ),
        configUpdatedAt: state.configUpdatedAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Safety check: if appLogo somehow exceeds 500KB, strip it to prevent Firestore errors
      if (state.appLogo && state.appLogo.length > 500 * 1024) {
        console.warn('⚠️ App logo too large for Firestore, skipping logo sync. Please compress the logo.');
        configData.appLogo = '';
      }
      
      await setDoc(doc(db, COLLECTIONS.APP_CONFIG, 'main'), configData);
    }

    // ── 2. Users ──
    if (syncAll || changedCollections?.includes('users')) {
      const batchSize = 450; // Firestore batch limit is 500
      for (let i = 0; i < state.users.length; i += batchSize) {
        const chunk = state.users.slice(i, i + batchSize);
        const batch = writeBatch(db);
        for (const user of chunk) {
          batch.set(doc(db, COLLECTIONS.USERS, user.id), {
            id: user.id,
            name: user.name,
            email: user.email,
            password: user.password, // ⚠️ Production: use Firebase Auth instead
            phone: user.phone,
            referralCode: user.referralCode,
            referredBy: user.referredBy || null,
            isAdmin: user.isAdmin,
            createdAt: user.createdAt,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    // ── 3. Wallets ──
    if (syncAll || changedCollections?.includes('wallets')) {
      const entries = Object.entries(state.wallets);
      for (let i = 0; i < entries.length; i += 450) {
        const chunk = entries.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const [userId, wallet] of chunk) {
          batch.set(doc(db, COLLECTIONS.WALLETS, userId), {
            userId,
            mainBalance: wallet.mainBalance,
            miningBalance: wallet.miningBalance,
            investmentBalance: wallet.investmentBalance,
            referralBalance: wallet.referralBalance,
            bonusAmount: wallet.bonusAmount || 0,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    // ── 4. Investments ──
    if (syncAll || changedCollections?.includes('investments')) {
      for (let i = 0; i < state.investments.length; i += 450) {
        const chunk = state.investments.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const inv of chunk) {
          batch.set(doc(db, COLLECTIONS.INVESTMENTS, inv.id), {
            ...inv,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    // ── 5. Transactions (last 500) ──
    if (syncAll || changedCollections?.includes('transactions')) {
      const recent = state.transactions.slice(-500);
      for (let i = 0; i < recent.length; i += 450) {
        const chunk = recent.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const txn of chunk) {
          batch.set(doc(db, COLLECTIONS.TRANSACTIONS, txn.id), {
            ...txn,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    // ── 6. Deposit Requests ──
    // Note: proofImage (base64) is NOT synced to Firestore due to 1MB doc limit
    // In production, upload images to Firebase Storage and store the download URL
    if (syncAll || changedCollections?.includes('depositRequests')) {
      for (let i = 0; i < state.depositRequests.length; i += 450) {
        const chunk = state.depositRequests.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const dep of chunk) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { proofImage: _proof, ...depData } = dep;
          batch.set(doc(db, COLLECTIONS.DEPOSIT_REQUESTS, dep.id), {
            ...depData,
            hasProofImage: !!dep.proofImage,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    // ── 7. Notifications (last 200) ──
    if (syncAll || changedCollections?.includes('notifications')) {
      const recent = state.notifications.slice(-200);
      for (let i = 0; i < recent.length; i += 450) {
        const chunk = recent.slice(i, i + 450);
        const batch = writeBatch(db);
        for (const notif of chunk) {
          batch.set(doc(db, COLLECTIONS.NOTIFICATIONS, notif.id), {
            ...notif,
            updatedAt: new Date().toISOString(),
          });
        }
        await batch.commit();
      }
    }

    console.log(
      `%c✅ Firebase synced: ${(changedCollections || ['all']).join(', ')}`,
      'color: #10b981; font-weight: bold;'
    );
  } catch (error) {
    console.error('❌ Firebase sync error:', error);
  }
}

// ════════════════════════════════════════════
// ⬇️ LOAD STATE FROM FIREBASE
// ════════════════════════════════════════════
export async function loadStateFromFirebase(): Promise<Partial<AppState> | null> {
  if (!FIREBASE_ENABLED || !db) return null;

  try {
    const result: Partial<AppState> = {};

    // ── 1. App Config ──
    const configSnap = await getDocs(collection(db, COLLECTIONS.APP_CONFIG));
    configSnap.forEach((docSnap) => {
      if (docSnap.id === 'main') {
        const data = docSnap.data();
        result.appName = data.appName || 'Trump Network';
        // Load compressed logo from Firestore (should be ~12KB)
        if (data.appLogo !== undefined) {
          result.appLogo = data.appLogo || '';
        }
        if (data.configUpdatedAt) {
          result.configUpdatedAt = data.configUpdatedAt;
        }
        if (data.adminSettings) {
          result.adminSettings = data.adminSettings as AdminSettings;
        }
        if (data.paymentMethods && Array.isArray(data.paymentMethods)) {
          result.paymentMethods = data.paymentMethods as PaymentMethod[];
        }
      }
    });

    // ── 2. Users ──
    const usersSnap = await getDocs(collection(db, COLLECTIONS.USERS));
    const users: User[] = [];
    usersSnap.forEach((docSnap) => {
      const d = docSnap.data();
      users.push({
        id: d.id || docSnap.id,
        name: d.name || '',
        email: d.email || '',
        password: d.password || '',
        phone: d.phone || '',
        referralCode: d.referralCode || '',
        referredBy: d.referredBy || null,
        isAdmin: d.isAdmin || false,
        createdAt: d.createdAt || new Date().toISOString(),
      });
    });
    if (users.length > 0) result.users = users;

    // ── 3. Wallets ──
    const walletsSnap = await getDocs(collection(db, COLLECTIONS.WALLETS));
    const wallets: Record<string, Wallet> = {};
    walletsSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const userId = d.userId || docSnap.id;
      wallets[userId] = {
        mainBalance: d.mainBalance ?? 0,
        miningBalance: d.miningBalance ?? 0,
        investmentBalance: d.investmentBalance ?? 0,
        referralBalance: d.referralBalance ?? 0,
        bonusAmount: d.bonusAmount ?? 0,
      };
    });
    if (Object.keys(wallets).length > 0) result.wallets = wallets;

    // ── 4. Investments ──
    const investSnap = await getDocs(collection(db, COLLECTIONS.INVESTMENTS));
    const investments: Investment[] = [];
    investSnap.forEach((docSnap) => {
      const d = docSnap.data();
      investments.push({
        id: d.id || docSnap.id,
        userId: d.userId,
        plan: d.plan,
        profit: d.profit,
        totalReturn: d.totalReturn,
        startDate: d.startDate,
        endDate: d.endDate,
        status: d.status,
        profitCredited: d.profitCredited || false,
      });
    });
    if (investments.length > 0) result.investments = investments;

    // ── 5. Transactions ──
    const txnSnap = await getDocs(collection(db, COLLECTIONS.TRANSACTIONS));
    const transactions: Transaction[] = [];
    txnSnap.forEach((docSnap) => {
      const d = docSnap.data();
      transactions.push({
        id: d.id || docSnap.id,
        userId: d.userId,
        type: d.type,
        amount: d.amount,
        date: d.date,
        status: d.status,
        description: d.description,
      });
    });
    if (transactions.length > 0) {
      transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      result.transactions = transactions;
    }

    // ── 6. Deposit Requests (proofImage loaded from localStorage) ──
    const depSnap = await getDocs(collection(db, COLLECTIONS.DEPOSIT_REQUESTS));
    const depositRequests: DepositRequest[] = [];
    depSnap.forEach((docSnap) => {
      const d = docSnap.data();
      depositRequests.push({
        id: d.id || docSnap.id,
        userId: d.userId,
        amount: d.amount,
        paymentMethodId: d.paymentMethodId,
        paymentMethodName: d.paymentMethodName,
        proofImage: '', // Proof images are stored locally, not in Firestore
        status: d.status,
        date: d.date,
        processedDate: d.processedDate || undefined,
        transactionId: d.transactionId,
      });
    });
    if (depositRequests.length > 0) result.depositRequests = depositRequests;

    // ── 7. Notifications ──
    const notifSnap = await getDocs(collection(db, COLLECTIONS.NOTIFICATIONS));
    const notifications: AppNotification[] = [];
    notifSnap.forEach((docSnap) => {
      const d = docSnap.data();
      notifications.push({
        id: d.id || docSnap.id,
        userId: d.userId,
        message: d.message,
        date: d.date,
        read: d.read || false,
        type: d.type || 'info',
      });
    });
    if (notifications.length > 0) {
      notifications.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      result.notifications = notifications;
    }

    console.log(
      '%c✅ State loaded from Firebase',
      'color: #10b981; font-weight: bold;'
    );
    return result;
  } catch (error) {
    console.error('❌ Failed to load from Firebase:', error);
    return null;
  }
}

// ════════════════════════════════════════════
// 📡 REAL-TIME LISTENERS (Admin Dashboard)
// ════════════════════════════════════════════
// Sets up onSnapshot listeners for admin to see real-time updates
// Returns array of unsubscribe functions
export function subscribeToAdminData(
  onUpdate: (data: { collectionName: string; docs: Record<string, unknown>[] }) => void
): Unsubscribe[] {
  if (!FIREBASE_ENABLED || !db) return [];

  const unsubscribers: Unsubscribe[] = [];

  // Listen to deposit requests (most important for admin)
  const depUnsub = onSnapshot(
    collection(db, COLLECTIONS.DEPOSIT_REQUESTS),
    (snapshot) => {
      const docs: Record<string, unknown>[] = [];
      snapshot.forEach((docSnap) =>
        docs.push({ id: docSnap.id, ...docSnap.data() })
      );
      onUpdate({ collectionName: 'depositRequests', docs });
    },
    (error) => console.warn('Deposit listener error:', error)
  );
  unsubscribers.push(depUnsub);

  // Listen to transactions
  const txnUnsub = onSnapshot(
    collection(db, COLLECTIONS.TRANSACTIONS),
    (snapshot) => {
      const docs: Record<string, unknown>[] = [];
      snapshot.forEach((docSnap) =>
        docs.push({ id: docSnap.id, ...docSnap.data() })
      );
      onUpdate({ collectionName: 'transactions', docs });
    },
    (error) => console.warn('Transaction listener error:', error)
  );
  unsubscribers.push(txnUnsub);

  // Listen to users
  const usersUnsub = onSnapshot(
    collection(db, COLLECTIONS.USERS),
    (snapshot) => {
      const docs: Record<string, unknown>[] = [];
      snapshot.forEach((docSnap) =>
        docs.push({ id: docSnap.id, ...docSnap.data() })
      );
      onUpdate({ collectionName: 'users', docs });
    },
    (error) => console.warn('Users listener error:', error)
  );
  unsubscribers.push(usersUnsub);

  // Listen to wallets
  const walletsUnsub = onSnapshot(
    collection(db, COLLECTIONS.WALLETS),
    (snapshot) => {
      const docs: Record<string, unknown>[] = [];
      snapshot.forEach((docSnap) =>
        docs.push({ id: docSnap.id, ...docSnap.data() })
      );
      onUpdate({ collectionName: 'wallets', docs });
    },
    (error) => console.warn('Wallets listener error:', error)
  );
  unsubscribers.push(walletsUnsub);

  // Listen to investments
  const investUnsub = onSnapshot(
    collection(db, COLLECTIONS.INVESTMENTS),
    (snapshot) => {
      const docs: Record<string, unknown>[] = [];
      snapshot.forEach((docSnap) =>
        docs.push({ id: docSnap.id, ...docSnap.data() })
      );
      onUpdate({ collectionName: 'investments', docs });
    },
    (error) => console.warn('Investments listener error:', error)
  );
  unsubscribers.push(investUnsub);

  console.log(
    '%c📡 Admin real-time listeners active',
    'color: #f59e0b; font-weight: bold;'
  );

  return unsubscribers;
}
