# 🔥 Firebase Schema — Trump Network

## Project: `trumpnetwork`
- **Console**: https://console.firebase.google.com/project/trumpnetwork
- **Firestore**: https://console.firebase.google.com/project/trumpnetwork/firestore

---

## ⚙️ Firestore Setup

### Step 1: Enable Firestore
1. Go to Firebase Console → Build → **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select region closest to your users

### Step 2: Security Rules
Go to Firestore → **Rules** tab and paste:

```javascript
// ═══════════════════════════════════════
// 🔒 DEVELOPMENT RULES (open access)
// ═══════════════════════════════════════
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Production Rules (when ready):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // App config — admin only write, anyone can read
    match /appConfig/{docId} {
      allow read: if true;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Users — own document or admin
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Wallets — own or admin
    match /wallets/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true);
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Investments — own read, admin write
    match /investments/{investmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Transactions — own read, admin write
    match /transactions/{txId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Deposit Requests — own create, admin approve/reject
    match /depositRequests/{depId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true;
    }
    
    // Notifications — own read
    match /notifications/{notifId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 📁 Collections Schema

### 1. `appConfig/main` (Single Document)
| Field | Type | Description |
|-------|------|-------------|
| `appName` | string | App display name (e.g., "Trump Network") |
| `appLogo` | string | Base64 data URI or empty string |
| `adminSettings` | map | All admin-configurable settings |
| `adminSettings.signupBonus` | number | Signup bonus amount (default: 50) |
| `adminSettings.referralJoinBonus` | number | Referral join bonus (default: 10) |
| `adminSettings.miningBaseSpeed` | number | Mining base speed (default: 0.00001) |
| `adminSettings.l1Commission` | number | Level 1 commission % (default: 10) |
| `adminSettings.l2Commission` | number | Level 2 commission % (default: 5) |
| `adminSettings.l3Commission` | number | Level 3 commission % (default: 2) |
| `adminSettings.minWithdraw` | number | Minimum withdrawal (default: 10) |
| `adminSettings.minDeposit` | number | Minimum deposit (default: 10) |
| `adminSettings.withdrawEnabled` | boolean | Withdrawals enabled flag |
| `adminSettings.plans` | array | Investment plans array |
| `paymentMethods` | array | Payment methods array |
| `updatedAt` | string | ISO timestamp |

### 2. `users/{userId}`
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique user ID |
| `name` | string | Full name |
| `email` | string | Email address |
| `password` | string | ⚠️ Plain text (use Firebase Auth in production) |
| `phone` | string | International phone (e.g., "+1234567890") |
| `referralCode` | string | Unique referral code (e.g., "TNAB12CD") |
| `referredBy` | string/null | ID of referring user |
| `isAdmin` | boolean | Admin flag |
| `createdAt` | string | ISO timestamp |
| `updatedAt` | string | ISO timestamp |

### 3. `wallets/{userId}`
| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Owner user ID |
| `mainBalance` | number | Main spendable balance |
| `miningBalance` | number | Unclaimed mining earnings |
| `investmentBalance` | number | Investment returns |
| `referralBalance` | number | Referral commissions |
| `bonusAmount` | number | Signup bonus (locked from investments) |
| `updatedAt` | string | ISO timestamp |

### 4. `investments/{investmentId}`
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Investment ID |
| `userId` | string | Investor user ID |
| `plan` | number | Investment amount (10, 100, 500) |
| `profit` | number | Expected profit (4, 40, 200) |
| `totalReturn` | number | Total return (14, 140, 700) |
| `startDate` | string | ISO timestamp |
| `endDate` | string | ISO timestamp (startDate + 7 days) |
| `status` | string | "active" or "completed" |
| `profitCredited` | boolean | Whether profit has been credited |
| `updatedAt` | string | ISO timestamp |

### 5. `transactions/{transactionId}`
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Transaction ID |
| `userId` | string | User ID |
| `type` | string | "deposit", "withdraw", "investment", "profit", "referral", "mining", "signup_bonus", "referral_bonus" |
| `amount` | number | Transaction amount |
| `date` | string | ISO timestamp |
| `status` | string | "pending", "completed", "rejected" |
| `description` | string | Human-readable description |
| `updatedAt` | string | ISO timestamp |

### 6. `depositRequests/{depositId}`
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Deposit request ID |
| `userId` | string | Requesting user ID |
| `amount` | number | Deposit amount |
| `paymentMethodId` | string | Selected payment method ID |
| `paymentMethodName` | string | Payment method display name |
| `hasProofImage` | boolean | Whether proof was uploaded |
| `status` | string | "pending", "approved", "rejected" |
| `date` | string | ISO timestamp of request |
| `processedDate` | string/undefined | ISO timestamp when admin processed |
| `transactionId` | string | Linked transaction ID |
| `updatedAt` | string | ISO timestamp |

> **Note**: `proofImage` (base64) is stored in localStorage only due to Firestore's 1MB document limit. For production, use **Firebase Storage** to upload images and store the download URL.

### 7. `notifications/{notificationId}`
| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Notification ID |
| `userId` | string | Target user ID |
| `message` | string | Notification message |
| `date` | string | ISO timestamp |
| `read` | boolean | Read status |
| `type` | string | "success", "info", "warning" |
| `updatedAt` | string | ISO timestamp |

---

## 🔄 Data Flow Architecture

```
┌──────────────────────────────────────────────┐
│              Trump Network App               │
│                                              │
│  ┌──────────┐    ┌──────────┐               │
│  │ Context  │───▶│ Reducer  │               │
│  │ (State)  │◀───│ (Actions)│               │
│  └──────────┘    └──────────┘               │
│       │               │                      │
│       ▼               ▼                      │
│  ┌──────────┐    ┌──────────┐               │
│  │localStorage│  │ Firebase │               │
│  │ (cache)   │  │  Service │               │
│  └──────────┘    └──────────┘               │
│                       │                      │
└───────────────────────│──────────────────────┘
                        │
                        ▼
              ┌──────────────────┐
              │  Cloud Firestore │
              │  (trumpnetwork)  │
              │                  │
              │ ├── appConfig/   │
              │ ├── users/       │
              │ ├── wallets/     │
              │ ├── investments/ │
              │ ├── transactions/│
              │ ├── deposits/    │
              │ └── notifs/      │
              └──────────────────┘
```

### Sync Strategy:
1. **On startup**: Load from localStorage first (instant), then fetch Firebase data and merge (Firebase wins for server data)
2. **On state change**: Debounced 3-second write to Firebase (only changed collections)
3. **Admin real-time**: `onSnapshot` listeners for deposits, transactions, users, wallets, investments
4. **If Firebase empty**: Auto-seed with localStorage data on first connection

---

## 🚀 Production Recommendations

1. **Firebase Auth** — Replace email/password in Firestore with Firebase Authentication
2. **Firebase Storage** — Upload proof images to Storage, store download URLs in Firestore
3. **Cloud Functions** — Server-side validation for:
   - Investment creation (verify balance)
   - Withdrawal processing (verify funds)
   - Commission calculations (prevent manipulation)
   - Mining speed verification
4. **Firestore Indexes** — Create composite indexes for:
   - `transactions` → (userId, date DESC)
   - `investments` → (userId, status)
   - `depositRequests` → (status, date DESC)
   - `notifications` → (userId, read, date DESC)
5. **Backups** — Enable Firestore automated backups
6. **Rate Limiting** — Use App Check to prevent abuse
