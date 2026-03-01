import { useApp, getL1Refs, getL2Refs, getL3Refs } from '../context';
import { motion } from 'framer-motion';
import { Users, UserPlus, DollarSign, Copy, Check, Info, ChevronDown, ChevronUp, Shield, Share2, MessageCircle, ExternalLink } from 'lucide-react';
import { useState } from 'react';

export default function Team() {
  const { state } = useApp();
  const [expandedLevel, setExpandedLevel] = useState<number | null>(1);
  const [copied, setCopied] = useState(false);

  const user = state.currentUser!;
  const dark = state.darkMode;

  const l1 = getL1Refs(state, user.id);
  const l2 = getL2Refs(state, user.id);
  const l3 = getL3Refs(state, user.id);
  const totalTeam = l1.length + l2.length + l3.length;

  const referralTxns = state.transactions.filter(
    (t) => t.userId === user.id && (t.type === 'referral' || t.type === 'referral_bonus')
  );
  const totalEarnings = referralTxns.reduce((sum, t) => sum + t.amount, 0);

  const copyRefCode = () => {
    navigator.clipboard.writeText(user.referralCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnWhatsApp = () => {
    const appName = state.appName || 'Trump Network';
    const bonus = state.adminSettings.signupBonus;
    const plans = state.adminSettings.plans;
    const highestReturn = plans.length > 0 ? plans[plans.length - 1] : null;
    const l1Comm = state.adminSettings.l1Commission;
    const appUrl = `https://trumpnetwork.netlify.app/?ref=${user.referralCode}`;

    const message = `🌟 *${appName} — Your Gateway to Smart Earnings!* 🌟

Hey! I've been using *${appName}* and it's an amazing investment & mining platform. I wanted to share this incredible opportunity with you! 💰

🎁 *Join now and get $${bonus} FREE Signup Bonus!*

📊 *Investment Plans:*
${plans.map((p) => `   💎 Invest $${p.amount} → Earn $${p.profit} profit in ${p.days} days (Total: $${p.totalReturn})`).join('\n')}

⛏️ *Auto Mining System:*
   • Start mining instantly — earn while you sleep!
   • Refer friends to boost your mining speed 🚀

👥 *Referral Rewards:*
   • Earn ${l1Comm}% commission on your team's investments
   • 3-Level MLM earning structure
   • Every referral increases your mining speed!

${highestReturn ? `📈 *Top earners are making $${highestReturn.profit}+ weekly!*` : ''}

🔐 Secure | 💳 Easy Deposits | ⚡ Fast Withdrawals

👉 *Click below to join — my referral code is auto-applied!*
🔗 ${appUrl}

📋 Or use my code manually: *${user.referralCode}*

_${appName} — Invest • Mine • Earn_ 💎`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const levels = [
    { level: 1, label: 'Level 1 (Direct)', members: l1, commission: state.adminSettings.l1Commission, color: 'amber' },
    { level: 2, label: 'Level 2', members: l2, commission: state.adminSettings.l2Commission, color: 'blue' },
    { level: 3, label: 'Level 3', members: l3, commission: state.adminSettings.l3Commission, color: 'purple' },
  ];

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="px-5 pt-6 pb-2">
        <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>👥 My Team</h1>
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Build your network and earn commissions on 3 levels
        </p>
      </div>

      <div className="px-5 space-y-5 mt-2">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 text-center ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
          >
            <Users className="w-5 h-5 mx-auto mb-1.5 text-amber-500" />
            <p className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{totalTeam}</p>
            <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Total Team</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className={`rounded-2xl p-4 text-center ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
          >
            <UserPlus className="w-5 h-5 mx-auto mb-1.5 text-emerald-500" />
            <p className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{l1.length}</p>
            <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Direct Refs</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`rounded-2xl p-4 text-center ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
          >
            <DollarSign className="w-5 h-5 mx-auto mb-1.5 text-blue-500" />
            <p className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${totalEarnings.toFixed(2)}</p>
            <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Total Earned</p>
          </motion.div>
        </div>

        {/* Referral Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 p-5 shadow-lg shadow-amber-500/20"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-amber-100/80 text-xs font-medium">Your Referral Code</p>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15">
              <Share2 className="w-3 h-3 text-white/70" />
              <span className="text-[10px] text-white/70 font-medium">Share & Earn</span>
            </div>
          </div>

          {/* Code Display */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 mb-3 border border-white/10">
            <p className="text-white text-2xl font-bold tracking-[0.25em] text-center font-mono">{user.referralCode}</p>
          </div>

          <p className="text-amber-100/70 text-[11px] text-center mb-4">
            💰 Earn <span className="text-white font-bold">${state.adminSettings.referralJoinBonus}</span> for every friend who joins using your code
          </p>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button
              onClick={copyRefCode}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 active:scale-[0.97] text-white text-xs font-semibold transition-all"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
            <button
              onClick={shareOnWhatsApp}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#22c55e] active:scale-[0.97] text-white text-xs font-semibold transition-all shadow-lg shadow-green-600/30"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Share via WhatsApp
            </button>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <MessageCircle className="w-3 h-3 text-white/50" />
              <span className="text-[10px] text-white/60">{l1.length} friends joined</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ExternalLink className="w-3 h-3 text-white/50" />
              <span className="text-[10px] text-white/60">Share to grow faster</span>
            </div>
          </div>
        </motion.div>

        {/* Commission Structure */}
        <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
          <h3 className={`text-xs font-semibold mb-3 ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
            Commission Structure
          </h3>
          <div className="flex gap-2">
            {levels.map((l) => (
              <div
                key={l.level}
                className={`flex-1 rounded-xl p-3 text-center ${
                  dark ? 'bg-slate-800' : 'bg-slate-50'
                }`}
              >
                <p className={`text-lg font-bold ${
                  l.color === 'amber' ? 'text-amber-500' : l.color === 'blue' ? 'text-blue-500' : 'text-purple-500'
                }`}>
                  {l.commission}%
                </p>
                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Level {l.level}</p>
              </div>
            ))}
          </div>
          <p className={`text-[10px] mt-2 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
            Commission earned on each investment made by team members
          </p>
        </div>

        {/* Team Members by Level */}
        <div className="space-y-3">
          {levels.map((l) => (
            <motion.div
              key={l.level}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * l.level }}
              className={`rounded-2xl overflow-hidden ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
            >
              <button
                onClick={() => setExpandedLevel(expandedLevel === l.level ? null : l.level)}
                className="w-full flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    l.color === 'amber' ? 'bg-amber-500/20' : l.color === 'blue' ? 'bg-blue-500/20' : 'bg-purple-500/20'
                  }`}>
                    <Shield className={`w-4 h-4 ${
                      l.color === 'amber' ? 'text-amber-500' : l.color === 'blue' ? 'text-blue-500' : 'text-purple-500'
                    }`} />
                  </div>
                  <div className="text-left">
                    <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{l.label}</p>
                    <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {l.members.length} members · {l.commission}% commission
                    </p>
                  </div>
                </div>
                {expandedLevel === l.level ? (
                  <ChevronUp className={`w-4 h-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
                ) : (
                  <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
                )}
              </button>

              {expandedLevel === l.level && (
                <div className={`border-t ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                  {l.members.length === 0 ? (
                    <p className={`p-4 text-center text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                      No members at this level yet
                    </p>
                  ) : (
                    l.members.map((member, i) => (
                      <div
                        key={member.id}
                        className={`flex items-center gap-3 px-4 py-3 ${
                          i < l.members.length - 1 ? (dark ? 'border-b border-slate-800/50' : 'border-b border-slate-50') : ''
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className={`text-xs font-medium ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                            {member.name}
                          </p>
                          <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                            Joined {new Date(member.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium">
                          Active
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Info */}
        <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-amber-500" />
            <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>MLM System</p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Share your referral code to invite people and earn bonuses.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Level 1 (Direct): {state.adminSettings.l1Commission}% commission on investments.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • Level 2: {state.adminSettings.l2Commission}% commission. Level 3: {state.adminSettings.l3Commission}% commission.
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
              • More referrals = faster mining speed + higher earnings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
