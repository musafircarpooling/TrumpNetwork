import { useEffect, useState, useRef } from 'react';
import { useApp, getTotalWallet, getUserReferralCount } from '../context';
import { motion } from 'framer-motion';
import {
  Wallet, TrendingUp, Cpu, Users, Copy, Check,
  ArrowUpRight, ArrowDownRight, Gift, Pickaxe, DollarSign, ChevronRight, Star
} from 'lucide-react';

function AnimatedNumber({ value, decimals = 2, prefix = '$' }: { value: number; decimals?: number; prefix?: string }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef(value);

  useEffect(() => {
    const start = ref.current;
    const end = value;
    if (Math.abs(end - start) < 0.000001) { setDisplay(end); ref.current = end; return; }
    const duration = 600;
    const startTime = performance.now();
    const animate = (time: number) => {
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * eased;
      setDisplay(current);
      if (progress < 1) requestAnimationFrame(animate);
      else ref.current = end;
    };
    requestAnimationFrame(animate);
  }, [value]);

  return <span>{prefix}{display.toFixed(decimals)}</span>;
}

export default function Dashboard() {
  const { state, dispatch } = useApp();
  const [copied, setCopied] = useState(false);

  const user = state.currentUser!;
  const wallet = state.wallets[user.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
  const total = getTotalWallet(wallet);
  const referralCount = getUserReferralCount(state, user.id);
  const activeInvestments = state.investments.filter((i) => i.userId === user.id && i.status === 'active');
  const userTxns = state.transactions.filter((t) => t.userId === user.id).slice(-10).reverse();

  const copyRefCode = () => {
    navigator.clipboard.writeText(user.referralCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnWhatsApp = () => {
    const bonus = state.adminSettings.signupBonus;
    const plans = state.adminSettings.plans;
    const l1 = state.adminSettings.l1Commission;
    const l2 = state.adminSettings.l2Commission;
    const l3 = state.adminSettings.l3Commission;
    const appUrl = `https://trumpnetwork.netlify.app/?ref=${user.referralCode}`;

    const message = `🌟 *Join ${state.appName} — The Smartest Way to Grow Your Money!* 🌟

💰 *Get $${bonus} FREE Signup Bonus Instantly!*

📊 *Investment Plans:*
${plans.map(p => `✅ Invest $${p.amount} → Earn $${p.profit} profit in ${p.days} days (Total: $${p.totalReturn})`).join('\n')}

⛏️ *Auto Mining System:*
• Start earning from Day 1 — fully automated
• More referrals = Faster mining speed
• Claim earnings anytime to your wallet

👥 *3-Level Referral Rewards:*
• Level 1: ${l1}% commission
• Level 2: ${l2}% commission  
• Level 3: ${l3}% commission

🎁 *Your Exclusive Invite Code:*
📋 *${user.referralCode}*

👉 *Click below to join instantly — referral code auto-applied!*
🔗 ${appUrl}

🔐 Secure | 💳 Easy Deposits | ⚡ Fast Withdrawals

_${state.appName} — Invest • Mine • Earn_ 🚀`;

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  const dark = state.darkMode;

  const balanceCards = [
    { label: 'Main Balance', value: wallet.mainBalance, icon: Wallet, color: 'from-blue-500 to-blue-600', iconBg: 'bg-blue-500/20' },
    { label: 'Mining Earnings', value: wallet.miningBalance, icon: Pickaxe, color: 'from-amber-500 to-orange-500', iconBg: 'bg-amber-500/20', decimals: 6 },
    { label: 'Investment Returns', value: wallet.investmentBalance, icon: TrendingUp, color: 'from-emerald-500 to-emerald-600', iconBg: 'bg-emerald-500/20' },
    { label: 'Referral Bonus', value: wallet.referralBalance, icon: Users, color: 'from-purple-500 to-purple-600', iconBg: 'bg-purple-500/20' },
  ];

  const txnIcons: Record<string, { icon: typeof Wallet; color: string }> = {
    deposit: { icon: ArrowDownRight, color: 'text-emerald-400' },
    withdraw: { icon: ArrowUpRight, color: 'text-red-400' },
    investment: { icon: TrendingUp, color: 'text-blue-400' },
    profit: { icon: DollarSign, color: 'text-emerald-400' },
    referral: { icon: Users, color: 'text-purple-400' },
    mining: { icon: Cpu, color: 'text-amber-400' },
    signup_bonus: { icon: Gift, color: 'text-amber-400' },
    referral_bonus: { icon: Gift, color: 'text-purple-400' },
  };

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-purple-500/5" />
        <div className="px-5 pt-4 pb-4 relative z-10">
          <div className="mb-4">
            <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Welcome back</p>
            <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{user.name} 👋</h1>
          </div>

          {/* Total Balance Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 p-5 shadow-xl shadow-amber-500/20"
          >
            <p className="text-amber-100/80 text-xs font-medium mb-1">Total Portfolio Value</p>
            <h2 className="text-3xl font-bold text-white mb-3">
              <AnimatedNumber value={total} />
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 bg-white/20 rounded-lg px-2 py-1">
                <TrendingUp className="w-3 h-3 text-white" />
                <span className="text-white text-[10px] font-medium">{activeInvestments.length} Active Plans</span>
              </div>
              <div className="flex items-center gap-1 bg-white/20 rounded-lg px-2 py-1">
                <Users className="w-3 h-3 text-white" />
                <span className="text-white text-[10px] font-medium">{referralCount} Referrals</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="px-5 space-y-5">
        {/* Referral Code */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Star className="w-3.5 h-3.5 text-amber-500" />
                <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>Your Referral Code</p>
              </div>
              <p className="text-lg font-bold text-amber-500 tracking-wider">{user.referralCode}</p>
            </div>
            <button
              onClick={copyRefCode}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : dark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className={`text-[10px] mt-2 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
            Share your code to earn referral bonuses and boost mining speed
          </p>
        </motion.div>

        {/* WhatsApp Share Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          onClick={shareOnWhatsApp}
          className="relative cursor-pointer rounded-2xl overflow-hidden group"
        >
          {/* Background with WhatsApp green gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#25D366] to-[#128C7E] transition-all duration-300 group-hover:from-[#20BD5A] group-hover:to-[#0F7B5F]" />

          {/* Decorative circles */}
          <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/10" />
          <div className="absolute -right-2 -bottom-6 w-20 h-20 rounded-full bg-white/5" />
          <div className="absolute left-1/2 -bottom-3 w-16 h-16 rounded-full bg-white/5" />

          {/* Content */}
          <div className="relative z-10 p-4 flex items-center gap-4">
            {/* WhatsApp Icon */}
            <div className="flex-shrink-0 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
              <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </div>

            {/* Text Content */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold text-sm leading-tight">
                Share & Earn with Friends!
              </h3>
              <p className="text-white/80 text-[11px] mt-0.5 leading-snug">
                Share your referral code with friends & family via WhatsApp and earn more rewards!
              </p>
            </div>

            {/* Arrow */}
            <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1">
              <ChevronRight className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Bottom shine effect */}
          <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </motion.div>

        {/* Balance Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          {balanceCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05 }}
              className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
            >
              <div className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center mb-2`}>
                <card.icon className="w-4 h-4" style={{ color: card.color.includes('blue') ? '#3b82f6' : card.color.includes('amber') ? '#f59e0b' : card.color.includes('emerald') ? '#10b981' : '#a855f7' }} />
              </div>
              <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{card.label}</p>
              <p className={`text-sm font-bold mt-0.5 ${dark ? 'text-white' : 'text-slate-900'}`}>
                <AnimatedNumber value={card.value} decimals={card.decimals || 2} />
              </p>
            </motion.div>
          ))}
        </div>

        {/* Active Investments */}
        {activeInvestments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Active Investments</h3>
              <button
                onClick={() => dispatch({ type: 'SET_TAB', payload: 'invest' })}
                className="text-amber-500 text-xs flex items-center gap-0.5"
              >
                View All <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-2">
              {activeInvestments.slice(0, 3).map((inv) => (
                <InvestmentCard key={inv.id} investment={inv} dark={dark} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className={`text-sm font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>Recent Transactions</h3>
          <div className={`rounded-2xl overflow-hidden ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            {userTxns.length === 0 ? (
              <p className={`p-6 text-center text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                No transactions yet. Start investing to see activity here.
              </p>
            ) : (
              userTxns.map((tx, i) => {
                const info = txnIcons[tx.type] || { icon: DollarSign, color: 'text-slate-400' };
                const TxIcon = info.icon;
                const isCredit = ['deposit', 'profit', 'referral', 'mining', 'signup_bonus', 'referral_bonus'].includes(tx.type);
                return (
                  <div
                    key={tx.id}
                    className={`flex items-center gap-3 px-4 py-3 ${i < userTxns.length - 1 ? (dark ? 'border-b border-slate-800/50' : 'border-b border-slate-50') : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-xl ${dark ? 'bg-slate-800' : 'bg-slate-100'} flex items-center justify-center`}>
                      <TxIcon className={`w-4 h-4 ${info.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {tx.description}
                      </p>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        {new Date(tx.date).toLocaleDateString()} · {tx.status}
                      </p>
                    </div>
                    <p className={`text-xs font-bold ${isCredit ? 'text-emerald-500' : 'text-red-400'}`}>
                      {isCredit ? '+' : '-'}${tx.amount.toFixed(2)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>

        <p className={`text-[10px] text-center pb-4 ${dark ? 'text-slate-700' : 'text-slate-300'}`}>
          {state.appName} © 2025 · All investments carry risk
        </p>
      </div>
    </div>
  );
}

function InvestmentCard({ investment, dark }: { investment: { endDate: string; plan: number; totalReturn: number }; dark: boolean }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const end = new Date(investment.endDate).getTime();
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) { setTimeLeft('Completed'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${d}d ${h}h ${m}m ${s}s`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [investment.endDate]);

  return (
    <div className={`rounded-xl p-3 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>${investment.plan} Plan</p>
            <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Return: ${investment.totalReturn}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">
            Active
          </span>
          <p className={`text-[10px] mt-1 font-mono ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}>{timeLeft}</p>
        </div>
      </div>
    </div>
  );
}
