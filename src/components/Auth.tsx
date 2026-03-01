import { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../context';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, UserPlus, LogIn, Zap, TrendingUp, Users, ChevronRight, ChevronDown, Search, X, Phone, FileText, AlertTriangle, CheckCircle2, ScrollText } from 'lucide-react';

// ============ COUNTRY CODES DATA ============
interface CountryCode {
  code: string;
  name: string;
  dial: string;
  flag: string;
}

const countryCodes: CountryCode[] = [
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺' },
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳' },
  { code: 'PK', name: 'Pakistan', dial: '+92', flag: '🇵🇰' },
  { code: 'BD', name: 'Bangladesh', dial: '+880', flag: '🇧🇩' },
  { code: 'CN', name: 'China', dial: '+86', flag: '🇨🇳' },
  { code: 'JP', name: 'Japan', dial: '+81', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', dial: '+82', flag: '🇰🇷' },
  { code: 'BR', name: 'Brazil', dial: '+55', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexico', dial: '+52', flag: '🇲🇽' },
  { code: 'RU', name: 'Russia', dial: '+7', flag: '🇷🇺' },
  { code: 'ZA', name: 'South Africa', dial: '+27', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬' },
  { code: 'EG', name: 'Egypt', dial: '+20', flag: '🇪🇬' },
  { code: 'KE', name: 'Kenya', dial: '+254', flag: '🇰🇪' },
  { code: 'GH', name: 'Ghana', dial: '+233', flag: '🇬🇭' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦' },
  { code: 'QA', name: 'Qatar', dial: '+974', flag: '🇶🇦' },
  { code: 'KW', name: 'Kuwait', dial: '+965', flag: '🇰🇼' },
  { code: 'BH', name: 'Bahrain', dial: '+973', flag: '🇧🇭' },
  { code: 'OM', name: 'Oman', dial: '+968', flag: '🇴🇲' },
  { code: 'TR', name: 'Turkey', dial: '+90', flag: '🇹🇷' },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹' },
  { code: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱' },
  { code: 'BE', name: 'Belgium', dial: '+32', flag: '🇧🇪' },
  { code: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭' },
  { code: 'AT', name: 'Austria', dial: '+43', flag: '🇦🇹' },
  { code: 'SE', name: 'Sweden', dial: '+46', flag: '🇸🇪' },
  { code: 'NO', name: 'Norway', dial: '+47', flag: '🇳🇴' },
  { code: 'DK', name: 'Denmark', dial: '+45', flag: '🇩🇰' },
  { code: 'FI', name: 'Finland', dial: '+358', flag: '🇫🇮' },
  { code: 'PL', name: 'Poland', dial: '+48', flag: '🇵🇱' },
  { code: 'CZ', name: 'Czech Republic', dial: '+420', flag: '🇨🇿' },
  { code: 'GR', name: 'Greece', dial: '+30', flag: '🇬🇷' },
  { code: 'IE', name: 'Ireland', dial: '+353', flag: '🇮🇪' },
  { code: 'IL', name: 'Israel', dial: '+972', flag: '🇮🇱' },
  { code: 'TH', name: 'Thailand', dial: '+66', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', dial: '+84', flag: '🇻🇳' },
  { code: 'MY', name: 'Malaysia', dial: '+60', flag: '🇲🇾' },
  { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬' },
  { code: 'PH', name: 'Philippines', dial: '+63', flag: '🇵🇭' },
  { code: 'ID', name: 'Indonesia', dial: '+62', flag: '🇮🇩' },
  { code: 'NZ', name: 'New Zealand', dial: '+64', flag: '🇳🇿' },
  { code: 'AR', name: 'Argentina', dial: '+54', flag: '🇦🇷' },
  { code: 'CL', name: 'Chile', dial: '+56', flag: '🇨🇱' },
  { code: 'CO', name: 'Colombia', dial: '+57', flag: '🇨🇴' },
  { code: 'PE', name: 'Peru', dial: '+51', flag: '🇵🇪' },
  { code: 'UY', name: 'Uruguay', dial: '+598', flag: '🇺🇾' },
  { code: 'JM', name: 'Jamaica', dial: '+1876', flag: '🇯🇲' },
  { code: 'TT', name: 'Trinidad & Tobago', dial: '+1868', flag: '🇹🇹' },
  { code: 'HK', name: 'Hong Kong', dial: '+852', flag: '🇭🇰' },
  { code: 'TW', name: 'Taiwan', dial: '+886', flag: '🇹🇼' },
  { code: 'LK', name: 'Sri Lanka', dial: '+94', flag: '🇱🇰' },
  { code: 'NP', name: 'Nepal', dial: '+977', flag: '🇳🇵' },
  { code: 'MM', name: 'Myanmar', dial: '+95', flag: '🇲🇲' },
  { code: 'AF', name: 'Afghanistan', dial: '+93', flag: '🇦🇫' },
  { code: 'IQ', name: 'Iraq', dial: '+964', flag: '🇮🇶' },
  { code: 'IR', name: 'Iran', dial: '+98', flag: '🇮🇷' },
  { code: 'JO', name: 'Jordan', dial: '+962', flag: '🇯🇴' },
  { code: 'LB', name: 'Lebanon', dial: '+961', flag: '🇱🇧' },
  { code: 'MA', name: 'Morocco', dial: '+212', flag: '🇲🇦' },
  { code: 'TN', name: 'Tunisia', dial: '+216', flag: '🇹🇳' },
  { code: 'DZ', name: 'Algeria', dial: '+213', flag: '🇩🇿' },
  { code: 'ET', name: 'Ethiopia', dial: '+251', flag: '🇪🇹' },
  { code: 'TZ', name: 'Tanzania', dial: '+255', flag: '🇹🇿' },
  { code: 'UG', name: 'Uganda', dial: '+256', flag: '🇺🇬' },
  { code: 'RW', name: 'Rwanda', dial: '+250', flag: '🇷🇼' },
  { code: 'CM', name: 'Cameroon', dial: '+237', flag: '🇨🇲' },
  { code: 'SN', name: 'Senegal', dial: '+221', flag: '🇸🇳' },
  { code: 'CI', name: "Côte d'Ivoire", dial: '+225', flag: '🇨🇮' },
  { code: 'HU', name: 'Hungary', dial: '+36', flag: '🇭🇺' },
  { code: 'RO', name: 'Romania', dial: '+40', flag: '🇷🇴' },
  { code: 'BG', name: 'Bulgaria', dial: '+359', flag: '🇧🇬' },
  { code: 'HR', name: 'Croatia', dial: '+385', flag: '🇭🇷' },
  { code: 'RS', name: 'Serbia', dial: '+381', flag: '🇷🇸' },
  { code: 'UA', name: 'Ukraine', dial: '+380', flag: '🇺🇦' },
  { code: 'BY', name: 'Belarus', dial: '+375', flag: '🇧🇾' },
  { code: 'GE', name: 'Georgia', dial: '+995', flag: '🇬🇪' },
  { code: 'AZ', name: 'Azerbaijan', dial: '+994', flag: '🇦🇿' },
  { code: 'KZ', name: 'Kazakhstan', dial: '+7', flag: '🇰🇿' },
  { code: 'UZ', name: 'Uzbekistan', dial: '+998', flag: '🇺🇿' },
  { code: 'MN', name: 'Mongolia', dial: '+976', flag: '🇲🇳' },
  { code: 'CU', name: 'Cuba', dial: '+53', flag: '🇨🇺' },
  { code: 'DO', name: 'Dominican Republic', dial: '+1809', flag: '🇩🇴' },
  { code: 'CR', name: 'Costa Rica', dial: '+506', flag: '🇨🇷' },
  { code: 'PA', name: 'Panama', dial: '+507', flag: '🇵🇦' },
  { code: 'EC', name: 'Ecuador', dial: '+593', flag: '🇪🇨' },
  { code: 'VE', name: 'Venezuela', dial: '+58', flag: '🇻🇪' },
  { code: 'BO', name: 'Bolivia', dial: '+591', flag: '🇧🇴' },
  { code: 'PY', name: 'Paraguay', dial: '+595', flag: '🇵🇾' },
  { code: 'FJ', name: 'Fiji', dial: '+679', flag: '🇫🇯' },
  { code: 'PG', name: 'Papua New Guinea', dial: '+675', flag: '🇵🇬' },
];

export default function Auth({ initialRefCode = '' }: { initialRefCode?: string }) {
  const { dispatch, state } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>(initialRefCode ? 'signup' : 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [refAppliedViaLink, setRefAppliedViaLink] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', referralCode: '',
  });

  // Terms & conditions state
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsTab, setTermsTab] = useState<'terms' | 'disclaimer' | 'privacy'>('terms');

  // Country code state
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(
    countryCodes.find(c => c.code === 'US')!
  );
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const pickerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-fill referral code from URL
  useEffect(() => {
    if (initialRefCode && !form.referralCode) {
      setForm(prev => ({ ...prev, referralCode: initialRefCode.toUpperCase() }));
      setRefAppliedViaLink(true);
      setMode('signup');
      dispatch({ type: 'SET_TOAST', payload: { message: '🎉 Referral code applied automatically!', type: 'success' } });
    }
  }, [initialRefCode]);

  // Close picker on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowCountryPicker(false);
        setCountrySearch('');
      }
    }
    if (showCountryPicker) {
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [showCountryPicker]);

  // Auto-focus search on picker open
  useEffect(() => {
    if (showCountryPicker && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [showCountryPicker]);

  // Filter countries by search
  const filteredCountries = useMemo(() => {
    if (!countrySearch.trim()) return countryCodes;
    const q = countrySearch.toLowerCase().trim();
    return countryCodes.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dial.includes(q)
    );
  }, [countrySearch]);

  // Strip leading zeros from phone number
  const handlePhoneChange = (value: string) => {
    // Remove all non-digit characters
    let digits = value.replace(/[^0-9]/g, '');
    // Strip leading zeros
    digits = digits.replace(/^0+/, '');
    setForm({ ...form, phone: digits });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      dispatch({ type: 'LOGIN', payload: { email: form.email, password: form.password } });
    } else {
      if (!form.name || !form.email || !form.password) return;
      if (!form.phone) {
        dispatch({ type: 'SET_TOAST', payload: { message: 'Please enter your mobile number', type: 'error' } });
        return;
      }
      if (!agreedToTerms) {
        dispatch({ type: 'SET_TOAST', payload: { message: 'Please agree to Terms & Conditions and Disclaimer to proceed', type: 'error' } });
        return;
      }
      // Combine country code + phone number
      const fullPhone = `${selectedCountry.dial}${form.phone}`;
      dispatch({
        type: 'SIGNUP',
        payload: {
          name: form.name,
          email: form.email,
          password: form.password,
          phone: fullPhone,
          referralCode: form.referralCode || undefined,
        },
      });
    }
  };

  const features = [
    { icon: TrendingUp, text: 'Up to 40% Weekly Returns', color: 'text-emerald-400' },
    { icon: Zap, text: 'Automated Mining System', color: 'text-amber-400' },
    { icon: Users, text: '3-Level MLM Commission', color: 'text-blue-400' },
  ];

  const dark = state.darkMode;

  return (
    <div className={`min-h-screen flex flex-col ${dark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      {/* Header Section */}
      <div className="relative overflow-hidden pt-12 pb-8 px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 flex flex-col items-center justify-center"
        >
          {state.appLogo ? (
            <img src={state.appLogo} alt={state.appName} className="w-24 h-24 rounded-2xl object-cover shadow-lg shadow-amber-500/30 mb-5 mx-auto" />
          ) : (
            <div className="flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 shadow-lg shadow-amber-500/30 mb-5 mx-auto">
              <Shield className="w-12 h-12 text-white" />
            </div>
          )}
          <h1 className={`text-3xl font-bold mb-1 text-center ${dark ? 'text-white' : 'text-slate-900'}`}>
            {state.appName}
          </h1>
          <p className={`text-sm text-center ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            Invest • Mine • Earn
          </p>
        </motion.div>
      </div>

      {/* Features */}
      <div className="px-6 pb-6">
        <div className="flex gap-3">
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`flex-1 p-3 rounded-xl text-center ${
                dark ? 'bg-slate-900/80 border border-slate-800' : 'bg-white border border-slate-200 shadow-sm'
              }`}
            >
              <f.icon className={`w-5 h-5 mx-auto mb-1 ${f.color}`} />
              <p className={`text-[10px] leading-tight ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                {f.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Auth Form */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`flex-1 rounded-t-3xl px-6 pt-8 pb-8 ${
          dark ? 'bg-slate-900' : 'bg-white shadow-lg'
        }`}
      >
        {/* Tab Switch */}
        <div className={`flex rounded-xl p-1 mb-6 ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
          {(['login', 'signup'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setMode(tab)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                mode === tab
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : dark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {tab === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.form
            key={mode}
            initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === 'login' ? 20 : -20 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {mode === 'signup' && (
              <div>
                <label className={`text-xs font-medium mb-1 block ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${
                    dark
                      ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                  }`}
                  placeholder="John Doe"
                  required
                />
              </div>
            )}

            <div>
              <label className={`text-xs font-medium mb-1 block ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${
                  dark
                    ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                    : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                }`}
                placeholder="you@email.com"
                required
              />
            </div>

            <div>
              <label className={`text-xs font-medium mb-1 block ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all pr-12 ${
                    dark
                      ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                      : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                  }`}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${dark ? 'text-slate-500' : 'text-slate-400'}`}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <>
                {/* ===== INTERNATIONAL PHONE NUMBER FIELD ===== */}
                <div>
                  <label className={`text-xs font-medium mb-1 flex items-center gap-1.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                    <Phone className="w-3.5 h-3.5" />
                    Mobile Number
                  </label>
                  <div className="relative" ref={pickerRef}>
                    <div className={`flex rounded-xl overflow-hidden border transition-all ${
                      dark
                        ? 'bg-slate-800 border-slate-700 focus-within:border-amber-500'
                        : 'bg-slate-50 border-slate-200 focus-within:border-amber-500'
                    }`}>
                      {/* Country Code Selector Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setShowCountryPicker(!showCountryPicker);
                          setCountrySearch('');
                        }}
                        className={`flex items-center gap-1.5 px-3 py-3 border-r shrink-0 transition-colors ${
                          dark
                            ? 'border-slate-700 hover:bg-slate-700/60 text-white'
                            : 'border-slate-200 hover:bg-slate-100 text-slate-900'
                        }`}
                      >
                        <span className="text-lg leading-none">{selectedCountry.flag}</span>
                        <span className="text-xs font-semibold">{selectedCountry.dial}</span>
                        <ChevronDown className={`w-3 h-3 transition-transform ${showCountryPicker ? 'rotate-180' : ''} ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                      </button>

                      {/* Phone Number Input */}
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={form.phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className={`flex-1 px-3 py-3 text-sm outline-none bg-transparent ${
                          dark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'
                        }`}
                        placeholder="Enter number without leading 0"
                        required
                      />
                    </div>

                    {/* Country Code Dropdown */}
                    <AnimatePresence>
                      {showCountryPicker && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -4, scale: 0.97 }}
                          transition={{ duration: 0.15 }}
                          className={`absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden shadow-2xl z-50 ${
                            dark
                              ? 'bg-slate-800 border border-slate-700 shadow-black/50'
                              : 'bg-white border border-slate-200 shadow-slate-300/40'
                          }`}
                        >
                          {/* Search Input */}
                          <div className={`p-2.5 border-b ${dark ? 'border-slate-700' : 'border-slate-100'}`}>
                            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                              dark ? 'bg-slate-900' : 'bg-slate-50'
                            }`}>
                              <Search className={`w-3.5 h-3.5 shrink-0 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                              <input
                                ref={searchInputRef}
                                type="text"
                                value={countrySearch}
                                onChange={(e) => setCountrySearch(e.target.value)}
                                className={`flex-1 text-xs outline-none bg-transparent ${
                                  dark ? 'text-white placeholder:text-slate-600' : 'text-slate-900 placeholder:text-slate-400'
                                }`}
                                placeholder="Search country or code..."
                              />
                              {countrySearch && (
                                <button
                                  type="button"
                                  onClick={() => setCountrySearch('')}
                                  className={`${dark ? 'text-slate-500' : 'text-slate-400'}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Country List */}
                          <div className="max-h-52 overflow-y-auto overscroll-contain">
                            {filteredCountries.length === 0 ? (
                              <div className={`py-6 text-center text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                                No countries found
                              </div>
                            ) : (
                              filteredCountries.map((country) => {
                                const isSelected = selectedCountry.code === country.code;
                                return (
                                  <button
                                    key={country.code}
                                    type="button"
                                    onClick={() => {
                                      setSelectedCountry(country);
                                      setShowCountryPicker(false);
                                      setCountrySearch('');
                                    }}
                                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                                      isSelected
                                        ? dark
                                          ? 'bg-amber-500/10 text-amber-400'
                                          : 'bg-amber-50 text-amber-700'
                                        : dark
                                          ? 'text-slate-300 hover:bg-slate-700/50'
                                          : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    <span className="text-lg leading-none w-7 text-center">{country.flag}</span>
                                    <span className="flex-1 text-xs font-medium truncate">{country.name}</span>
                                    <span className={`text-xs font-semibold shrink-0 px-2 py-0.5 rounded-md ${
                                      isSelected
                                        ? dark ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-100 text-amber-700'
                                        : dark ? 'bg-slate-700 text-slate-400' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                      {country.dial}
                                    </span>
                                    {isSelected && (
                                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <p className={`text-[10px] mt-1.5 flex items-start gap-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                    <span className="shrink-0 mt-px">ℹ️</span>
                    <span>Select your country code and enter number without leading zero (e.g. for 0312... enter 312...)</span>
                  </p>
                </div>

                <div>
                  <label className={`text-xs font-medium mb-1 block ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Referral Code <span className={`${dark ? 'text-slate-600' : 'text-slate-400'}`}>(Optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={form.referralCode}
                      onChange={(e) => {
                        if (!refAppliedViaLink) {
                          setForm({ ...form, referralCode: e.target.value.toUpperCase() });
                        }
                      }}
                      readOnly={refAppliedViaLink}
                      className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${
                        refAppliedViaLink
                          ? dark
                            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold cursor-not-allowed'
                            : 'bg-emerald-50 border border-emerald-300 text-emerald-700 font-semibold cursor-not-allowed'
                          : dark
                            ? 'bg-slate-800 border border-slate-700 text-white focus:border-amber-500'
                            : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-amber-500'
                      }`}
                      placeholder="TNXXXXXX"
                    />
                    {refAppliedViaLink && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          dark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'
                        }`}>
                          ✓ Applied via link
                        </span>
                      </div>
                    )}
                  </div>
                  <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                    {refAppliedViaLink
                      ? '🔗 Referral code was automatically applied from your invite link'
                      : 'Enter a referral code to get extra benefits for you and your referrer'
                    }
                  </p>
                </div>

                {/* ===== TERMS & CONDITIONS CHECKBOX ===== */}
                <div className={`rounded-xl p-3.5 border ${
                  dark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setAgreedToTerms(!agreedToTerms)}
                      className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                        agreedToTerms
                          ? 'bg-gradient-to-br from-amber-500 to-orange-500 border-amber-500 shadow-sm shadow-amber-500/30'
                          : dark
                            ? 'border-slate-600 hover:border-slate-500 bg-slate-800'
                            : 'border-slate-300 hover:border-slate-400 bg-white'
                      }`}
                    >
                      {agreedToTerms && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
                          <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                        </motion.div>
                      )}
                    </button>
                    <div className="flex-1">
                      <p className={`text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-700'}`}>
                        I have read and agree to the{' '}
                        <button
                          type="button"
                          onClick={() => { setTermsTab('terms'); setShowTermsModal(true); }}
                          className="text-amber-500 font-semibold underline underline-offset-2 hover:text-amber-400 transition-colors"
                        >
                          Terms & Conditions
                        </button>
                        ,{' '}
                        <button
                          type="button"
                          onClick={() => { setTermsTab('privacy'); setShowTermsModal(true); }}
                          className="text-amber-500 font-semibold underline underline-offset-2 hover:text-amber-400 transition-colors"
                        >
                          Privacy Policy
                        </button>
                        {' '}and{' '}
                        <button
                          type="button"
                          onClick={() => { setTermsTab('disclaimer'); setShowTermsModal(true); }}
                          className="text-amber-500 font-semibold underline underline-offset-2 hover:text-amber-400 transition-colors"
                        >
                          Risk Disclaimer
                        </button>
                      </p>
                      <p className={`text-[10px] mt-1 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                        You must agree before creating your account
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={mode === 'signup' && !agreedToTerms}
              className={`w-full py-3.5 rounded-xl font-semibold text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${
                mode === 'signup' && !agreedToTerms
                  ? dark
                    ? 'bg-slate-700 text-slate-500 shadow-none cursor-not-allowed'
                    : 'bg-slate-200 text-slate-400 shadow-none cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/25'
              }`}
            >
              {mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" /> Sign In
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Create Account
                </>
              )}
              <ChevronRight className="w-4 h-4" />
            </motion.button>

            {mode === 'signup' && !agreedToTerms && (
              <p className={`text-center text-[11px] flex items-center justify-center gap-1 ${dark ? 'text-red-400/60' : 'text-red-400'}`}>
                <AlertTriangle className="w-3 h-3" />
                Please accept Terms & Conditions to continue
              </p>
            )}

            {mode === 'signup' && agreedToTerms && (
              <p className={`text-center text-xs ${dark ? 'text-slate-500' : 'text-slate-400'}`}>
                🎁 Get <span className="text-amber-500 font-bold">${state.adminSettings.signupBonus}</span> signup bonus instantly!
              </p>
            )}



          </motion.form>
        </AnimatePresence>
      </motion.div>

      {/* ===== TERMS & CONDITIONS FULL SCREEN DIALOG ===== */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowTermsModal(false)} />

            {/* Dialog */}
            <motion.div
              initial={{ opacity: 0, y: 80, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 80, scale: 0.95 }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className={`relative w-full max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl ${
                dark ? 'bg-slate-900 shadow-black/60' : 'bg-white shadow-slate-400/30'
              }`}
            >
              {/* Modal Header */}
              <div className={`shrink-0 px-5 pt-5 pb-3 border-b ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                      <ScrollText className="w-4.5 h-4.5 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-base font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Legal Agreement</h3>
                      <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{state.appName} — Please read carefully</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(false)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      dark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-500'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Tabs */}
                <div className={`flex rounded-xl p-1 ${dark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  {([
                    { key: 'terms' as const, label: 'Terms', icon: FileText },
                    { key: 'disclaimer' as const, label: 'Disclaimer', icon: AlertTriangle },
                    { key: 'privacy' as const, label: 'Privacy', icon: Shield },
                  ]).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setTermsTab(tab.key)}
                      className={`flex-1 py-2 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${
                        termsTab === tab.key
                          ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                          : dark ? 'text-slate-400 hover:text-slate-300' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <tab.icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Content */}
              <div className={`flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs leading-relaxed ${
                dark ? 'text-slate-300' : 'text-slate-600'
              }`}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={termsTab}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    {termsTab === 'terms' && (
                      <div className="space-y-4">
                        <div className={`p-3 rounded-xl border ${dark ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200'}`}>
                          <p className={`text-[11px] font-semibold mb-1 ${dark ? 'text-amber-400' : 'text-amber-700'}`}>📋 Last Updated: {new Date().toLocaleDateString()}</p>
                          <p className={`text-[10px] ${dark ? 'text-amber-400/70' : 'text-amber-600'}`}>
                            By creating an account, you acknowledge that you have read, understood, and agree to be bound by these terms.
                          </p>
                        </div>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>1. Acceptance of Terms</h4>
                        <p>By accessing and using {state.appName} (&quot;the Platform&quot;), you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, you must not use the Platform. These terms constitute a legally binding agreement between you (&quot;User&quot;) and {state.appName} (&quot;Company&quot;, &quot;We&quot;, &quot;Us&quot;).</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>2. Eligibility</h4>
                        <p>You must be at least 18 years old to use this Platform. By registering, you confirm that: (a) you are of legal age in your jurisdiction; (b) you have the legal capacity to enter into this agreement; (c) you are not located in a restricted jurisdiction where cryptocurrency trading or mining is prohibited; (d) you will provide accurate and truthful registration information.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>3. Account Registration & Security</h4>
                        <p>Users are responsible for maintaining the confidentiality of their login credentials. Each account is for personal use only and must not be shared. You must immediately notify us of any unauthorized access to your account. We reserve the right to suspend or terminate accounts that violate our terms. Multi-accounting is strictly prohibited and may result in forfeiture of funds.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>4. Investment Plans & Returns</h4>
                        <p>The Platform offers various investment plans with projected returns. Investment amounts, durations, and returns are subject to change at the Company&apos;s discretion. Past performance does not guarantee future results. The Company reserves the right to modify, suspend, or discontinue any investment plan at any time. Minimum investment thresholds must be met using deposited funds only — promotional bonuses and credits are not eligible for investment.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>5. Mining Operations</h4>
                        <p>The mining feature provides simulated digital asset mining with variable speeds. Mining speeds and rewards are determined by the Platform and may be adjusted without prior notice. Mining earnings are credited to your mining wallet and can be transferred to your main wallet. The Company does not guarantee any specific mining output or earnings rate.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>6. Referral & MLM Program</h4>
                        <p>The multi-level marketing (MLM) referral program rewards users for bringing new members to the Platform. Referral commissions are calculated based on the active investments of referred users across up to 3 levels. Manipulation of the referral system, including self-referral or fraudulent signups, will result in immediate account termination and forfeiture of earnings. The Company reserves the right to modify commission rates and referral bonus amounts.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>7. Deposits & Withdrawals</h4>
                        <p>All deposits require admin verification and approval before being credited to your account. Withdrawal requests are subject to review and processing times. The Company may impose minimum and maximum withdrawal limits. Withdrawal fees may apply as determined by the Platform. The Company reserves the right to request identity verification (KYC) before processing withdrawals. Suspicious transactions may be held for further investigation.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>8. Prohibited Activities</h4>
                        <p>Users shall not: (a) use the Platform for money laundering or terrorist financing; (b) attempt to manipulate or exploit Platform systems; (c) use automated bots or scripts; (d) impersonate other users or Company representatives; (e) engage in fraudulent activities of any kind; (f) circumvent security measures; (g) use VPNs to bypass geographical restrictions.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>9. Limitation of Liability</h4>
                        <p>The Company shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Platform. Our total liability shall not exceed the amount you have deposited. We are not responsible for losses due to market volatility, technical failures, or circumstances beyond our control.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>10. Termination</h4>
                        <p>We may terminate or suspend your account at any time for violation of these terms. Upon termination, the Company will make reasonable efforts to return eligible funds, minus any applicable fees or penalties. Users may close their accounts by contacting support, subject to completion of pending transactions.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>11. Modifications to Terms</h4>
                        <p>The Company reserves the right to modify these Terms at any time. Changes will be effective immediately upon posting. Continued use of the Platform after modifications constitutes acceptance of the updated Terms. Users will be notified of material changes through the Platform&apos;s notification system.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>12. Governing Law</h4>
                        <p>These Terms shall be governed by and construed in accordance with applicable international commercial law. Any disputes arising under these Terms shall be resolved through binding arbitration.</p>
                      </div>
                    )}

                    {termsTab === 'disclaimer' && (
                      <div className="space-y-4">
                        <div className={`p-3 rounded-xl border ${dark ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200'}`}>
                          <p className={`text-[11px] font-semibold mb-1 flex items-center gap-1.5 ${dark ? 'text-red-400' : 'text-red-700'}`}>
                            <AlertTriangle className="w-3.5 h-3.5" /> ⚠️ HIGH RISK WARNING
                          </p>
                          <p className={`text-[10px] ${dark ? 'text-red-400/70' : 'text-red-600'}`}>
                            Cryptocurrency and digital asset investments carry significant risk. Please read this disclaimer in its entirety before proceeding.
                          </p>
                        </div>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Investment Risk Disclaimer</h4>
                        <p>Investing in cryptocurrency and digital assets involves substantial risk of loss and is not suitable for all investors. The value of digital assets can fluctuate significantly, and you may lose some or all of your invested capital. You should only invest funds that you can afford to lose entirely without affecting your financial stability or lifestyle.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>No Guaranteed Returns</h4>
                        <p>While the Platform displays projected returns on investment plans, these are estimates and are not guaranteed. Market conditions, regulatory changes, operational factors, and other variables may affect actual returns. Historical performance is not indicative of future results. The Company makes no representations or warranties regarding the profitability of any investment plan.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Not Financial Advice</h4>
                        <p>The information provided on this Platform does not constitute financial advice, investment advice, trading advice, or any other form of professional advice. You should consult with a qualified financial advisor before making any investment decisions. The Company and its affiliates are not registered financial advisors, brokers, or dealers.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Regulatory Risk</h4>
                        <p>Cryptocurrency regulations vary by jurisdiction and are subject to change. You are solely responsible for ensuring compliance with all applicable laws and regulations in your jurisdiction. Changes in regulatory frameworks may adversely impact the Platform&apos;s operations, your investments, and your ability to withdraw funds. The Platform may be required to restrict or terminate services in certain jurisdictions without prior notice.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Technology & Security Risks</h4>
                        <p>Digital asset platforms are subject to technological risks including but not limited to: hacking, cyber attacks, smart contract vulnerabilities, software bugs, server outages, and network congestion. While we implement industry-standard security measures, no system is completely secure. Users acknowledge these risks and agree that the Company is not liable for losses resulting from security breaches or technical failures.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Mining Disclaimer</h4>
                        <p>The mining feature on this Platform is simulated and should not be confused with traditional cryptocurrency mining (Proof-of-Work). Mining speeds, rewards, and output are controlled by the Platform and may be modified at any time. Mining earnings are subject to the same risks as other digital assets on the Platform.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>MLM & Referral Program Disclaimer</h4>
                        <p>The multi-level marketing referral program involves earning commissions based on the activity of referred users. Earnings from the MLM program are variable and depend on the activity of your network. There is no guarantee of income from the referral program. The MLM structure should not be the primary reason for using the Platform. Users should not invest money solely based on referral incentives.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>Tax Obligations</h4>
                        <p>Users are solely responsible for determining and fulfilling their tax obligations related to transactions on this Platform. The Company does not provide tax advice and is not responsible for any tax liabilities that may arise from your use of the Platform. Consult a qualified tax professional regarding your specific tax obligations.</p>

                        <div className={`p-3 rounded-xl border mt-4 ${dark ? 'bg-yellow-500/5 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200'}`}>
                          <p className={`text-[11px] font-bold mb-1 ${dark ? 'text-yellow-400' : 'text-yellow-700'}`}>⚡ IMPORTANT NOTICE</p>
                          <p className={`text-[10px] leading-relaxed ${dark ? 'text-yellow-400/70' : 'text-yellow-600'}`}>
                            By proceeding, you acknowledge that you have read this disclaimer, understand the risks involved, and accept full responsibility for your investment decisions. Never invest more than you can afford to lose. If you are uncertain, seek independent professional advice.
                          </p>
                        </div>
                      </div>
                    )}

                    {termsTab === 'privacy' && (
                      <div className="space-y-4">
                        <div className={`p-3 rounded-xl border ${dark ? 'bg-blue-500/5 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
                          <p className={`text-[11px] font-semibold mb-1 ${dark ? 'text-blue-400' : 'text-blue-700'}`}>🔒 Your Privacy Matters</p>
                          <p className={`text-[10px] ${dark ? 'text-blue-400/70' : 'text-blue-600'}`}>
                            We are committed to protecting your personal information and your right to privacy.
                          </p>
                        </div>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>1. Information We Collect</h4>
                        <p>We collect information that you provide directly: full name, email address, phone number, payment information, and identity documents (when applicable). We also collect usage data: IP address, device type, browser information, pages visited, transaction history, and referral activity.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>2. How We Use Your Information</h4>
                        <p>Your information is used to: (a) create and manage your account; (b) process transactions and deposits; (c) communicate about your account, updates, and promotions; (d) enforce our Terms and prevent fraud; (e) comply with legal and regulatory requirements; (f) improve our Platform and user experience; (g) calculate referral commissions and MLM earnings.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>3. Data Security</h4>
                        <p>We implement appropriate technical and organizational security measures to protect your personal data. This includes encryption of sensitive data, secure servers, regular security audits, and access controls. However, no electronic transmission over the internet or data storage technology can be guaranteed to be 100% secure.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>4. Data Sharing</h4>
                        <p>We do not sell your personal data. We may share your information with: (a) payment processors to complete transactions; (b) regulatory authorities when required by law; (c) service providers who assist in operating our Platform (under strict confidentiality agreements); (d) law enforcement agencies when legally compelled.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>5. Cookies & Tracking</h4>
                        <p>We use cookies and similar tracking technologies to enhance user experience, analyze Platform usage, and remember your preferences including theme settings. You can control cookie settings through your browser preferences.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>6. Data Retention</h4>
                        <p>We retain your personal information for as long as your account is active or as needed to provide services. We will retain and use your data as necessary to comply with legal obligations, resolve disputes, and enforce our agreements. Upon account deletion request, we will remove your data within 30 days, except where retention is required by law.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>7. Your Rights</h4>
                        <p>Depending on your jurisdiction, you may have the right to: (a) access your personal data; (b) correct inaccurate data; (c) request deletion of your data; (d) object to or restrict processing; (e) data portability; (f) withdraw consent. Contact our support team to exercise these rights.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>8. Children&apos;s Privacy</h4>
                        <p>Our Platform is not intended for users under the age of 18. We do not knowingly collect personal information from minors. If we discover that a minor has provided us with personal information, we will take steps to delete such information promptly.</p>

                        <h4 className={`font-bold text-sm ${dark ? 'text-white' : 'text-slate-900'}`}>9. Changes to Privacy Policy</h4>
                        <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on the Platform and updating the &quot;Last Updated&quot; date. Your continued use of the Platform after changes are posted constitutes acceptance of the updated policy.</p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Modal Footer with Accept Button */}
              <div className={`shrink-0 px-5 py-4 border-t ${dark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-100 bg-white/80'} backdrop-blur-sm`}>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTermsModal(false)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      dark
                        ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAgreedToTerms(true);
                      setShowTermsModal(false);
                    }}
                    className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    I Agree to All Terms
                  </button>
                </div>
                <p className={`text-center text-[10px] mt-2 ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
                  By clicking &quot;I Agree&quot;, you confirm you have read and accept all terms above
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
