import { useEffect, useRef, useState } from 'react';
import { AppProvider, useApp } from './context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Cpu, TrendingUp, Users, Wallet, Shield, X, CheckCircle, AlertCircle, Info,
  Menu, Moon, Sun, Bell, LogOut, ChevronRight, User,
  FileText, Lock, Scale, HelpCircle, Mail
} from 'lucide-react';

import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Mining from './components/Mining';
import Invest from './components/Invest';
import Team from './components/Team';
import WalletPage from './components/Wallet';
import Admin from './components/Admin';
import { WhitePaper, PrivacyPolicy, TermsConditions, HelpSupport, ContactUs } from './components/Pages';

function AppContent() {
  const { state, dispatch } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [initialRefCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      // Clean the URL without reloading
      const url = new URL(window.location.href);
      url.searchParams.delete('ref');
      window.history.replaceState({}, '', url.pathname);
    }
    return ref || '';
  });

  const sidebarRef = useRef<HTMLDivElement>(null);

  // Sidebar auto-scroll from bottom to top
  useEffect(() => {
    if (sidebarOpen && sidebarRef.current) {
      const el = sidebarRef.current;
      // Start from bottom
      el.scrollTop = el.scrollHeight;
      
      // Slow scroll to top after slide-in animation starts
      const timer = setTimeout(() => {
        let animId: number;
        const scrollUp = () => {
          if (el.scrollTop > 0) {
            el.scrollTop -= 2;
            animId = requestAnimationFrame(scrollUp);
          }
        };
        animId = requestAnimationFrame(scrollUp);

        // Stop if user manually scrolls
        const stopScroll = () => {
          cancelAnimationFrame(animId);
        };
        el.addEventListener('wheel', stopScroll, { once: true });
        el.addEventListener('touchstart', stopScroll, { once: true });

        return () => {
          cancelAnimationFrame(animId);
          el.removeEventListener('wheel', stopScroll);
          el.removeEventListener('touchstart', stopScroll);
        };
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [sidebarOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (state.toast) {
      const timer = setTimeout(() => dispatch({ type: 'SET_TOAST', payload: null }), 3000);
      return () => clearTimeout(timer);
    }
  }, [state.toast, dispatch]);

  // Apply dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
    document.body.style.backgroundColor = state.darkMode ? '#020617' : '#f8fafc';
  }, [state.darkMode]);

  if (!state.currentUser) {
    return (
      <div className="max-w-lg mx-auto min-h-screen relative">
        <Auth initialRefCode={initialRefCode} />
        <Toast toast={state.toast} onDismiss={() => dispatch({ type: 'SET_TOAST', payload: null })} />
      </div>
    );
  }

  const dark = state.darkMode;
  const isAdmin = state.currentUser.isAdmin;
  const user = state.currentUser;
  const unreadNotifs = state.notifications.filter((n) => n.userId === user.id && !n.read);
  const userNotifs = state.notifications.filter((n) => n.userId === user.id).slice(-15).reverse();

  const tabs = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'mine', label: 'Mine', icon: Cpu },
    { key: 'invest', label: 'Invest', icon: TrendingUp },
    { key: 'team', label: 'Team', icon: Users },
    { key: 'wallet', label: 'Wallet', icon: Wallet },
    ...(isAdmin ? [{ key: 'admin', label: 'Admin', icon: Shield }] : []),
  ];

  const sidebarItems = [
    { key: 'home', label: 'Dashboard', icon: Home, desc: 'Overview & balances' },
    { key: 'mine', label: 'Mining', icon: Cpu, desc: 'Mine & earn crypto' },
    { key: 'invest', label: 'Investments', icon: TrendingUp, desc: 'Plans & returns' },
    { key: 'team', label: 'My Team', icon: Users, desc: 'Referrals & MLM' },
    { key: 'wallet', label: 'Wallet', icon: Wallet, desc: 'Deposit & withdraw' },
    ...(isAdmin ? [{ key: 'admin', label: 'Admin Panel', icon: Shield, desc: 'Manage platform' }] : []),
  ];

  const renderScreen = () => {
    switch (state.activeTab) {
      case 'home': return <Dashboard />;
      case 'mine': return <Mining />;
      case 'invest': return <Invest />;
      case 'team': return <Team />;
      case 'wallet': return <WalletPage />;
      case 'admin': return isAdmin ? <Admin /> : <Dashboard />;
      case 'whitepaper': return <WhitePaper />;
      case 'privacy': return <PrivacyPolicy />;
      case 'terms': return <TermsConditions />;
      case 'help': return <HelpSupport />;
      case 'contact': return <ContactUs />;
      default: return <Dashboard />;
    }
  };

  const handleNavClick = (key: string) => {
    dispatch({ type: 'SET_TAB', payload: key });
    setSidebarOpen(false);
    setShowNotifs(false);
  };

  return (
    <div className={`max-w-lg mx-auto min-h-screen relative ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      
      {/* ===== GLOBAL HEADER ===== */}
      <div className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-40`}>
        <div className={`${dark ? 'bg-slate-950/95' : 'bg-slate-50/95'} backdrop-blur-xl`}>
          <div className="flex items-center justify-between px-4 h-14">
            {/* Hamburger Menu */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => { setSidebarOpen(true); setShowNotifs(false); }}
              className={`p-2.5 rounded-xl transition-colors ${
                dark ? 'hover:bg-slate-800/80 text-slate-400' : 'hover:bg-slate-200/80 text-slate-600'
              }`}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
            
            {/* App Title */}
            <div className="flex items-center gap-2">
              {state.appLogo ? (
                <img src={state.appLogo} alt={state.appName} className="w-7 h-7 rounded-lg object-cover shadow-lg shadow-amber-500/20" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <span className="text-white text-[11px] font-black">{state.appName.charAt(0)}</span>
                </div>
              )}
              <span className={`text-sm font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
                {state.appName}
              </span>
            </div>
            
            {/* Notification Bell */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setShowNotifs(!showNotifs);
                if (!showNotifs) dispatch({ type: 'READ_NOTIFICATIONS' });
              }}
              className={`p-2.5 rounded-xl relative transition-colors ${
                dark ? 'hover:bg-slate-800/80 text-slate-400' : 'hover:bg-slate-200/80 text-slate-600'
              }`}
            >
              <Bell className="w-5 h-5" />
              {unreadNotifs.length > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 rounded-full text-[8px] text-white flex items-center justify-center font-bold shadow-lg"
                >
                  {unreadNotifs.length > 9 ? '9+' : unreadNotifs.length}
                </motion.span>
              )}
            </motion.button>
          </div>
          <div className={`h-px ${dark ? 'bg-slate-800/60' : 'bg-slate-200/60'}`} />
        </div>

        {/* Notification Dropdown */}
        <AnimatePresence>
          {showNotifs && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className={`mx-3 mt-1 rounded-2xl overflow-hidden shadow-2xl ${
                dark
                  ? 'bg-slate-900 border border-slate-800 shadow-black/40'
                  : 'bg-white border border-slate-200 shadow-slate-200/60'
              }`}
            >
              <div className={`px-4 py-3 border-b flex items-center justify-between ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <p className={`text-xs font-bold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>Notifications</p>
                <button onClick={() => setShowNotifs(false)} className={`${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {userNotifs.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell className={`w-6 h-6 mx-auto mb-2 ${dark ? 'text-slate-700' : 'text-slate-300'}`} />
                    <p className={`text-xs ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No notifications yet</p>
                  </div>
                ) : (
                  userNotifs.map((n, i) => (
                    <div key={n.id} className={`px-4 py-3 ${i < userNotifs.length - 1 ? (dark ? 'border-b border-slate-800/50' : 'border-b border-slate-50') : ''}`}>
                      <p className={`text-[11px] leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{n.message}</p>
                      <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        {new Date(n.date).toLocaleDateString()} · {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ===== SIDEBAR OVERLAY ===== */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            
            {/* Sidebar Panel */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className={`fixed top-0 left-0 h-full w-[290px] z-50 flex flex-col ${
                dark ? 'bg-slate-900' : 'bg-white'
              } shadow-2xl shadow-black/30`}
            >
              {/* User Profile Section */}
              <div className="p-5 pb-4">
                <div className="flex items-center justify-between mb-4">
                  {state.appLogo ? (
                    <img src={state.appLogo} alt={state.appName} className="w-14 h-14 rounded-2xl object-cover shadow-lg shadow-amber-500/25" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-amber-500/25">
                      <User className="w-7 h-7 text-white" />
                    </div>
                  )}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSidebarOpen(false)}
                    className={`p-2 rounded-xl ${
                      dark ? 'hover:bg-slate-800 text-slate-500' : 'hover:bg-slate-100 text-slate-400'
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
                <h3 className={`text-base font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                  {user.name}
                </h3>
                <p className={`text-xs mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                  {user.email}
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <span className="text-[10px] px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 font-semibold tracking-wider">
                    {user.referralCode}
                  </span>
                  {isAdmin && (
                    <span className="text-[10px] px-2.5 py-1 rounded-lg bg-red-500/15 text-red-400 font-semibold">
                      ADMIN
                    </span>
                  )}
                </div>
              </div>

              <div className={`h-px mx-5 ${dark ? 'bg-slate-800' : 'bg-slate-100'}`} />

              {/* Dark/Light Mode Toggle — Top of Sidebar */}
              <div className="px-3 pt-3 pb-1">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    dark
                      ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    dark ? 'bg-amber-500/15' : 'bg-amber-100'
                  }`}>
                    {dark ? <Sun className="w-[18px] h-[18px] text-amber-400" /> : <Moon className="w-[18px] h-[18px] text-amber-600" />}
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-[13px] font-semibold">{dark ? 'Light Mode' : 'Dark Mode'}</p>
                    <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {dark ? 'Switch to light theme' : 'Switch to dark theme'}
                    </p>
                  </div>
                  <div className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    dark ? 'bg-amber-500 justify-end' : 'bg-slate-300 justify-start'
                  }`}>
                    <motion.div
                      layout
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className="w-5 h-5 rounded-full bg-white shadow-sm"
                    />
                  </div>
                </motion.button>
              </div>

              {/* Navigation Items */}
              <div ref={sidebarRef} className="flex-1 overflow-y-auto py-3 px-3">
                <p className={`text-[10px] font-bold uppercase tracking-widest px-3 mb-2.5 ${
                  dark ? 'text-slate-600' : 'text-slate-400'
                }`}>
                  Navigation
                </p>
                
                <div className="space-y-0.5">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = state.activeTab === item.key;
                    return (
                      <motion.button
                        key={item.key}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleNavClick(item.key)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          isActive
                            ? dark
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-amber-50 text-amber-600'
                            : dark
                              ? 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? dark ? 'bg-amber-500/20' : 'bg-amber-100'
                            : dark ? 'bg-slate-800' : 'bg-slate-100'
                        }`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </div>
                        <div className="text-left flex-1 min-w-0">
                          <p className="text-[13px] font-semibold">{item.label}</p>
                          <p className={`text-[10px] ${
                            isActive
                              ? dark ? 'text-amber-500/60' : 'text-amber-600/60'
                              : dark ? 'text-slate-600' : 'text-slate-400'
                          }`}>
                            {item.desc}
                          </p>
                        </div>
                        <ChevronRight className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? dark ? 'text-amber-500/40' : 'text-amber-600/40'
                            : dark ? 'text-slate-700' : 'text-slate-300'
                        }`} />
                      </motion.button>
                    );
                  })}
                </div>

                <div className={`h-px my-4 mx-2 ${dark ? 'bg-slate-800' : 'bg-slate-100'}`} />

                <p className={`text-[10px] font-bold uppercase tracking-widest px-3 mb-2.5 ${
                  dark ? 'text-slate-600' : 'text-slate-400'
                }`}>
                  Legal & Support
                </p>

                <div className="space-y-0.5 mb-4">
                  {[
                    { key: 'whitepaper', label: 'White Paper', icon: FileText, desc: 'Platform documentation' },
                    { key: 'privacy', label: 'Privacy Policy', icon: Lock, desc: 'Data protection info' },
                    { key: 'terms', label: 'Terms & Conditions', icon: Scale, desc: 'Usage agreement' },
                    { key: 'help', label: 'Help & Support', icon: HelpCircle, desc: 'FAQs & guides' },
                    { key: 'contact', label: 'Contact Us', icon: Mail, desc: 'Get in touch' },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = state.activeTab === item.key;
                    return (
                      <motion.button
                        key={item.key}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleNavClick(item.key)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                          isActive
                            ? dark
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-amber-50 text-amber-600'
                            : dark
                              ? 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? dark ? 'bg-amber-500/20' : 'bg-amber-100'
                            : dark ? 'bg-slate-800' : 'bg-slate-100'
                        }`}>
                          <Icon className="w-[18px] h-[18px]" />
                        </div>
                        <div className="text-left flex-1 min-w-0">
                          <p className="text-[13px] font-semibold">{item.label}</p>
                          <p className={`text-[10px] ${
                            isActive
                              ? dark ? 'text-amber-500/60' : 'text-amber-600/60'
                              : dark ? 'text-slate-600' : 'text-slate-400'
                          }`}>
                            {item.desc}
                          </p>
                        </div>
                        <ChevronRight className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? dark ? 'text-amber-500/40' : 'text-amber-600/40'
                            : dark ? 'text-slate-700' : 'text-slate-300'
                        }`} />
                      </motion.button>
                    );
                  })}
                </div>

                <div className={`h-px my-4 mx-2 ${dark ? 'bg-slate-800' : 'bg-slate-100'}`} />

                {/* Notifications Quick Link */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSidebarOpen(false);
                    setTimeout(() => setShowNotifs(true), 300);
                    dispatch({ type: 'READ_NOTIFICATIONS' });
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all mt-0.5 ${
                    dark
                      ? 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center relative ${
                    dark ? 'bg-slate-800' : 'bg-slate-100'
                  }`}>
                    <Bell className="w-[18px] h-[18px]" />
                    {unreadNotifs.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[8px] text-white flex items-center justify-center font-bold">
                        {unreadNotifs.length}
                      </span>
                    )}
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-[13px] font-semibold">Notifications</p>
                    <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                      {unreadNotifs.length > 0 ? `${unreadNotifs.length} unread` : 'All caught up'}
                    </p>
                  </div>
                </motion.button>
              </div>

              {/* Logout Button - Fixed at bottom */}
              <div className={`p-4 border-t ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSidebarOpen(false);
                    setTimeout(() => dispatch({ type: 'LOGOUT' }), 200);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    dark
                      ? 'text-red-400 hover:bg-red-500/10 border border-red-500/20'
                      : 'text-red-500 hover:bg-red-50 border border-red-200'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    dark ? 'bg-red-500/10' : 'bg-red-50'
                  }`}>
                    <LogOut className="w-[18px] h-[18px]" />
                  </div>
                  <div className="text-left">
                    <p className="text-[13px] font-semibold">Logout</p>
                    <p className={`text-[10px] ${dark ? 'text-red-500/50' : 'text-red-400/70'}`}>
                      Sign out of your account
                    </p>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== Screen Content ===== */}
      <div className="pt-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ===== Bottom Navigation ===== */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-40">
        <div className={`mx-3 mb-3 rounded-2xl px-2 py-2 flex items-center justify-around shadow-xl ${
          dark
            ? 'bg-slate-900/95 border border-slate-800/80 shadow-black/30 backdrop-blur-xl'
            : 'bg-white/95 border border-slate-200/80 shadow-slate-200/50 backdrop-blur-xl'
        }`}>
          {tabs.map((tab) => {
            const isActive = state.activeTab === tab.key;
            const Icon = tab.icon;
            return (
              <motion.button
                key={tab.key}
                whileTap={{ scale: 0.9 }}
                onClick={() => { dispatch({ type: 'SET_TAB', payload: tab.key }); setShowNotifs(false); }}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all relative ${
                  isActive
                    ? 'text-amber-500'
                    : dark ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-amber-500/10 rounded-xl"
                    transition={{ type: 'spring', duration: 0.4 }}
                  />
                )}
                <Icon className={`w-5 h-5 relative z-10 ${isActive ? 'text-amber-500' : ''}`} />
                <span className={`text-[9px] font-medium relative z-10 ${isActive ? 'text-amber-500' : ''}`}>
                  {tab.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Toast */}
      <Toast toast={state.toast} onDismiss={() => dispatch({ type: 'SET_TOAST', payload: null })} />
    </div>
  );
}

function Toast({ toast, onDismiss }: { toast: { message: string; type: string } | null; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -50, x: '-50%' }}
          className="fixed top-16 left-1/2 z-[100] max-w-sm w-[calc(100%-2rem)]"
        >
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl shadow-xl backdrop-blur-lg ${
              toast.type === 'success'
                ? 'bg-emerald-500/90 text-white'
                : toast.type === 'error'
                ? 'bg-red-500/90 text-white'
                : 'bg-blue-500/90 text-white'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0" />
            )}
            <p className="text-xs font-medium flex-1">{toast.message}</p>
            <button onClick={onDismiss} className="shrink-0 opacity-70 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
