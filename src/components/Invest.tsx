import { useEffect, useState } from 'react';
import { useApp, getInvestableBalance, type Investment } from '../context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Clock, CheckCircle2, DollarSign, ChevronRight,
  AlertCircle, Star, Shield, Percent, Info, X, AlertTriangle, Download
} from 'lucide-react';

export default function Invest() {
  const { state, dispatch } = useApp();
  const [confirmPlan, setConfirmPlan] = useState<{ amount: number; profit: number; totalReturn: number } | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'completed'>('all');

  const user = state.currentUser!;
  const wallet = state.wallets[user.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
  const dark = state.darkMode;
  const plans = state.adminSettings.plans;

  const investableBalance = getInvestableBalance(wallet);
  const bonusAmount = Math.min(wallet.bonusAmount || 0, wallet.mainBalance);

  const userInvestments = state.investments.filter((i) => i.userId === user.id);
  const filteredInvestments = userInvestments.filter((i) => {
    if (activeFilter === 'all') return true;
    return i.status === activeFilter;
  });

  const handleInvest = () => {
    if (!confirmPlan) return;
    dispatch({ type: 'INVEST', payload: { plan: confirmPlan.amount, profit: confirmPlan.profit, totalReturn: confirmPlan.totalReturn } });
    setConfirmPlan(null);
  };

  const planGradients = [
    'from-blue-500 to-cyan-500',
    'from-amber-500 to-orange-500',
    'from-purple-500 to-pink-500',
  ];

  const planIcons = [Star, Shield, TrendingUp];

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className="px-5 pt-4 pb-2">
        <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>📈 Investment Plans</h1>
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Choose a plan and earn guaranteed profits in 7 days
        </p>
      </div>

      <div className="px-5 space-y-4 mt-2">
        {/* ⚠️ IMPORTANT NOTICE - Deposit Required */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-4 border-2 ${
            dark
              ? 'bg-amber-500/5 border-amber-500/20'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              dark ? 'bg-amber-500/20' : 'bg-amber-100'
            }`}>
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1">
              <p className={`text-xs font-bold mb-1 ${dark ? 'text-amber-400' : 'text-amber-700'}`}>
                ⚠️ Important Notice — Deposit Required
              </p>
              <div className="space-y-1">
                <p className={`text-[11px] leading-relaxed ${dark ? 'text-amber-500/80' : 'text-amber-700/80'}`}>
                  • Signup bonus of <span className="font-bold">${state.adminSettings.signupBonus}</span> <span className="font-bold underline">cannot be used</span> for investment plans.
                </p>
                <p className={`text-[11px] leading-relaxed ${dark ? 'text-amber-500/80' : 'text-amber-700/80'}`}>
                  • To subscribe to an investment plan, you must <span className="font-bold">deposit funds</span> into your wallet first.
                </p>
                <p className={`text-[11px] leading-relaxed ${dark ? 'text-amber-500/80' : 'text-amber-700/80'}`}>
                  • Go to <span className="font-bold">Wallet → Deposit</span> to add funds and start investing.
                </p>
              </div>
              {investableBalance <= 0 && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => dispatch({ type: 'SET_TAB', payload: 'wallet' })}
                  className="mt-3 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold shadow-lg shadow-amber-500/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  Deposit Now
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Balance Breakdown Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className={`rounded-2xl p-4 ${
            dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
            <p className={`text-xs font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Balance Summary</p>
          </div>

          <div className="space-y-2">
            {/* Main Balance */}
            <div className="flex items-center justify-between">
              <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Main Balance</span>
              <span className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                ${wallet.mainBalance.toFixed(2)}
              </span>
            </div>

            {/* Bonus Amount (locked) */}
            {bonusAmount > 0 && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs ${dark ? 'text-red-400/80' : 'text-red-500/80'}`}>Signup Bonus</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                    dark ? 'bg-red-500/15 text-red-400' : 'bg-red-50 text-red-500'
                  }`}>
                    LOCKED
                  </span>
                </div>
                <span className={`text-sm font-bold ${dark ? 'text-red-400/80' : 'text-red-500/80'}`}>
                  -${bonusAmount.toFixed(2)}
                </span>
              </div>
            )}

            {/* Divider */}
            <div className={`h-px ${dark ? 'bg-slate-800' : 'bg-slate-100'}`} />

            {/* Available for Investment */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-semibold ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  Available for Investment
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                  dark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  DEPOSITED
                </span>
              </div>
              <span className={`text-lg font-bold ${
                investableBalance > 0
                  ? dark ? 'text-emerald-400' : 'text-emerald-600'
                  : dark ? 'text-slate-600' : 'text-slate-400'
              }`}>
                ${investableBalance.toFixed(2)}
              </span>
            </div>
          </div>

          <p className={`text-[10px] mt-3 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
            💡 Only deposited funds can be used for investments. Transfer earnings from mining, investment returns, or referrals to main balance to increase your investable amount.
          </p>
        </motion.div>

        {/* Plans */}
        <div className="space-y-3">
          {plans.map((plan, i) => {
            const PlanIcon = planIcons[i] || Star;
            const roi = ((plan.profit / plan.amount) * 100).toFixed(0);
            const canInvest = investableBalance >= plan.amount;
            return (
              <motion.div
                key={plan.amount}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + 0.08 * i }}
                className={`rounded-2xl overflow-hidden ${
                  dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'
                }`}
              >
                {/* Plan Header */}
                <div className={`bg-gradient-to-r ${planGradients[i]} p-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <PlanIcon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white/80 text-[10px] font-medium">Invest</p>
                        <p className="text-white text-xl font-bold">${plan.amount}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 bg-white/20 rounded-lg px-2 py-1">
                        <Percent className="w-3 h-3 text-white" />
                        <span className="text-white text-xs font-bold">{roi}% ROI</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plan Details */}
                <div className="p-4">
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="text-center">
                      <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Weekly Profit</p>
                      <p className="text-sm font-bold text-emerald-500">${plan.profit}</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Total Return</p>
                      <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${plan.totalReturn}</p>
                    </div>
                    <div className="text-center">
                      <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Duration</p>
                      <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{plan.days}d</p>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      if (canInvest) {
                        setConfirmPlan({ amount: plan.amount, profit: plan.profit, totalReturn: plan.totalReturn });
                      } else {
                        dispatch({ type: 'SET_TAB', payload: 'wallet' });
                      }
                    }}
                    className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                      canInvest
                        ? `bg-gradient-to-r ${planGradients[i]} text-white shadow-md`
                        : dark
                          ? 'bg-slate-800 text-slate-500 border border-slate-700'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                    }`}
                  >
                    {canInvest ? (
                      <>Invest Now <ChevronRight className="w-4 h-4" /></>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Deposit ${plan.amount} to Invest
                      </>
                    )}
                  </motion.button>

                  {!canInvest && (
                    <p className={`text-[10px] text-center mt-2 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                      Need ${(plan.amount - investableBalance).toFixed(2)} more deposited funds
                    </p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* My Investments */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>My Investments</h3>
            <div className="flex gap-1">
              {(['all', 'active', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-medium capitalize transition-all ${
                    activeFilter === f
                      ? 'bg-amber-500 text-white'
                      : dark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredInvestments.length === 0 ? (
            <div className={`rounded-2xl p-8 text-center ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200'}`}>
              <TrendingUp className={`w-8 h-8 mx-auto mb-2 ${dark ? 'text-slate-700' : 'text-slate-300'}`} />
              <p className={`text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No investments found</p>
              <p className={`text-[10px] mt-1 ${dark ? 'text-slate-700' : 'text-slate-300'}`}>
                Deposit funds and invest to start earning
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {[...filteredInvestments].reverse().map((inv) => (
                <InvestmentItem key={inv.id} inv={inv} dark={dark} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-amber-500" />
            <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>Investment Guidelines</p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Minimum investment is $10. Profits are credited after 7 days.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • <span className="font-semibold">Signup bonus cannot be used for investment.</span> Only deposited or earned funds are eligible.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Returns include your principal + profit amount.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Profits are credited to Investment Balance automatically.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Transfer investment returns to Main Balance via Wallet to re-invest.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Referrers earn commission on your investments (3-level MLM).
            </p>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      <AnimatePresence>
        {confirmPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end justify-center z-50 p-4"
            onClick={() => setConfirmPlan(null)}
          >
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg rounded-3xl p-6 ${dark ? 'bg-slate-900' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Confirm Investment</h3>
                <button onClick={() => setConfirmPlan(null)} className={dark ? 'text-slate-500' : 'text-slate-400'}>
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className={`rounded-2xl p-4 mb-4 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                <div className="flex justify-between mb-2">
                  <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Investment Amount</span>
                  <span className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${confirmPlan.amount}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Weekly Profit</span>
                  <span className="text-sm font-bold text-emerald-500">+${confirmPlan.profit}</span>
                </div>
                <div className={`flex justify-between pt-2 border-t ${dark ? 'border-slate-700' : 'border-slate-200'}`}>
                  <span className={`text-xs font-medium ${dark ? 'text-slate-300' : 'text-slate-700'}`}>Total Return</span>
                  <span className={`text-sm font-bold ${dark ? 'text-amber-400' : 'text-amber-600'}`}>${confirmPlan.totalReturn}</span>
                </div>
              </div>

              <div className={`rounded-xl p-3 mb-4 ${dark ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-emerald-50 border border-emerald-200'}`}>
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <div>
                    <p className={`text-[11px] font-medium ${dark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                      ${confirmPlan.amount} will be deducted from your deposited balance.
                    </p>
                    <p className={`text-[10px] mt-0.5 ${dark ? 'text-emerald-500/60' : 'text-emerald-600/60'}`}>
                      Available deposited: ${investableBalance.toFixed(2)} • After investment: ${(investableBalance - confirmPlan.amount).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmPlan(null)}
                  className={`flex-1 py-3 rounded-xl font-semibold text-sm ${
                    dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleInvest}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm shadow-lg shadow-amber-500/25"
                >
                  Confirm Investment
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InvestmentItem({ inv, dark }: { inv: Investment; dark: boolean }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (inv.status === 'completed') { setTimeLeft('Completed'); return; }
    const update = () => {
      const end = new Date(inv.endDate).getTime();
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) { setTimeLeft('Processing...'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${d}d ${h}h ${m}m ${s}s`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [inv.endDate, inv.status]);

  const progress = inv.status === 'completed' ? 100 : Math.min(
    ((Date.now() - new Date(inv.startDate).getTime()) / (new Date(inv.endDate).getTime() - new Date(inv.startDate).getTime())) * 100, 100
  );

  return (
    <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
            inv.status === 'completed' ? 'bg-emerald-500/20' : 'bg-amber-500/20'
          }`}>
            {inv.status === 'completed' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <Clock className="w-4 h-4 text-amber-500" />
            )}
          </div>
          <div>
            <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>${inv.plan} Plan</p>
            <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              {new Date(inv.startDate).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className={`text-[9px] px-2 py-0.5 rounded-full font-medium ${
            inv.status === 'completed'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-amber-500/20 text-amber-400'
          }`}>
            {inv.status === 'completed' ? 'Completed' : 'Active'}
          </span>
          <p className={`text-[10px] font-mono mt-1 ${
            inv.status === 'completed' ? 'text-emerald-400' : dark ? 'text-amber-400' : 'text-amber-600'
          }`}>
            {timeLeft}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className={`w-full h-1.5 rounded-full ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={`h-full rounded-full ${
            inv.status === 'completed' ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'
          }`}
        />
      </div>

      <div className="flex items-center justify-between mt-2">
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          Profit: <span className="text-emerald-500 font-medium">+${inv.profit}</span>
        </p>
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          Return: <span className={`font-medium ${dark ? 'text-white' : 'text-slate-700'}`}>${inv.totalReturn}</span>
        </p>
      </div>
    </div>
  );
}
