import { useState } from 'react';
import { useApp } from '../context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Users, Shield, DollarSign, Cpu, Percent,
  ChevronDown, ChevronUp, Check, X, AlertCircle, Save,
  CreditCard, Bitcoin, Smartphone, Globe, Plus, Trash2,
  Eye, Download, Clock, Image, Palette, Upload, Type, Loader2,
  Megaphone, Send, UserCheck, Globe2, Search, Info, Gift, AlertTriangle, Bell, Wrench
} from 'lucide-react';
import { compressImageFile, formatImageSize } from '../utils/imageCompressor';

export default function Admin() {
  const { state, dispatch } = useApp();
  const [expandedSection, setExpandedSection] = useState<string | null>('deposits');
  const dark = state.darkMode;

  const settings = state.adminSettings;
  const [localSettings, setLocalSettings] = useState({ ...settings });

  // Payment Method Form
  const [showAddMethod, setShowAddMethod] = useState(false);
  const [newMethod, setNewMethod] = useState({
    name: '',
    type: 'bank' as 'bank' | 'crypto' | 'mobile' | 'other',
    accountTitle: '',
    accountNumber: '',
    extraInfo: '',
    enabled: true,
  });

  // Proof viewer
  const [viewingProof, setViewingProof] = useState<string | null>(null);

  // App branding
  const [brandingName, setBrandingName] = useState(state.appName);
  const [brandingLogo, setBrandingLogo] = useState(state.appLogo);
  const [logoPreview, setLogoPreview] = useState(state.appLogo);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState('');

  // Notification form
  const [notifTarget, setNotifTarget] = useState<'all' | 'specific'>('all');
  const [notifTargetUserId, setNotifTargetUserId] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState<'success' | 'info' | 'warning'>('info');
  const [notifUserSearch, setNotifUserSearch] = useState('');

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Accept up to 10MB — we'll compress it down to 12KB
    if (file.size > 10 * 1024 * 1024) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'File too large. Max 10MB.', type: 'error' } });
      return;
    }

    setIsCompressing(true);
    setCompressionInfo('Compressing...');

    try {
      const originalSizeKB = (file.size / 1024).toFixed(1);

      // Compress to 12KB for Firebase Firestore compatibility
      const compressed = await compressImageFile(file, {
        targetSizeKB: 12,
        maxWidth: 256,
        maxHeight: 256,
        initialQuality: 0.9,
        minQuality: 0.05,
        outputFormat: 'image/jpeg',
      });

      const compressedSize = formatImageSize(compressed);
      setCompressionInfo(`${originalSizeKB}KB → ${compressedSize}`);
      setBrandingLogo(compressed);
      setLogoPreview(compressed);
      dispatch({ type: 'SET_TOAST', payload: { message: `Logo compressed: ${originalSizeKB}KB → ${compressedSize}`, type: 'success' } });
    } catch (err) {
      console.error('Logo compression failed:', err);
      dispatch({ type: 'SET_TOAST', payload: { message: 'Failed to process logo. Try a different image.', type: 'error' } });
      setCompressionInfo('');
    } finally {
      setIsCompressing(false);
      // Reset file input so same file can be re-selected
      e.target.value = '';
    }
  };

  const saveBranding = () => {
    if (!brandingName.trim()) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'App name cannot be empty', type: 'error' } });
      return;
    }
    if (isCompressing) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'Please wait for logo compression to finish', type: 'error' } });
      return;
    }
    dispatch({ type: 'UPDATE_APP_BRANDING', payload: { appName: brandingName.trim(), appLogo: brandingLogo } });
  };

  const removeLogo = () => {
    setBrandingLogo('');
    setLogoPreview('');
  };

  const allUsers = state.users.filter((u) => !u.isAdmin);
  const pendingWithdrawals = state.transactions.filter((t) => t.type === 'withdraw' && t.status === 'pending');
  const pendingDeposits = state.depositRequests.filter((d) => d.status === 'pending');
  const allDeposits = state.depositRequests.slice().reverse();
  const totalDeposits = state.transactions.filter((t) => t.type === 'deposit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalWithdrawals = state.transactions.filter((t) => t.type === 'withdraw' && t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const totalInvestments = state.investments.length;
  const activeInvestments = state.investments.filter((i) => i.status === 'active').length;

  const saveSettings = () => {
    dispatch({ type: 'UPDATE_ADMIN_SETTINGS', payload: localSettings });
  };

  const toggleSection = (s: string) => setExpandedSection(expandedSection === s ? null : s);

  const handleAddMethod = () => {
    if (!newMethod.name || !newMethod.accountTitle || !newMethod.accountNumber) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'Please fill all required fields', type: 'error' } });
      return;
    }
    dispatch({ type: 'ADD_PAYMENT_METHOD', payload: newMethod });
    setNewMethod({ name: '', type: 'bank', accountTitle: '', accountNumber: '', extraInfo: '', enabled: true });
    setShowAddMethod(false);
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

  const sections = [
    { key: 'branding', label: 'App Branding', icon: Palette },
    { key: 'notifications', label: 'Send Notifications', icon: Megaphone },
    { key: 'overview', label: 'Overview', icon: Shield },
    { key: 'deposits', label: 'Pending Deposits', icon: Download, badge: pendingDeposits.length },
    { key: 'payment_methods', label: 'Payment Methods', icon: CreditCard },
    { key: 'users', label: 'User Management', icon: Users },
    { key: 'withdrawals', label: 'Pending Withdrawals', icon: DollarSign, badge: pendingWithdrawals.length },
    { key: 'all_deposits', label: 'All Deposit History', icon: Clock },
    { key: 'plans', label: 'Plan Settings', icon: Percent },
    { key: 'mining', label: 'Mining Settings', icon: Cpu },
    { key: 'commissions', label: 'Commission & Bonus', icon: Settings },
  ];

  return (
    <div className={`min-h-screen pb-24 ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="px-5 pt-6 pb-2">
        <h1 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>🛡️ Admin Panel</h1>
        <p className={`text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
          Manage platform settings, users, deposits, and withdrawals
        </p>
      </div>

      <div className="px-5 space-y-3 mt-2">
        {sections.map((section) => (
          <motion.div
            key={section.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl overflow-hidden ${dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'}`}
          >
            <button
              onClick={() => toggleSection(section.key)}
              className="w-full flex items-center justify-between p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <section.icon className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-left">
                  <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{section.label}</p>
                  {section.badge && section.badge > 0 ? (
                    <span className="text-[9px] text-red-400 font-semibold">{section.badge} pending</span>
                  ) : null}
                </div>
              </div>
              {expandedSection === section.key ? (
                <ChevronUp className={`w-4 h-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
              ) : (
                <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
              )}
            </button>

            {expandedSection === section.key && (
              <div className={`px-4 pb-4 border-t ${dark ? 'border-slate-800' : 'border-slate-100'} pt-3`}>
                {/* ===== APP BRANDING ===== */}
                {section.key === 'branding' && (
                  <div className="space-y-4">
                    {/* Current Branding Preview */}
                    <div className={`rounded-xl p-4 text-center ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                      <p className={`text-[10px] font-medium mb-3 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        CURRENT PREVIEW
                      </p>
                      <div className="flex items-center justify-center gap-3 mb-2">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Logo preview" className="w-12 h-12 rounded-xl object-cover shadow-lg shadow-amber-500/20" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                            <span className="text-white text-lg font-black">{brandingName.charAt(0) || 'T'}</span>
                          </div>
                        )}
                        <span className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                          {brandingName || 'App Name'}
                        </span>
                      </div>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        This is how your app will appear to users
                      </p>
                    </div>

                    {/* App Name */}
                    <div>
                      <label className={`text-[10px] font-medium mb-1.5 flex items-center gap-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <Type className="w-3 h-3" /> App Name
                      </label>
                      <input
                        type="text"
                        value={brandingName}
                        onChange={(e) => setBrandingName(e.target.value)}
                        placeholder="Enter app name"
                        maxLength={30}
                        className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all font-semibold ${
                          dark
                            ? 'bg-slate-700 border border-slate-600 text-white focus:border-amber-500 placeholder-slate-600'
                            : 'bg-white border border-slate-200 text-slate-900 focus:border-amber-500 placeholder-slate-300'
                        }`}
                      />
                      <p className={`text-[9px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        Max 30 characters · Shown in header, sidebar, and login screen
                      </p>
                    </div>

                    {/* App Logo */}
                    <div>
                      <label className={`text-[10px] font-medium mb-1.5 flex items-center gap-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <Upload className="w-3 h-3" /> App Logo
                      </label>
                      
                      {/* Compressing overlay */}
                      {isCompressing && (
                        <div className={`rounded-xl p-6 text-center mb-3 ${dark ? 'bg-slate-700 border border-amber-500/30' : 'bg-amber-50 border border-amber-200'}`}>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-10 h-10 mx-auto mb-3"
                          >
                            <Loader2 className="w-10 h-10 text-amber-500" />
                          </motion.div>
                          <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                            Compressing logo to ~12KB...
                          </p>
                          <p className={`text-[10px] mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                            Optimizing for fast loading & Firebase sync
                          </p>
                        </div>
                      )}

                      {!isCompressing && logoPreview ? (
                        <div className={`rounded-xl p-4 ${dark ? 'bg-slate-700 border border-slate-600' : 'bg-white border border-slate-200'}`}>
                          <div className="flex items-center gap-4">
                            <img src={logoPreview} alt="Current logo" className="w-16 h-16 rounded-xl object-cover border-2 border-amber-500/30" />
                            <div className="flex-1">
                              <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>Logo Ready ✓</p>
                              {compressionInfo && (
                                <p className="text-[10px] mt-0.5 text-emerald-400 font-medium">
                                  Compressed: {compressionInfo}
                                </p>
                              )}
                              {brandingLogo && (
                                <p className={`text-[10px] mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                                  Size: {formatImageSize(brandingLogo)} · Firebase ready ✓
                                </p>
                              )}
                              <div className="flex gap-2 mt-2">
                                <label className="flex-1 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer hover:bg-amber-500/30 transition-colors">
                                  <Upload className="w-3 h-3" /> Change
                                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                                </label>
                                <button
                                  onClick={removeLogo}
                                  className="flex-1 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-[10px] font-semibold flex items-center justify-center gap-1 hover:bg-red-500/30 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" /> Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : !isCompressing ? (
                        <label className={`block rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all hover:border-amber-500/50 ${
                          dark ? 'border-slate-700 bg-slate-800/50' : 'border-slate-300 bg-slate-50'
                        }`}>
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center mx-auto mb-2">
                            <Upload className={`w-5 h-5 ${dark ? 'text-amber-400' : 'text-amber-500'}`} />
                          </div>
                          <p className={`text-xs font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                            Click to upload logo
                          </p>
                          <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                            PNG, JPG, SVG · Up to 10MB · Auto-compressed to ~12KB
                          </p>
                          <p className={`text-[10px] mt-0.5 ${dark ? 'text-amber-500/60' : 'text-amber-600/60'}`}>
                            Square image recommended (1:1 ratio)
                          </p>
                          <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                        </label>
                      ) : null}
                    </div>

                    {/* Save Button */}
                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={saveBranding}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                    >
                      <Save className="w-4 h-4" /> Save Branding
                    </motion.button>

                    <div className={`rounded-xl p-3 space-y-2 ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        💡 Changes will reflect immediately across the entire app — header, sidebar, login screen, and dashboard. Use a square logo (1:1 ratio) for best results.
                      </p>
                      <p className={`text-[10px] ${dark ? 'text-emerald-500/60' : 'text-emerald-600/60'}`}>
                        🔥 Logo is auto-compressed to ~12KB for instant loading and reliable Firebase sync. Original quality is preserved at small sizes.
                      </p>
                    </div>
                  </div>
                )}

                {/* ===== SEND NOTIFICATIONS ===== */}
                {section.key === 'notifications' && (() => {
                  const filteredUsers = allUsers.filter((u) =>
                    u.name.toLowerCase().includes(notifUserSearch.toLowerCase()) ||
                    u.email.toLowerCase().includes(notifUserSearch.toLowerCase())
                  );
                  const selectedUser = allUsers.find((u) => u.id === notifTargetUserId);

                  const notifTypes: { key: 'info' | 'success' | 'warning'; label: string; icon: typeof Info; color: string; bgColor: string }[] = [
                    { key: 'info', label: 'Info', icon: Info, color: 'text-cyan-400', bgColor: 'bg-cyan-500/15' },
                    { key: 'success', label: 'Promotion', icon: Gift, color: 'text-emerald-400', bgColor: 'bg-emerald-500/15' },
                    { key: 'warning', label: 'Warning', icon: AlertTriangle, color: 'text-amber-400', bgColor: 'bg-amber-500/15' },
                  ];

                  const handleSend = () => {
                    if (!notifMessage.trim()) {
                      dispatch({ type: 'SET_TOAST', payload: { message: 'Please enter a message', type: 'error' } });
                      return;
                    }
                    if (notifTarget === 'specific' && !notifTargetUserId) {
                      dispatch({ type: 'SET_TOAST', payload: { message: 'Please select a user', type: 'error' } });
                      return;
                    }
                    dispatch({
                      type: 'ADMIN_SEND_NOTIFICATION',
                      payload: {
                        targetType: notifTarget,
                        targetUserId: notifTarget === 'specific' ? notifTargetUserId : undefined,
                        message: notifMessage.trim(),
                        notifType: notifType,
                      },
                    });
                    setNotifMessage('');
                    setNotifTargetUserId('');
                    setNotifUserSearch('');
                  };

                  // Recent admin-sent notifications (last 10)
                  const recentNotifs = state.notifications
                    .filter((n) => !state.users.find((u) => u.id === n.userId)?.isAdmin)
                    .slice(-15)
                    .reverse();

                  return (
                    <div className="space-y-4">
                      {/* Target Selection */}
                      <div>
                        <label className={`text-[10px] font-medium mb-2 flex items-center gap-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                          <Send className="w-3 h-3" /> Send To
                        </label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { setNotifTarget('all'); setNotifTargetUserId(''); setNotifUserSearch(''); }}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                              notifTarget === 'all'
                                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                                : dark ? 'bg-slate-800 text-slate-400 border border-slate-700' : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            <Globe2 className="w-3.5 h-3.5" /> All Users
                          </button>
                          <button
                            onClick={() => setNotifTarget('specific')}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                              notifTarget === 'specific'
                                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
                                : dark ? 'bg-slate-800 text-slate-400 border border-slate-700' : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" /> Specific User
                          </button>
                        </div>
                      </div>

                      {/* User Selector (when specific) */}
                      {notifTarget === 'specific' && (
                        <div>
                          {selectedUser ? (
                            <div className={`rounded-xl p-3 flex items-center justify-between ${dark ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-emerald-50 border border-emerald-200'}`}>
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                  <span className="text-xs font-bold text-emerald-500">{selectedUser.name.charAt(0)}</span>
                                </div>
                                <div>
                                  <p className={`text-xs font-semibold ${dark ? 'text-emerald-400' : 'text-emerald-700'}`}>{selectedUser.name}</p>
                                  <p className={`text-[10px] ${dark ? 'text-emerald-500/60' : 'text-emerald-600/60'}`}>{selectedUser.email}</p>
                                </div>
                              </div>
                              <button
                                onClick={() => { setNotifTargetUserId(''); setNotifUserSearch(''); }}
                                className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className={`relative rounded-xl overflow-hidden ${dark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
                                <input
                                  type="text"
                                  value={notifUserSearch}
                                  onChange={(e) => setNotifUserSearch(e.target.value)}
                                  placeholder="Search user by name or email..."
                                  className={`w-full pl-9 pr-4 py-2.5 text-xs outline-none ${
                                    dark ? 'bg-transparent text-white placeholder-slate-600' : 'bg-transparent text-slate-900 placeholder-slate-400'
                                  }`}
                                />
                              </div>
                              {notifUserSearch && (
                                <div className={`mt-2 rounded-xl overflow-hidden max-h-40 overflow-y-auto ${dark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                                  {filteredUsers.length === 0 ? (
                                    <p className={`text-xs text-center py-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No users found</p>
                                  ) : (
                                    filteredUsers.map((u) => (
                                      <button
                                        key={u.id}
                                        onClick={() => { setNotifTargetUserId(u.id); setNotifUserSearch(''); }}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                                          dark ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'
                                        }`}
                                      >
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center ${dark ? 'bg-slate-700' : 'bg-slate-100'}`}>
                                          <span className={`text-[10px] font-bold ${dark ? 'text-amber-400' : 'text-amber-600'}`}>{u.name.charAt(0)}</span>
                                        </div>
                                        <div>
                                          <p className={`text-xs font-medium ${dark ? 'text-white' : 'text-slate-900'}`}>{u.name}</p>
                                          <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{u.email}</p>
                                        </div>
                                      </button>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Notification Type */}
                      <div>
                        <label className={`text-[10px] font-medium mb-2 flex items-center gap-1.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                          <Bell className="w-3 h-3" /> Notification Type
                        </label>
                        <div className="flex gap-2">
                          {notifTypes.map((nt) => (
                            <button
                              key={nt.key}
                              onClick={() => setNotifType(nt.key)}
                              className={`flex-1 py-2.5 rounded-xl text-[10px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                notifType === nt.key
                                  ? `${nt.bgColor} ${nt.color} ring-1 ring-current`
                                  : dark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              <nt.icon className="w-3 h-3" /> {nt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Message */}
                      <div>
                        <label className={`text-[10px] font-medium mb-1.5 flex items-center justify-between ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                          <span className="flex items-center gap-1.5"><Wrench className="w-3 h-3" /> Message</span>
                          <span className={`${notifMessage.length > 450 ? 'text-red-400' : ''}`}>{notifMessage.length}/500</span>
                        </label>
                        <textarea
                          value={notifMessage}
                          onChange={(e) => setNotifMessage(e.target.value.slice(0, 500))}
                          placeholder="Enter your notification message..."
                          rows={4}
                          className={`w-full px-4 py-3 rounded-xl text-xs outline-none resize-none transition-all ${
                            dark
                              ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500 placeholder-slate-600'
                              : 'bg-white border border-slate-200 text-slate-900 focus:border-amber-500 placeholder-slate-400'
                          }`}
                        />
                      </div>

                      {/* Preview */}
                      {notifMessage.trim() && (
                        <div>
                          <label className={`text-[10px] font-medium mb-1.5 block ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                            📱 Preview
                          </label>
                          <div className={`rounded-xl p-3.5 border-l-4 ${
                            notifType === 'success' ? 'border-l-emerald-500' :
                            notifType === 'warning' ? 'border-l-amber-500' : 'border-l-cyan-500'
                          } ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <div className="flex items-start gap-2.5">
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                notifType === 'success' ? 'bg-emerald-500/15' :
                                notifType === 'warning' ? 'bg-amber-500/15' : 'bg-cyan-500/15'
                              }`}>
                                {notifType === 'success' ? <Gift className="w-3.5 h-3.5 text-emerald-400" /> :
                                 notifType === 'warning' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> :
                                 <Info className="w-3.5 h-3.5 text-cyan-400" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className={`text-[10px] font-semibold ${dark ? 'text-amber-400' : 'text-amber-600'}`}>From Admin</span>
                                  <span className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>Just now</span>
                                </div>
                                <p className={`text-[11px] leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                                  {notifMessage}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Send Button */}
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSend}
                        disabled={!notifMessage.trim() || (notifTarget === 'specific' && !notifTargetUserId)}
                        className={`w-full py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
                          !notifMessage.trim() || (notifTarget === 'specific' && !notifTargetUserId)
                            ? dark ? 'bg-slate-800 text-slate-600 shadow-none cursor-not-allowed' : 'bg-slate-200 text-slate-400 shadow-none cursor-not-allowed'
                            : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/20'
                        }`}
                      >
                        <Send className="w-4 h-4" />
                        {notifTarget === 'all'
                          ? `Send to All Users (${allUsers.length})`
                          : selectedUser
                            ? `Send to ${selectedUser.name}`
                            : 'Select a user first'}
                      </motion.button>

                      {/* Instructions */}
                      <div className={`rounded-xl p-3 ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                          💡 Notifications appear in the user's notification bell. Use "Info" for updates, "Promotion" for offers, and "Warning" for important alerts.
                        </p>
                      </div>

                      {/* Recent Notifications Log */}
                      {recentNotifs.length > 0 && (
                        <div>
                          <p className={`text-[10px] font-medium mb-2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                            📋 Recent Notifications (Last 15)
                          </p>
                          <div className="space-y-1.5 max-h-60 overflow-y-auto">
                            {recentNotifs.map((n) => {
                              const nUser = state.users.find((u) => u.id === n.userId);
                              return (
                                <div key={n.id} className={`rounded-lg p-2.5 flex items-start gap-2 ${dark ? 'bg-slate-800/60' : 'bg-slate-50'}`}>
                                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                                    n.type === 'success' ? 'bg-emerald-400' :
                                    n.type === 'warning' ? 'bg-amber-400' : 'bg-cyan-400'
                                  }`} />
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-[10px] leading-relaxed truncate ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                                      {n.message}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                                        To: {nUser?.name || 'Unknown'}
                                      </span>
                                      <span className={`text-[9px] ${dark ? 'text-slate-700' : 'text-slate-300'}`}>•</span>
                                      <span className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                                        {new Date(n.date).toLocaleString()}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Overview */}
                {section.key === 'overview' && (
                  <div className="grid grid-cols-2 gap-3">
                    <StatCard dark={dark} label="Total Users" value={allUsers.length.toString()} />
                    <StatCard dark={dark} label="Total Deposits" value={`$${totalDeposits.toFixed(0)}`} />
                    <StatCard dark={dark} label="Total Withdrawals" value={`$${totalWithdrawals.toFixed(0)}`} />
                    <StatCard dark={dark} label="Total Investments" value={totalInvestments.toString()} />
                    <StatCard dark={dark} label="Active Investments" value={activeInvestments.toString()} />
                    <StatCard dark={dark} label="Pending Deposits" value={pendingDeposits.length.toString()} />
                    <StatCard dark={dark} label="Pending Withdrawals" value={pendingWithdrawals.length.toString()} />
                    <StatCard dark={dark} label="Payment Methods" value={state.paymentMethods.length.toString()} />
                  </div>
                )}

                {/* ===== PENDING DEPOSITS (NEW) ===== */}
                {section.key === 'deposits' && (
                  <div className="space-y-3">
                    {pendingDeposits.length === 0 ? (
                      <div className={`text-center py-8 rounded-xl ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                        <Check className={`w-8 h-8 mx-auto mb-2 ${dark ? 'text-emerald-500/50' : 'text-emerald-400'}`} />
                        <p className={`text-xs font-semibold ${dark ? 'text-slate-400' : 'text-slate-500'}`}>No pending deposits</p>
                        <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>All deposits have been processed</p>
                      </div>
                    ) : (
                      pendingDeposits.map((dep) => {
                        const depUser = state.users.find((u) => u.id === dep.userId);
                        return (
                          <div key={dep.id} className={`rounded-xl p-4 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <p className={`text-xs font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                                  {depUser?.name || 'Unknown'}
                                </p>
                                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                                  {depUser?.email} · {new Date(dep.date).toLocaleString()}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-emerald-500">${dep.amount.toFixed(2)}</p>
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold">
                                  PENDING
                                </span>
                              </div>
                            </div>

                            {/* Method Info */}
                            <div className={`rounded-lg p-3 mb-3 ${dark ? 'bg-slate-900/60' : 'bg-white'}`}>
                              <div className="flex items-center gap-2 mb-1">
                                <p className={`text-[10px] font-medium ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Payment Method:</p>
                                <p className={`text-[11px] font-semibold ${dark ? 'text-slate-300' : 'text-slate-700'}`}>{dep.paymentMethodName}</p>
                              </div>
                            </div>

                            {/* Proof Screenshot */}
                            <div className="mb-3">
                              <p className={`text-[10px] font-medium mb-2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Payment Proof:</p>
                              <div className={`rounded-xl overflow-hidden border ${dark ? 'border-slate-700' : 'border-slate-200'} relative`}>
                                <img
                                  src={dep.proofImage}
                                  alt="Payment proof"
                                  className="w-full max-h-48 object-contain bg-slate-950"
                                />
                                <button
                                  onClick={() => setViewingProof(dep.proofImage)}
                                  className="absolute top-2 right-2 p-2 rounded-lg bg-black/60 text-white hover:bg-black/80"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <motion.button
                                whileTap={{ scale: 0.97 }}
                                onClick={() => dispatch({ type: 'ADMIN_PROCESS_DEPOSIT', payload: { depositId: dep.id, action: 'approved' } })}
                                className="flex-1 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 border border-emerald-500/20"
                              >
                                <Check className="w-3.5 h-3.5" /> Approve & Credit
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.97 }}
                                onClick={() => dispatch({ type: 'ADMIN_PROCESS_DEPOSIT', payload: { depositId: dep.id, action: 'rejected' } })}
                                className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-red-400 text-xs font-semibold flex items-center justify-center gap-1.5 border border-red-500/20"
                              >
                                <X className="w-3.5 h-3.5" /> Reject
                              </motion.button>
                            </div>
                          </div>
                        );
                      })
                    )}

                    <div className={`rounded-xl p-3 ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        💡 Review the payment proof carefully before approving. Approved deposits are instantly credited to the user's main wallet.
                      </p>
                    </div>
                  </div>
                )}

                {/* ===== PAYMENT METHODS MANAGEMENT ===== */}
                {section.key === 'payment_methods' && (
                  <div className="space-y-3">
                    {/* Existing Methods */}
                    {state.paymentMethods.map((pm) => {
                      const Icon = getMethodIcon(pm.type);
                      return (
                        <div key={pm.id} className={`rounded-xl p-3 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${getMethodColor(pm.type)}`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{pm.name}</p>
                              <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{pm.accountTitle}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {/* Enable/Disable Toggle */}
                              <button
                                onClick={() => dispatch({ type: 'TOGGLE_PAYMENT_METHOD', payload: pm.id })}
                                className={`w-9 h-5 rounded-full transition-all relative ${
                                  pm.enabled ? 'bg-emerald-500' : dark ? 'bg-slate-700' : 'bg-slate-300'
                                }`}
                              >
                                <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${
                                  pm.enabled ? 'left-[18px]' : 'left-[3px]'
                                }`} />
                              </button>
                              <button
                                onClick={() => dispatch({ type: 'REMOVE_PAYMENT_METHOD', payload: pm.id })}
                                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className={`text-[10px] font-mono ${dark ? 'text-slate-500' : 'text-slate-400'} truncate`}>
                            {pm.accountNumber}
                          </div>
                          {pm.extraInfo && (
                            <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>{pm.extraInfo}</p>
                          )}
                        </div>
                      );
                    })}

                    {/* Add New Method */}
                    {!showAddMethod ? (
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowAddMethod(true)}
                        className={`w-full py-3 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 text-xs font-semibold ${
                          dark ? 'border-slate-700 text-slate-400 hover:border-amber-500/40' : 'border-slate-300 text-slate-500 hover:border-amber-400'
                        }`}
                      >
                        <Plus className="w-4 h-4" /> Add Payment Method
                      </motion.button>
                    ) : (
                      <div className={`rounded-xl p-4 border-2 border-dashed ${dark ? 'bg-slate-800/50 border-amber-500/30' : 'bg-amber-50/30 border-amber-300'}`}>
                        <div className="flex items-center justify-between mb-3">
                          <p className={`text-xs font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>New Payment Method</p>
                          <button onClick={() => setShowAddMethod(false)} className={dark ? 'text-slate-500' : 'text-slate-400'}>
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          {/* Type */}
                          <div>
                            <label className={`text-[10px] font-medium mb-1 block ${dark ? 'text-slate-500' : 'text-slate-400'}`}>Type</label>
                            <div className="flex gap-1.5">
                              {(['bank', 'crypto', 'mobile', 'other'] as const).map((t) => (
                                <button
                                  key={t}
                                  onClick={() => setNewMethod({ ...newMethod, type: t })}
                                  className={`flex-1 py-2 rounded-lg text-[10px] font-semibold capitalize transition-all ${
                                    newMethod.type === t
                                      ? 'bg-amber-500 text-white'
                                      : dark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {t}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Name */}
                          <SettingInputText
                            dark={dark}
                            label="Method Name *"
                            placeholder="e.g., Bank Transfer, USDT TRC20"
                            value={newMethod.name}
                            onChange={(v) => setNewMethod({ ...newMethod, name: v })}
                          />

                          {/* Account Title */}
                          <SettingInputText
                            dark={dark}
                            label="Account Title *"
                            placeholder="e.g., Trump Network LLC"
                            value={newMethod.accountTitle}
                            onChange={(v) => setNewMethod({ ...newMethod, accountTitle: v })}
                          />

                          {/* Account Number */}
                          <SettingInputText
                            dark={dark}
                            label={newMethod.type === 'crypto' ? 'Wallet Address *' : 'Account Number *'}
                            placeholder={newMethod.type === 'crypto' ? 'Paste wallet address' : 'Enter account number'}
                            value={newMethod.accountNumber}
                            onChange={(v) => setNewMethod({ ...newMethod, accountNumber: v })}
                          />

                          {/* Extra Info */}
                          <SettingInputText
                            dark={dark}
                            label="Additional Instructions (optional)"
                            placeholder="e.g., Only send BTC to this address"
                            value={newMethod.extraInfo}
                            onChange={(v) => setNewMethod({ ...newMethod, extraInfo: v })}
                          />

                          <motion.button
                            whileTap={{ scale: 0.97 }}
                            onClick={handleAddMethod}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Method
                          </motion.button>
                        </div>
                      </div>
                    )}

                    <div className={`rounded-xl p-3 ${dark ? 'bg-slate-800/30' : 'bg-slate-50'}`}>
                      <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        💡 Users will see enabled payment methods when making a deposit. They'll send payment to these accounts and upload proof for your review.
                      </p>
                    </div>
                  </div>
                )}

                {/* ===== ALL DEPOSIT HISTORY ===== */}
                {section.key === 'all_deposits' && (
                  <div className="space-y-2">
                    {allDeposits.length === 0 ? (
                      <p className={`text-xs text-center py-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No deposit requests yet</p>
                    ) : (
                      allDeposits.map((dep) => {
                        const depUser = state.users.find((u) => u.id === dep.userId);
                        return (
                          <div key={dep.id} className={`rounded-xl p-3 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                  dep.status === 'approved' ? 'bg-emerald-500/15' :
                                  dep.status === 'rejected' ? 'bg-red-500/15' : 'bg-amber-500/15'
                                }`}>
                                  {dep.status === 'approved' ? (
                                    <Check className="w-4 h-4 text-emerald-500" />
                                  ) : dep.status === 'rejected' ? (
                                    <X className="w-4 h-4 text-red-400" />
                                  ) : (
                                    <Clock className="w-4 h-4 text-amber-400" />
                                  )}
                                </div>
                                <div>
                                  <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                                    {depUser?.name || 'Unknown'} — ${dep.amount.toFixed(2)}
                                  </p>
                                  <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                                    {dep.paymentMethodName} · {new Date(dep.date).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                                  dep.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                                  dep.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                                  'bg-amber-500/20 text-amber-400'
                                }`}>
                                  {dep.status}
                                </span>
                                <button
                                  onClick={() => setViewingProof(dep.proofImage)}
                                  className={`p-1.5 rounded-lg ${dark ? 'hover:bg-slate-700 text-slate-500' : 'hover:bg-slate-200 text-slate-400'}`}
                                >
                                  <Image className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Users */}
                {section.key === 'users' && (
                  <div className="space-y-2">
                    {allUsers.length === 0 ? (
                      <p className={`text-xs text-center py-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No users yet</p>
                    ) : (
                      allUsers.map((u) => {
                        const w = state.wallets[u.id] || { mainBalance: 0, miningBalance: 0, investmentBalance: 0, referralBalance: 0 };
                        const userPendingDeps = state.depositRequests.filter((d) => d.userId === u.id && d.status === 'pending').length;
                        return (
                          <div
                            key={u.id}
                            className={`rounded-xl p-3 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{u.name}</p>
                                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{u.email}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {userPendingDeps > 0 && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-semibold">
                                    {userPendingDeps} pending
                                  </span>
                                )}
                                <span className={`text-[10px] font-mono ${dark ? 'text-amber-400' : 'text-amber-600'}`}>{u.referralCode}</span>
                              </div>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                              <div className="text-center">
                                <p className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>Main</p>
                                <p className={`text-[10px] font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${w.mainBalance.toFixed(2)}</p>
                              </div>
                              <div className="text-center">
                                <p className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>Mining</p>
                                <p className={`text-[10px] font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${w.miningBalance.toFixed(4)}</p>
                              </div>
                              <div className="text-center">
                                <p className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>Invest</p>
                                <p className={`text-[10px] font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${w.investmentBalance.toFixed(2)}</p>
                              </div>
                              <div className="text-center">
                                <p className={`text-[9px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>Referral</p>
                                <p className={`text-[10px] font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>${w.referralBalance.toFixed(2)}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Pending Withdrawals */}
                {section.key === 'withdrawals' && (
                  <div className="space-y-2">
                    {pendingWithdrawals.length === 0 ? (
                      <p className={`text-xs text-center py-4 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>No pending withdrawals</p>
                    ) : (
                      pendingWithdrawals.map((tx) => {
                        const txUser = state.users.find((u) => u.id === tx.userId);
                        return (
                          <div key={tx.id} className={`rounded-xl p-3 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                                  {txUser?.name || 'Unknown'}
                                </p>
                                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                                  {new Date(tx.date).toLocaleString()}
                                </p>
                              </div>
                              <p className="text-sm font-bold text-red-400">${tx.amount.toFixed(2)}</p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => dispatch({ type: 'ADMIN_PROCESS_WITHDRAWAL', payload: { txId: tx.id, action: 'completed' } })}
                                className="flex-1 py-2 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1"
                              >
                                <Check className="w-3 h-3" /> Approve
                              </button>
                              <button
                                onClick={() => dispatch({ type: 'ADMIN_PROCESS_WITHDRAWAL', payload: { txId: tx.id, action: 'rejected' } })}
                                className="flex-1 py-2 rounded-lg bg-red-500/20 text-red-400 text-xs font-semibold flex items-center justify-center gap-1"
                              >
                                <X className="w-3 h-3" /> Reject
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* Plan Settings */}
                {section.key === 'plans' && (
                  <div className="space-y-3">
                    {localSettings.plans.map((plan, i) => (
                      <div key={i} className={`rounded-xl p-3 ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
                        <p className={`text-xs font-semibold mb-2 ${dark ? 'text-white' : 'text-slate-900'}`}>Plan {i + 1}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <SettingInput
                            dark={dark}
                            label="Amount ($)"
                            value={plan.amount}
                            onChange={(v) => {
                              const plans = [...localSettings.plans];
                              plans[i] = { ...plans[i], amount: v };
                              setLocalSettings({ ...localSettings, plans });
                            }}
                          />
                          <SettingInput
                            dark={dark}
                            label="Profit ($)"
                            value={plan.profit}
                            onChange={(v) => {
                              const plans = [...localSettings.plans];
                              plans[i] = { ...plans[i], profit: v };
                              setLocalSettings({ ...localSettings, plans });
                            }}
                          />
                          <SettingInput
                            dark={dark}
                            label="Total Return ($)"
                            value={plan.totalReturn}
                            onChange={(v) => {
                              const plans = [...localSettings.plans];
                              plans[i] = { ...plans[i], totalReturn: v };
                              setLocalSettings({ ...localSettings, plans });
                            }}
                          />
                          <SettingInput
                            dark={dark}
                            label="Duration (days)"
                            value={plan.days}
                            onChange={(v) => {
                              const plans = [...localSettings.plans];
                              plans[i] = { ...plans[i], days: v };
                              setLocalSettings({ ...localSettings, plans });
                            }}
                          />
                        </div>
                      </div>
                    ))}
                    <SaveButton dark={dark} onClick={saveSettings} />
                  </div>
                )}

                {/* Mining Settings */}
                {section.key === 'mining' && (
                  <div className="space-y-3">
                    <SettingInput
                      dark={dark}
                      label="Base Mining Speed ($/tick)"
                      value={localSettings.miningBaseSpeed}
                      onChange={(v) => setLocalSettings({ ...localSettings, miningBaseSpeed: v })}
                      step={0.00001}
                    />
                    <div className={`rounded-xl p-3 ${dark ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                        <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                          Mining speed increases by base × (1 + referralCount) per cycle. Higher base = faster earnings for all users.
                        </p>
                      </div>
                    </div>
                    <SaveButton dark={dark} onClick={saveSettings} />
                  </div>
                )}

                {/* Commission & Bonus Settings */}
                {section.key === 'commissions' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <SettingInput
                        dark={dark}
                        label="Signup Bonus ($)"
                        value={localSettings.signupBonus}
                        onChange={(v) => setLocalSettings({ ...localSettings, signupBonus: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="Referral Join Bonus ($)"
                        value={localSettings.referralJoinBonus}
                        onChange={(v) => setLocalSettings({ ...localSettings, referralJoinBonus: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="L1 Commission (%)"
                        value={localSettings.l1Commission}
                        onChange={(v) => setLocalSettings({ ...localSettings, l1Commission: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="L2 Commission (%)"
                        value={localSettings.l2Commission}
                        onChange={(v) => setLocalSettings({ ...localSettings, l2Commission: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="L3 Commission (%)"
                        value={localSettings.l3Commission}
                        onChange={(v) => setLocalSettings({ ...localSettings, l3Commission: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="Min Withdraw ($)"
                        value={localSettings.minWithdraw}
                        onChange={(v) => setLocalSettings({ ...localSettings, minWithdraw: v })}
                      />
                      <SettingInput
                        dark={dark}
                        label="Min Deposit ($)"
                        value={localSettings.minDeposit}
                        onChange={(v) => setLocalSettings({ ...localSettings, minDeposit: v })}
                      />
                    </div>

                    <div className="flex items-center justify-between py-2">
                      <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Enable Withdrawals</span>
                      <button
                        onClick={() => setLocalSettings({ ...localSettings, withdrawEnabled: !localSettings.withdrawEnabled })}
                        className={`w-11 h-6 rounded-full transition-all relative ${
                          localSettings.withdrawEnabled ? 'bg-emerald-500' : dark ? 'bg-slate-700' : 'bg-slate-300'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                          localSettings.withdrawEnabled ? 'left-6' : 'left-1'
                        }`} />
                      </button>
                    </div>

                    <SaveButton dark={dark} onClick={saveSettings} />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* ===== PROOF IMAGE VIEWER MODAL ===== */}
      <AnimatePresence>
        {viewingProof && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4"
            onClick={() => setViewingProof(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-lg w-full"
            >
              <button
                onClick={() => setViewingProof(null)}
                className="absolute -top-12 right-0 p-2 rounded-xl bg-white/10 text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={viewingProof}
                alt="Payment proof full view"
                className="w-full max-h-[80vh] object-contain rounded-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatCard({ dark, label, value }: { dark: boolean; label: string; value: string }) {
  return (
    <div className={`rounded-xl p-3 text-center ${dark ? 'bg-slate-800' : 'bg-slate-50'}`}>
      <p className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{value}</p>
      <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{label}</p>
    </div>
  );
}

function SettingInput({
  dark, label, value, onChange, step = 1,
}: {
  dark: boolean; label: string; value: number; onChange: (v: number) => void; step?: number;
}) {
  return (
    <div>
      <label className={`text-[10px] font-medium mb-1 block ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        {label}
      </label>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={`w-full px-3 py-2 rounded-lg text-xs outline-none ${
          dark
            ? 'bg-slate-700 border border-slate-600 text-white focus:border-amber-500'
            : 'bg-white border border-slate-200 text-slate-900 focus:border-amber-500'
        }`}
      />
    </div>
  );
}

function SettingInputText({
  dark, label, value, onChange, placeholder = '',
}: {
  dark: boolean; label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div>
      <label className={`text-[10px] font-medium mb-1 block ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 rounded-lg text-xs outline-none ${
          dark
            ? 'bg-slate-700 border border-slate-600 text-white focus:border-amber-500 placeholder-slate-600'
            : 'bg-white border border-slate-200 text-slate-900 focus:border-amber-500 placeholder-slate-300'
        }`}
      />
    </div>
  );
}

function SaveButton({ onClick }: { dark: boolean; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20"
    >
      <Save className="w-3.5 h-3.5" /> Save Settings
    </motion.button>
  );
}
