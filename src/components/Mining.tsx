import { useEffect, useState, useRef } from 'react';
import { useApp, getUserReferralCount } from '../context';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Zap, Users, ArrowRight, Play, Pause, TrendingUp, Info } from 'lucide-react';

function AnimNum({ value, decimals = 8, prefix = '$' }: { value: number; decimals?: number; prefix?: string }) {
  const [display, setDisplay] = useState(value);
  const ref = useRef(value);
  useEffect(() => {
    const start = ref.current;
    const end = value;
    if (Math.abs(end - start) < 0.0000001) { setDisplay(end); ref.current = end; return; }
    const dur = 400;
    const st = performance.now();
    const anim = (t: number) => {
      const p = Math.min((t - st) / dur, 1);
      setDisplay(start + (end - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(anim); else ref.current = end;
    };
    requestAnimationFrame(anim);
  }, [value]);
  return <span>{prefix}{display.toFixed(decimals)}</span>;
}

export default function Mining() {
  const { state, dispatch } = useApp();
  const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);
  const particleId = useRef(0);

  const user = state.currentUser!;
  const wallet = state.wallets[user.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
  const refCount = getUserReferralCount(state, user.id);
  const dark = state.darkMode;

  // Spawn particles when mining
  useEffect(() => {
    if (!state.miningActive) return;
    const interval = setInterval(() => {
      const id = particleId.current++;
      const x = 30 + Math.random() * 40;
      const y = 30 + Math.random() * 40;
      setParticles((prev) => [...prev.slice(-8), { id, x, y }]);
    }, 600);
    return () => clearInterval(interval);
  }, [state.miningActive]);

  const speedIncrement = state.adminSettings.miningBaseSpeed * (1 + refCount);
  const nextRefBoost = state.adminSettings.miningBaseSpeed * (2 + refCount);

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Header */}
      <div className="px-5 pt-6 pb-2">
        <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>⛏️ Mining Center</h1>
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Earn crypto automatically with our mining engine
        </p>
      </div>

      <div className="px-5 space-y-5 mt-2">
        {/* Mining Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`relative rounded-3xl p-8 overflow-hidden ${
            dark ? 'bg-slate-900 border border-slate-800' : 'bg-white border border-slate-200 shadow-lg'
          }`}
        >
          {/* Background Effects */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-orange-500/5" />
          {state.miningActive && (
            <>
              <div className="absolute inset-0 bg-gradient-to-t from-amber-500/5 to-transparent animate-pulse" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
            </>
          )}

          <div className="relative z-10 flex flex-col items-center">
            {/* Mining Circle */}
            <div className="relative mb-6">
              {/* Outer rings */}
              {state.miningActive && (
                <>
                  <div className="absolute inset-[-20px] rounded-full border-2 border-amber-500/20 animate-pulse-ring" />
                  <div className="absolute inset-[-35px] rounded-full border border-amber-500/10 animate-pulse-ring" style={{ animationDelay: '0.5s' }} />
                  <div className="absolute inset-[-50px] rounded-full border border-amber-500/5 animate-pulse-ring" style={{ animationDelay: '1s' }} />
                </>
              )}

              {/* Mining orb */}
              <motion.div
                animate={state.miningActive ? { boxShadow: ['0 0 20px rgba(245,158,11,0.3)', '0 0 50px rgba(245,158,11,0.5)', '0 0 20px rgba(245,158,11,0.3)'] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                className={`w-32 h-32 rounded-full flex items-center justify-center ${
                  state.miningActive
                    ? 'bg-gradient-to-br from-amber-400 to-orange-600'
                    : dark ? 'bg-slate-800 border-2 border-slate-700' : 'bg-slate-100 border-2 border-slate-200'
                }`}
              >
                {state.miningActive ? (
                  <div className="text-center">
                    <Cpu className="w-8 h-8 text-white mx-auto mb-1 animate-mining-spin" />
                    <p className="text-[9px] text-amber-100 font-medium">MINING</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <Cpu className={`w-8 h-8 mx-auto mb-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
                    <p className={`text-[9px] font-medium ${dark ? 'text-slate-600' : 'text-slate-400'}`}>PAUSED</p>
                  </div>
                )}
              </motion.div>

              {/* Floating particles */}
              <AnimatePresence>
                {particles.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ x: `${p.x}%`, y: `${p.y}%`, opacity: 1, scale: 1 }}
                    animate={{ y: '-30%', opacity: 0, scale: 0.3 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className="absolute text-amber-400 text-[10px] font-bold pointer-events-none"
                  >
                    +$
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Mining Balance */}
            <div className="text-center mb-4">
              <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Mining Balance</p>
              <h2 className={`text-2xl font-bold mt-1 font-mono ${dark ? 'text-white' : 'text-slate-900'}`}>
                <AnimNum value={wallet.miningBalance} />
              </h2>
            </div>

            {/* Speed Indicator */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl mb-4 ${
              dark ? 'bg-slate-800/80' : 'bg-slate-100'
            }`}>
              <Zap className={`w-3.5 h-3.5 ${state.miningActive ? 'text-amber-400' : dark ? 'text-slate-600' : 'text-slate-400'}`} />
              <span className={`text-xs font-mono ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                Speed: {state.miningSpeed.toFixed(8)}/s
              </span>
              {refCount > 0 && (
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-medium">
                  {refCount}x Boost
                </span>
              )}
            </div>

            {/* Toggle Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => dispatch({ type: 'TOGGLE_MINING' })}
              className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-semibold text-sm transition-all ${
                state.miningActive
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25'
              }`}
            >
              {state.miningActive ? (
                <><Pause className="w-4 h-4" /> Stop Mining</>
              ) : (
                <><Play className="w-4 h-4" /> Start Mining</>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Claim Button */}
        {wallet.miningBalance > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => dispatch({ type: 'CLAIM_MINING' })}
            className={`w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 ${
              dark
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
            }`}
          >
            Claim ${wallet.miningBalance.toFixed(6)} to Main Wallet
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Current Speed</p>
            </div>
            <p className={`text-sm font-bold font-mono ${dark ? 'text-white' : 'text-slate-900'}`}>
              {state.miningSpeed.toFixed(8)}
            </p>
            <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>$/second</p>
          </div>

          <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Speed Growth</p>
            </div>
            <p className={`text-sm font-bold font-mono ${dark ? 'text-white' : 'text-slate-900'}`}>
              {speedIncrement.toFixed(8)}
            </p>
            <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>per cycle</p>
          </div>

          <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-purple-500" />
              <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Referral Boost</p>
            </div>
            <p className={`text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
              {refCount > 0 ? `${refCount}x Active` : 'None'}
            </p>
            <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>{refCount} referrals</p>
          </div>

          <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-blue-500" />
              <p className={`text-xs font-medium ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Next Boost</p>
            </div>
            <p className={`text-sm font-bold font-mono ${dark ? 'text-white' : 'text-slate-900'}`}>
              {nextRefBoost.toFixed(8)}
            </p>
            <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>+1 referral needed</p>
          </div>
        </div>

        {/* Mining Info */}
        <div className={`rounded-2xl p-4 ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}>
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-amber-500" />
            <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>How Mining Works</p>
          </div>
          <div className="space-y-2">
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              • Mining starts at <span className="font-mono text-amber-500">0.00001</span> speed and increases gradually
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              • Default pattern: 0.00001 → 0.00002 → 0.00003 (linear growth)
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              • With 1 referral: 0.00001 → 0.00003 → 0.00005 (odd growth)
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              • Each additional referral increases mining growth rate progressively
            </p>
            <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              • Claim your mining earnings anytime to transfer to main wallet
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
