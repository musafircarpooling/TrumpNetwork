import { useState, useRef } from 'react';
import { useApp, getTotalWallet } from '../context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet as WalletIcon, ArrowDownRight, ArrowUpRight, ArrowRight,
  Cpu, TrendingUp, Users, Info, X, Send, Download,
  CreditCard, Bitcoin, Smartphone, Globe, Upload, CheckCircle,
  Clock, Image, ChevronRight, AlertTriangle, Copy
} from 'lucide-react';

type DepositStep = 'methods' | 'details' | 'upload' | 'confirm';

export default function Wallet() {
  const { state, dispatch } = useApp();
  const [activeModal, setActiveModal] = useState<'deposit' | 'withdraw' | 'transfer' | null>(null);
  const [amount, setAmount] = useState('');
  const [transferFrom, setTransferFrom] = useState<'mining' | 'investment' | 'referral'>('mining');
  const [filter, setFilter] = useState<string>('all');

  // Deposit flow states
  const [depositStep, setDepositStep] = useState<DepositStep>('methods');
  const [selectedMethodId, setSelectedMethodId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  const user = state.currentUser!;
  const wallet = state.wallets[user.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
  const total = getTotalWallet(wallet);
  const dark = state.darkMode;

  const enabledMethods = state.paymentMethods.filter((pm) => pm.enabled);
  const selectedMethod = enabledMethods.find((pm) => pm.id === selectedMethodId);

  // Pending deposits count
  const pendingDeposits = state.depositRequests.filter((d) => d.userId === user.id && d.status === 'pending');

  const userTxns = state.transactions
    .filter((t) => t.userId === user.id)
    .filter((t) => filter === 'all' || t.type === filter)
    .slice(-20)
    .reverse();

  const resetDepositFlow = () => {
    setDepositStep('methods');
    setSelectedMethodId(null);
    setDepositAmount('');
    setProofImage(null);
    setProofFileName('');
    setActiveModal(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'File too large. Max 5MB.', type: 'error' } });
      return;
    }

    setProofFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProofImage(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitDeposit = () => {
    const val = parseFloat(depositAmount);
    if (isNaN(val) || val <= 0 || !selectedMethod || !proofImage) return;

    dispatch({
      type: 'SUBMIT_DEPOSIT',
      payload: {
        amount: val,
        paymentMethodId: selectedMethod.id,
        paymentMethodName: selectedMethod.name,
        proofImage,
      },
    });
    resetDepositFlow();
  };

  const handleWithdraw = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;
    dispatch({ type: 'WITHDRAW', payload: val });
    setAmount('');
    setActiveModal(null);
  };

  const handleTransfer = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;
    dispatch({ type: 'TRANSFER_TO_MAIN', payload: { from: transferFrom, amount: val } });
    setAmount('');
    setActiveModal(null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getMethodIcon = (type: string) => {
    switch (type) {
      case 'bank': return CreditCard;
      case 'crypto': return Bitcoin;
      case 'mobile': return Smartphone;
      default: return Globe;
    }
  };

  const getMethodColor = (type: string) => {
    switch (type) {
      case 'bank': return 'text-blue-400 bg-blue-500/15';
      case 'crypto': return 'text-amber-400 bg-amber-500/15';
      case 'mobile': return 'text-emerald-400 bg-emerald-500/15';
      default: return 'text-purple-400 bg-purple-500/15';
    }
  };

  const balanceItems = [
    { label: 'Main Balance', value: wallet.mainBalance, icon: WalletIcon, color: 'blue', desc: 'Available for investment & withdrawal' },
    { label: 'Mining Earnings', value: wallet.miningBalance, icon: Cpu, color: 'amber', desc: 'Transfer to main wallet to use', decimals: 6 },
    { label: 'Investment Returns', value: wallet.investmentBalance, icon: TrendingUp, color: 'emerald', desc: 'Profits from completed investments' },
    { label: 'Referral Earnings', value: wallet.referralBalance, icon: Users, color: 'purple', desc: 'Commissions from your team' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'text-blue-500 bg-blue-500/20',
    amber: 'text-amber-500 bg-amber-500/20',
    emerald: 'text-emerald-500 bg-emerald-500/20',
    purple: 'text-purple-500 bg-purple-500/20',
  };

  const txnColors: Record<string, string> = {
    deposit: 'text-emerald-400',
    withdraw: 'text-red-400',
    investment: 'text-blue-400',
    profit: 'text-emerald-400',
    referral: 'text-purple-400',
    mining: 'text-amber-400',
    signup_bonus: 'text-amber-400',
    referral_bonus: 'text-purple-400',
  };

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="px-5 pt-6 pb-2">
        <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>💰 My Wallet</h1>
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Manage your funds and track all transactions
        </p>
      </div>

      <div className="px-5 space-y-5 mt-2">
        {/* Total Balance */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 p-5 border border-slate-700/50"
        >
          <p className="text-slate-400 text-xs font-medium mb-1">Total Balance</p>
          <h2 className="text-3xl font-bold text-white mb-4">${total.toFixed(2)}</h2>
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => { setActiveModal('deposit'); setDepositStep('methods'); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30"
            >
              <Download className="w-3.5 h-3.5" /> Deposit
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveModal('withdraw')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/30"
            >
              <Send className="w-3.5 h-3.5" /> Withdraw
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveModal('transfer')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-500/20 text-blue-400 text-xs font-semibold border border-blue-500/30"
            >
              <ArrowRight className="w-3.5 h-3.5" /> Transfer
            </motion.button>
          </div>
        </motion.div>

        {/* Pending Deposits Alert */}
        {pendingDeposits.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 border ${dark ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
                <Clock className="w-4.5 h-4.5 text-amber-500" />
              </div>
              <div className="flex-1">
                <p className={`text-xs font-semibold ${dark ? 'text-amber-400' : 'text-amber-700'}`}>
                  {pendingDeposits.length} Pending Deposit{pendingDeposits.length > 1 ? 's' : ''}
                </p>
                <p className={`text-[10px] ${dark ? 'text-amber-500/60' : 'text-amber-600/60'}`}>
                  Total: ${pendingDeposits.reduce((s, d) => s + d.amount, 0).toFixed(2)} — Awaiting admin approval
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Balance Breakdown */}
        <div className="space-y-2">
          {balanceItems.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              className={`rounded-2xl p-4 flex items-center gap-3 ${
                dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[item.color]}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{item.label}</p>
                <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>{item.desc}</p>
              </div>
              <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                ${item.value.toFixed(item.decimals || 2)}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Transaction History */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Transaction History</h3>
          </div>

          {/* Filters */}
          <div className="flex gap-1 mb-3 overflow-x-auto no-scrollbar pb-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'deposit', label: 'Deposits' },
              { key: 'withdraw', label: 'Withdrawals' },
              { key: 'investment', label: 'Investments' },
              { key: 'profit', label: 'Profits' },
              { key: 'referral', label: 'Referral' },
              { key: 'mining', label: 'Mining' },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap transition-all ${
                  filter === f.key
                    ? 'bg-amber-500 text-white'
                    : dark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className={`rounded-2xl overflow-hidden ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            {userTxns.length === 0 ? (
              <p className={`p-6 text-center text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                No transactions found
              </p>
            ) : (
              userTxns.map((tx, i) => {
                const isCredit = ['deposit', 'profit', 'referral', 'mining', 'signup_bonus', 'referral_bonus'].includes(tx.type);
                return (
                  <div
                    key={tx.id}
                    className={`flex items-center gap-3 px-4 py-3 ${
                      i < userTxns.length - 1 ? (dark ? 'border-b border-slate-800/50' : 'border-b border-slate-50') : ''
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      dark ? 'bg-slate-800' : 'bg-slate-100'
                    }`}>
                      {isCredit ? (
                        <ArrowDownRight className={`w-4 h-4 ${txnColors[tx.type] || 'text-slate-400'}`} />
                      ) : (
                        <ArrowUpRight className={`w-4 h-4 ${txnColors[tx.type] || 'text-slate-400'}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {tx.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                          {new Date(tx.date).toLocaleDateString()}
                        </p>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                          tx.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : tx.status === 'pending'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                    <p className={`text-xs font-bold ${isCredit ? (tx.status === 'pending' ? 'text-amber-500' : 'text-emerald-500') : 'text-red-400'}`}>
                      {isCredit ? '+' : '-'}${tx.amount.toFixed(2)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Info */}
        <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-amber-500" />
            <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>Wallet Info</p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Minimum deposit: ${state.adminSettings.minDeposit}. Minimum withdrawal: ${state.adminSettings.minWithdraw}.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Deposits are credited after admin verification of your payment proof.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Transfer mining/investment/referral earnings to main balance before investing or withdrawing.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Withdrawals are processed within 24-48 hours after admin approval.
            </p>
          </div>
        </div>
      </div>

      {/* ========== DEPOSIT MODAL (Multi-Step) ========== */}
      <AnimatePresence>
        {activeModal === 'deposit' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-end justify-center z-50"
            onClick={resetDepositFlow}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-t-3xl max-h-[92vh] overflow-y-auto ${dark ? 'bg-slate-900' : 'bg-white'}`}
            >
              {/* Header */}
              <div className="sticky top-0 z-10 px-5 pt-5 pb-3 flex items-center justify-between" style={{ background: 'inherit' }}>
                <div className={`rounded-t-3xl absolute inset-0 ${dark ? 'bg-slate-900' : 'bg-white'}`} />
                <div className="relative flex items-center gap-3">
                  {depositStep !== 'methods' && (
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        if (depositStep === 'details') setDepositStep('methods');
                        else if (depositStep === 'upload') setDepositStep('details');
                        else if (depositStep === 'confirm') setDepositStep('upload');
                      }}
                      className={`p-1.5 rounded-lg ${dark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </motion.button>
                  )}
                  <div>
                    <h3 className={`text-base font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                      {depositStep === 'methods' ? 'Select Payment Method' :
                       depositStep === 'details' ? 'Payment Details' :
                       depositStep === 'upload' ? 'Upload Proof' :
                       'Confirm Deposit'}
                    </h3>
                    <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                      Step {depositStep === 'methods' ? '1' : depositStep === 'details' ? '2' : depositStep === 'upload' ? '3' : '4'} of 4
                    </p>
                  </div>
                </div>
                <button onClick={resetDepositFlow} className={`relative ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="px-5 mb-4">
                <div className={`w-full h-1.5 rounded-full ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                    initial={{ width: '25%' }}
                    animate={{
                      width: depositStep === 'methods' ? '25%' : depositStep === 'details' ? '50%' : depositStep === 'upload' ? '75%' : '100%',
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              <div className="px-5 pb-8">
                {/* STEP 1: Select Payment Method */}
                {depositStep === 'methods' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-2"
                  >
                    {enabledMethods.length === 0 ? (
                      <div className={`text-center py-10 rounded-2xl ${dark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                        <AlertTriangle className={`w-10 h-10 mx-auto mb-3 ${dark ? 'text-slate-600' : 'text-slate-300'}`} />
                        <p className={`text-sm font-semibold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>No Payment Methods Available</p>
                        <p className={`text-[11px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                          Please contact admin to add payment methods.
                        </p>
                      </div>
                    ) : (
                      enabledMethods.map((pm) => {
                        const Icon = getMethodIcon(pm.type);
                        const colorClass = getMethodColor(pm.type);
                        return (
                          <motion.button
                            key={pm.id}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              setSelectedMethodId(pm.id);
                              setDepositStep('details');
                            }}
                            className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all border ${
                              dark
                                ? 'bg-slate-800/50 border-slate-700/50 hover:border-emerald-500/30 hover:bg-slate-800'
                                : 'bg-slate-50 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30'
                            }`}
                          >
                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorClass}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="text-left flex-1">
                              <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{pm.name}</p>
                              <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{pm.accountTitle}</p>
                            </div>
                            <ChevronRight className={`w-4 h-4 ${dark ? 'text-slate-600' : 'text-slate-300'}`} />
                          </motion.button>
                        );
                      })
                    )}

                    <div className={`mt-4 rounded-xl p-3 ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        💡 Select a payment method to see the account details. Send the payment and then upload a screenshot proof for admin verification.
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: Payment Details + Amount */}
                {depositStep === 'details' && selectedMethod && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    {/* Payment Method Card */}
                    <div className={`rounded-2xl p-4 border ${dark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center gap-3 mb-3">
                        {(() => {
                          const Icon = getMethodIcon(selectedMethod.type);
                          return (
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getMethodColor(selectedMethod.type)}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                          );
                        })()}
                        <div>
                          <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{selectedMethod.name}</p>
                          <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Send payment to the details below</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Account Title */}
                        <div>
                          <p className={`text-[10px] font-medium mb-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Account Title</p>
                          <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${dark ? 'bg-slate-900/80' : 'bg-white'}`}>
                            <p className={`text-xs font-semibold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>{selectedMethod.accountTitle}</p>
                            <button
                              onClick={() => copyToClipboard(selectedMethod.accountTitle)}
                              className="text-emerald-500 hover:text-emerald-400"
                            >
                              {copied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Account Number / Address */}
                        <div>
                          <p className={`text-[10px] font-medium mb-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                            {selectedMethod.type === 'crypto' ? 'Wallet Address' : 'Account Number'}
                          </p>
                          <div className={`flex items-center justify-between px-3 py-2.5 rounded-xl ${dark ? 'bg-slate-900/80' : 'bg-white'}`}>
                            <p className={`text-[11px] font-mono font-semibold break-all ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                              {selectedMethod.accountNumber}
                            </p>
                            <button
                              onClick={() => copyToClipboard(selectedMethod.accountNumber)}
                              className="text-emerald-500 hover:text-emerald-400 ml-2 shrink-0"
                            >
                              {copied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        {/* Extra Info */}
                        {selectedMethod.extraInfo && (
                          <div className={`rounded-xl p-3 ${dark ? 'bg-amber-500/5 border border-amber-500/10' : 'bg-amber-50 border border-amber-100'}`}>
                            <p className={`text-[10px] ${dark ? 'text-amber-400/80' : 'text-amber-700'}`}>
                              ℹ️ {selectedMethod.extraInfo}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Amount Input */}
                    <div>
                      <p className={`text-xs font-medium mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Enter Deposit Amount ($)
                      </p>
                      <input
                        type="number"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        placeholder={`Minimum $${state.adminSettings.minDeposit}`}
                        min={state.adminSettings.minDeposit}
                        step="0.01"
                        className={`w-full px-4 py-3.5 rounded-xl text-lg font-bold outline-none transition-all ${
                          dark
                            ? 'bg-slate-800 border border-slate-700 text-white focus:border-emerald-500 placeholder-slate-600'
                            : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-emerald-500 placeholder-slate-300'
                        }`}
                      />
                      <p className={`text-[10px] mt-1.5 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        Min: ${state.adminSettings.minDeposit} · Send exactly this amount to the account above
                      </p>
                    </div>

                    {/* Quick Amount Buttons */}
                    <div className="flex gap-2">
                      {[10, 50, 100, 500].map((amt) => (
                        <button
                          key={amt}
                          onClick={() => setDepositAmount(amt.toString())}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                            depositAmount === amt.toString()
                              ? 'bg-emerald-500 text-white'
                              : dark ? 'bg-slate-800 text-slate-400 border border-slate-700' : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>

                    {/* Continue Button */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        const val = parseFloat(depositAmount);
                        if (isNaN(val) || val < state.adminSettings.minDeposit) {
                          dispatch({ type: 'SET_TOAST', payload: { message: `Minimum deposit is $${state.adminSettings.minDeposit}`, type: 'error' } });
                          return;
                        }
                        setDepositStep('upload');
                      }}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                    >
                      Continue — Upload Proof <ChevronRight className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                )}

                {/* STEP 3: Upload Screenshot */}
                {depositStep === 'upload' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    {/* Summary */}
                    <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-slate-50 border border-slate-200'}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Amount</p>
                          <p className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${parseFloat(depositAmount).toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Method</p>
                          <p className={`text-xs font-semibold ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}>{selectedMethod?.name}</p>
                        </div>
                      </div>
                    </div>

                    {/* Upload Area */}
                    <div>
                      <p className={`text-xs font-medium mb-2 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Upload Payment Screenshot
                      </p>
                      <p className={`text-[10px] mb-3 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        Take a screenshot of your payment confirmation and upload it here. This helps admin verify your deposit quickly.
                      </p>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />

                      {!proofImage ? (
                        <motion.button
                          whileTap={{ scale: 0.98 }}
                          onClick={() => fileInputRef.current?.click()}
                          className={`w-full py-12 rounded-2xl border-2 border-dashed flex flex-col items-center gap-3 transition-all ${
                            dark
                              ? 'border-slate-700 hover:border-emerald-500/40 bg-slate-800/30'
                              : 'border-slate-300 hover:border-emerald-400 bg-slate-50'
                          }`}
                        >
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                            <Upload className={`w-6 h-6 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                          </div>
                          <div className="text-center">
                            <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                              Tap to upload screenshot
                            </p>
                            <p className={`text-[10px] mt-0.5 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                              PNG, JPG up to 5MB
                            </p>
                          </div>
                        </motion.button>
                      ) : (
                        <div className="space-y-3">
                          <div className={`rounded-2xl overflow-hidden border ${dark ? 'border-slate-700' : 'border-slate-200'}`}>
                            <img src={proofImage} alt="Payment proof" className="w-full max-h-64 object-contain bg-slate-950" />
                          </div>
                          <div className="flex items-center gap-3">
                            <div className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                              <Image className={`w-3.5 h-3.5 ${dark ? 'text-emerald-400' : 'text-emerald-500'}`} />
                              <p className={`text-[11px] truncate ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{proofFileName}</p>
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            </div>
                            <button
                              onClick={() => { setProofImage(null); setProofFileName(''); }}
                              className={`px-3 py-2.5 rounded-xl text-[11px] font-semibold ${
                                dark ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-red-50 text-red-500 border border-red-200'
                              }`}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Continue Button */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        if (!proofImage) {
                          dispatch({ type: 'SET_TOAST', payload: { message: 'Please upload payment screenshot', type: 'error' } });
                          return;
                        }
                        setDepositStep('confirm');
                      }}
                      disabled={!proofImage}
                      className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${
                        proofImage
                          ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                          : dark ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      Review & Submit <ChevronRight className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                )}

                {/* STEP 4: Confirm */}
                {depositStep === 'confirm' && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-4"
                  >
                    <div className={`rounded-2xl p-5 text-center ${dark ? 'bg-slate-800/50 border border-slate-700/50' : 'bg-slate-50 border border-slate-200'}`}>
                      <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 flex items-center justify-center mx-auto mb-3">
                        <Download className="w-8 h-8 text-emerald-500" />
                      </div>
                      <p className={`text-2xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${parseFloat(depositAmount).toFixed(2)}</p>
                      <p className={`text-xs mt-1 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Deposit Amount</p>
                    </div>

                    <div className={`rounded-2xl divide-y ${dark ? 'bg-slate-800/30 divide-slate-700/30' : 'bg-slate-50 divide-slate-100'}`}>
                      <div className="flex items-center justify-between px-4 py-3">
                        <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Payment Method</p>
                        <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{selectedMethod?.name}</p>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Account</p>
                        <p className={`text-[11px] font-mono ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                          {selectedMethod?.accountNumber && selectedMethod.accountNumber.length > 20
                            ? selectedMethod.accountNumber.slice(0, 10) + '...' + selectedMethod.accountNumber.slice(-8)
                            : selectedMethod?.accountNumber}
                        </p>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Proof Uploaded</p>
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                          <p className={`text-xs font-semibold text-emerald-500`}>Yes</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Status After Submit</p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold">
                          Pending Approval
                        </span>
                      </div>
                    </div>

                    <div className={`rounded-xl p-3 ${dark ? 'bg-amber-500/5 border border-amber-500/10' : 'bg-amber-50 border border-amber-100'}`}>
                      <p className={`text-[10px] leading-relaxed ${dark ? 'text-amber-400/70' : 'text-amber-700'}`}>
                        ⚠️ Your deposit will be reviewed by admin. Once your payment proof is verified, the amount will be credited to your main wallet. This usually takes 1-24 hours.
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={resetDepositFlow}
                        className={`flex-1 py-3.5 rounded-xl font-semibold text-sm ${
                          dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Cancel
                      </button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSubmitDeposit}
                        className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" /> Submit Request
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== WITHDRAW MODAL ========== */}
      <AnimatePresence>
        {activeModal === 'withdraw' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-end justify-center z-50 p-4"
            onClick={() => { setActiveModal(null); setAmount(''); }}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-3xl p-6 ${dark ? 'bg-slate-900' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Withdraw</h3>
                <button onClick={() => { setActiveModal(null); setAmount(''); }} className={dark ? 'text-slate-500' : 'text-slate-400'}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4">
                <p className={`text-xs mb-2 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Amount ($)</p>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className={`w-full px-4 py-3 rounded-xl text-lg font-bold outline-none transition-all ${
                    dark
                      ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <p className={`text-[11px] mb-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                Available: ${wallet.mainBalance.toFixed(2)} · Min: ${state.adminSettings.minWithdraw}
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => { setActiveModal(null); setAmount(''); }}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleWithdraw}
                  className="flex-1 py-3 rounded-xl font-semibold text-sm text-white shadow-lg bg-gradient-to-r from-red-500 to-red-600 shadow-red-500/25"
                >
                  Confirm
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== TRANSFER MODAL ========== */}
      <AnimatePresence>
        {activeModal === 'transfer' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-end justify-center z-50 p-4"
            onClick={() => { setActiveModal(null); setAmount(''); }}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-3xl p-6 ${dark ? 'bg-slate-900' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Transfer to Main</h3>
                <button onClick={() => { setActiveModal(null); setAmount(''); }} className={dark ? 'text-slate-500' : 'text-slate-400'}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-4">
                <p className={`text-xs mb-2 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Transfer from:</p>
                <div className="flex gap-2">
                  {([
                    { key: 'mining' as const, label: 'Mining', bal: wallet.miningBalance },
                    { key: 'investment' as const, label: 'Investment', bal: wallet.investmentBalance },
                    { key: 'referral' as const, label: 'Referral', bal: wallet.referralBalance },
                  ]).map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setTransferFrom(opt.key)}
                      className={`flex-1 p-2 rounded-xl text-center transition-all ${
                        transferFrom === opt.key
                          ? 'bg-amber-500/20 border border-amber-500/50'
                          : dark ? 'bg-slate-800 border border-slate-700' : 'bg-slate-50 border border-slate-200'
                      }`}
                    >
                      <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{opt.label}</p>
                      <p className={`text-xs font-bold mt-0.5 ${
                        transferFrom === opt.key ? 'text-amber-500' : dark ? 'text-white' : 'text-slate-900'
                      }`}>
                        ${opt.bal.toFixed(2)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <p className={`text-xs mb-2 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Amount ($)</p>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className={`w-full px-4 py-3 rounded-xl text-lg font-bold outline-none transition-all ${
                    dark
                      ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setActiveModal(null); setAmount(''); }}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleTransfer}
                  className="flex-1 py-3 rounded-xl font-semibold text-sm text-white shadow-lg bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/25"
                >
                  Confirm
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
