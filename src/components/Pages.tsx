import { motion } from 'framer-motion';
import { useApp } from '../context';
import {
  FileText, Shield, Lock, HelpCircle, Mail, Phone, MapPin, Globe,
  ChevronDown, MessageCircle, Clock, AlertTriangle, Scale, Zap,
  Users, TrendingUp, Cpu, Wallet, CheckCircle, ExternalLink, ArrowLeft
} from 'lucide-react';
import { useState } from 'react';

// ===================== WHITE PAPER =====================
export function WhitePaper() {
  const { state, dispatch } = useApp();
  const dark = state.darkMode;
  const appName = state.appName;

  const sections = [
    {
      title: 'Executive Summary',
      icon: FileText,
      content: `${appName} is a next-generation decentralized investment and mining ecosystem that combines the power of cryptocurrency mining, strategic investment plans, and a multi-level referral network to create sustainable wealth generation opportunities for participants worldwide.

Our platform addresses the growing demand for accessible, transparent, and profitable digital asset investment vehicles by offering a comprehensive suite of financial tools designed for both novice and experienced investors.

The ${appName} ecosystem is built on three core pillars: Automated Mining Operations, Structured Investment Plans, and a Community-Driven MLM Network that rewards participants for growing the ecosystem.`
    },
    {
      title: 'Introduction & Vision',
      icon: Globe,
      content: `The global cryptocurrency market has demonstrated exponential growth, with digital assets becoming an integral part of the modern financial landscape. However, traditional barriers to entry — including technical complexity, high capital requirements, and lack of user-friendly platforms — continue to limit widespread adoption.

${appName} was conceived to bridge this gap by creating an intuitive, all-in-one platform that democratizes access to cryptocurrency mining, investment, and community-based earning opportunities.

Our Vision: To become the world's most trusted and accessible cryptocurrency investment ecosystem, empowering millions of users to build financial independence through innovative digital asset solutions.

Our Mission: To provide a secure, transparent, and user-friendly platform that combines mining technology, structured investment plans, and community rewards to deliver consistent, sustainable returns for our global user base.`
    },
    {
      title: 'Mining Technology',
      icon: Cpu,
      content: `${appName} utilizes a proprietary cloud-based mining algorithm that distributes computational power across our decentralized network of nodes. This innovative approach eliminates the need for users to purchase expensive mining hardware or manage complex mining configurations.

Key Features:
• Progressive Mining Speed — Base mining starts at 0.00001 with automatic progression
• Referral-Boosted Mining — Each direct referral increases mining speed through our odd-growth pattern algorithm
• Zero Hardware Requirements — All mining operations are handled server-side
• Real-Time Earnings Display — Watch your mining balance grow in real-time with live animations
• Instant Claim System — Transfer mining earnings to your main wallet at any time

Mining Speed Algorithm:
Default Pattern: 0.00001 → 0.00002 → 0.00003 (linear progression)
With Referrals: 0.00001 → 0.00003 → 0.00005 (odd-growth acceleration)
Each additional referral increases the growth rate multiplier, creating exponentially faster mining returns for active community builders.`
    },
    {
      title: 'Investment Plans',
      icon: TrendingUp,
      content: `${appName} offers three carefully structured investment plans designed to cater to investors at every level. Each plan has been optimized to deliver competitive returns within a 7-day maturity cycle.

Starter Plan — $10 Investment
• Weekly Profit: $4 (40% ROI)
• Total Return: $14
• Maturity Period: 7 Days
• Ideal for: New investors testing the platform

Growth Plan — $100 Investment
• Weekly Profit: $40 (40% ROI)
• Total Return: $140
• Maturity Period: 7 Days
• Ideal for: Intermediate investors seeking consistent returns

Premium Plan — $500 Investment
• Weekly Profit: $200 (40% ROI)
• Total Return: $700
• Maturity Period: 7 Days
• Ideal for: Serious investors maximizing their portfolio

All investment returns are backed by our diversified revenue streams including mining operations, trading algorithms, and ecosystem fees. Profits are automatically credited upon plan maturity with full transparency.`
    },
    {
      title: 'MLM & Referral System',
      icon: Users,
      content: `The ${appName} Multi-Level Marketing (MLM) system is designed to reward community growth through a transparent 3-level commission structure. This system creates a win-win ecosystem where both referrers and new members benefit from network expansion.

Commission Structure:
• Level 1 (Direct Referrals): 10% commission on investments
• Level 2 (Indirect Referrals): 5% commission on investments
• Level 3 (Extended Network): 2% commission on investments

Referral Benefits:
• Instant Sign-Up Bonus: Earn a joining bonus for every successful referral
• Mining Speed Boost: Each referral increases your mining speed progressively
• Passive Income: Earn ongoing commissions from your team's investment activities
• Team Analytics: Track your team size, active members, and total earnings in real-time

The MLM system is fully automated with instant commission crediting, transparent tracking dashboards, and no hidden fees or requirements.`
    },
    {
      title: 'Wallet & Financial System',
      icon: Wallet,
      content: `${appName} features a comprehensive multi-wallet system designed for maximum flexibility and transparency in managing your digital assets.

Wallet Types:
• Main Balance — Primary wallet for deposits, withdrawals, and investments
• Mining Earnings — Accumulates mining rewards; transferable to main balance
• Investment Earnings — Receives matured investment returns; transferable to main balance
• Referral Earnings — Collects MLM commissions and referral bonuses; transferable to main balance

Deposit System:
• Multiple payment methods (Bank Transfer, BTC, USDT TRC20, and more)
• Secure screenshot-based proof of payment upload
• Admin-verified deposit processing for maximum security
• Real-time status tracking (Pending → Approved/Rejected)

Withdrawal System:
• Request withdrawals from main balance at any time
• Admin-processed for security and compliance
• Minimum withdrawal thresholds for network optimization
• Full transaction history with status tracking

Security Measures:
• End-to-end encrypted transactions
• Multi-layer verification process
• Admin oversight on all financial operations
• Real-time notifications for all wallet activities`
    },
    {
      title: 'Tokenomics & Revenue Model',
      icon: Zap,
      content: `${appName} operates on a sustainable revenue model that ensures long-term platform viability and consistent returns for participants.

Revenue Streams:
1. Mining Operations — Revenue generated from computational mining across multiple blockchain networks
2. Trading Algorithms — Proprietary trading bots operating across major cryptocurrency exchanges
3. Platform Fees — Minimal service fees on transactions and withdrawals
4. Enterprise Solutions — B2B mining and blockchain infrastructure services
5. Ecosystem Growth — Value appreciation from expanding user base and network effects

Sustainability Framework:
• Diversified revenue ensures no single point of failure
• Reserve fund maintained for market volatility protection
• Regular audits and transparency reports
• Scalable infrastructure designed for exponential growth

Token Distribution (Future):
• 40% — Community Rewards & Mining Pool
• 25% — Platform Development & Operations
• 15% — Marketing & Partnership Growth
• 10% — Reserve Fund & Security
• 10% — Founding Team & Advisors (vested over 24 months)`
    },
    {
      title: 'Security & Compliance',
      icon: Shield,
      content: `Security is the cornerstone of the ${appName} platform. We implement enterprise-grade security protocols to protect user assets, personal information, and platform integrity.

Technical Security:
• 256-bit AES encryption for all data at rest and in transit
• SSL/TLS certificate protection for all communications
• Regular penetration testing and security audits
• DDoS protection and firewall infrastructure
• Automated threat detection and response systems

Operational Security:
• Manual admin verification for all deposits and withdrawals
• Multi-factor authentication (planned for future release)
• IP-based access monitoring
• Automated suspicious activity alerts
• Regular backup and disaster recovery procedures

Compliance:
• KYC/AML procedures for high-value transactions
• Adherence to international financial regulations
• Regular compliance reviews and updates
• Transparent reporting and record-keeping
• User data protection in accordance with global privacy standards`
    },
    {
      title: 'Roadmap',
      icon: CheckCircle,
      content: `Phase 1 — Foundation (Current)
✅ Platform launch with core features
✅ Mining system deployment
✅ Investment plans activation
✅ MLM referral system implementation
✅ Multi-payment deposit system
✅ Admin dashboard and management tools

Phase 2 — Expansion (Q2-Q3)
🔄 Mobile application (iOS & Android)
🔄 Additional cryptocurrency support
🔄 Advanced trading features
🔄 API integration for third-party platforms
🔄 Multi-language support

Phase 3 — Innovation (Q3-Q4)
📋 Native token launch
📋 Decentralized exchange (DEX) integration
📋 Staking and yield farming features
📋 NFT marketplace integration
📋 Institutional investment products

Phase 4 — Global Scale (Next Year)
📋 Global regulatory licensing
📋 Fiat on-ramp/off-ramp partnerships
📋 AI-powered investment advisory
📋 Cross-chain bridge technology
📋 Physical debit card program`
    },
    {
      title: 'Disclaimer',
      icon: AlertTriangle,
      content: `This White Paper is for informational purposes only and does not constitute financial advice, investment advice, trading advice, or any other sort of advice. ${appName} does not recommend that any cryptocurrency should be bought, sold, or held by you. You should conduct your own due diligence and consult your financial advisor before making any investment decisions.

Cryptocurrency investments carry inherent risks including but not limited to market volatility, regulatory changes, technological risks, and potential loss of capital. Past performance is not indicative of future results.

The information provided in this document is believed to be accurate at the time of publication but ${appName} makes no representations or warranties regarding the completeness, accuracy, or reliability of any information presented herein.

By using the ${appName} platform, you acknowledge that you have read, understood, and accepted the terms outlined in this White Paper, along with our Terms & Conditions and Risk Disclaimer.`
    },
  ];

  const [openSections, setOpenSections] = useState<Record<number, boolean>>({ 0: true });

  const toggleSection = (index: number) => {
    setOpenSections(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="pb-28 pt-2 px-4">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'home' })}
        className={`flex items-center gap-2 mb-4 text-xs font-medium ${dark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'} transition-colors`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${dark ? 'bg-gradient-to-br from-amber-900/30 via-orange-900/20 to-slate-900' : 'bg-gradient-to-br from-amber-50 via-orange-50 to-white'} border ${dark ? 'border-amber-800/30' : 'border-amber-200/60'}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-10 -mt-10 blur-2xl" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/25">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>White Paper</h1>
            <p className={`text-xs ${dark ? 'text-amber-400/70' : 'text-amber-600/70'}`}>v1.0 · {appName}</p>
          </div>
        </div>
        <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Comprehensive documentation of the {appName} ecosystem, technology, and roadmap.
        </p>
      </motion.div>

      {/* Sections */}
      <div className="space-y-2.5">
        {sections.map((section, index) => {
          const Icon = section.icon;
          const isOpen = openSections[index] || false;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`rounded-2xl overflow-hidden border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
            >
              <button
                onClick={() => toggleSection(index)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${dark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${dark ? 'bg-amber-500/15' : 'bg-amber-50'}`}>
                  <Icon className={`w-4 h-4 ${dark ? 'text-amber-400' : 'text-amber-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>
                    {index + 1}. {section.title}
                  </p>
                </div>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                </motion.div>
              </button>

              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`px-4 pb-4 border-t ${dark ? 'border-slate-800/50' : 'border-slate-100'}`}
                >
                  <p className={`text-xs leading-[1.8] whitespace-pre-line pt-3 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {section.content}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Footer */}
      <div className={`mt-6 text-center p-4 rounded-2xl ${dark ? 'bg-slate-900/50 border border-slate-800/40' : 'bg-slate-50 border border-slate-200/40'}`}>
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          © {new Date().getFullYear()} {appName}. All rights reserved.
        </p>
        <p className={`text-[10px] mt-1 ${dark ? 'text-slate-700' : 'text-slate-300'}`}>
          This document is subject to change without notice.
        </p>
      </div>
    </div>
  );
}


// ===================== PRIVACY POLICY =====================
export function PrivacyPolicy() {
  const { state, dispatch } = useApp();
  const dark = state.darkMode;
  const appName = state.appName;

  const sections = [
    {
      title: 'Information We Collect',
      content: `We collect information you provide directly when creating an account, including:

• Personal Identification: Full name, email address, phone number with country code
• Account Data: Password (encrypted), referral codes, account creation date
• Financial Data: Deposit amounts, withdrawal requests, investment activities, wallet balances
• Transaction Records: Complete history of all financial transactions within the platform
• Verification Documents: Payment proof screenshots submitted during deposit requests
• Device Information: Browser type, IP address, operating system, device identifiers
• Usage Data: Pages visited, features used, time spent on platform, interaction patterns

We collect this information to provide, maintain, and improve our services, process transactions, and communicate with you about your account.`
    },
    {
      title: 'How We Use Your Information',
      content: `Your information is used for the following purposes:

• Account Management: Creating and maintaining your account, processing authentication
• Financial Operations: Processing deposits, withdrawals, investments, and mining rewards
• Security: Detecting and preventing fraud, unauthorized access, and suspicious activities
• Communication: Sending transaction notifications, account alerts, and platform updates
• Compliance: Meeting legal and regulatory requirements, including KYC/AML obligations
• Improvement: Analyzing usage patterns to enhance platform features and user experience
• Support: Responding to your inquiries, resolving issues, and providing customer assistance
• Marketing: With your consent, sending promotional content about new features and opportunities

We will never sell your personal information to third parties for advertising purposes.`
    },
    {
      title: 'Data Security',
      content: `We implement comprehensive security measures to protect your personal information:

• Encryption: All data is encrypted using industry-standard 256-bit AES encryption at rest and TLS 1.3 encryption in transit
• Access Control: Strict role-based access controls limit data access to authorized personnel only
• Infrastructure: Our servers are hosted on enterprise-grade cloud infrastructure with SOC 2 compliance
• Monitoring: 24/7 automated security monitoring with real-time threat detection and alerting
• Backups: Regular encrypted backups with geographic redundancy for disaster recovery
• Authentication: Secure password hashing using bcrypt with salt rounds
• Auditing: Regular third-party security audits and penetration testing

While we strive to protect your data, no method of electronic transmission or storage is 100% secure. We encourage users to use strong, unique passwords and report any suspicious activity immediately.`
    },
    {
      title: 'Data Sharing & Third Parties',
      content: `We may share your information in the following circumstances:

• Service Providers: With trusted third-party services that help us operate our platform (hosting, analytics, payment processing)
• Legal Requirements: When required by law, regulation, legal process, or governmental request
• Protection: To protect the rights, property, and safety of ${appName}, our users, or the public
• Business Transfers: In connection with a merger, acquisition, or sale of company assets
• With Consent: When you explicitly consent to the sharing of your information

All third-party service providers are contractually obligated to protect your data and use it only for the purposes we specify. We conduct regular reviews of our partners' security practices.

We do NOT share your data with:
• Advertising networks
• Data brokers
• Social media platforms (unless you choose to share)
• Any party for purposes unrelated to our services`
    },
    {
      title: 'Cookies & Tracking',
      content: `${appName} uses local storage and similar technologies to enhance your experience:

• Session Data: To maintain your login session and preferences
• Theme Preferences: Remembering your dark/light mode selection
• App State: Caching your wallet data and transaction history for faster loading
• Analytics: Understanding how users interact with our platform to improve features

We use localStorage (browser storage) rather than traditional tracking cookies. This data remains on your device and is not transmitted to advertising networks.

You can clear this data at any time through your browser settings. Note that clearing local storage will require you to log in again and may reset your preferences.`
    },
    {
      title: 'Data Retention',
      content: `We retain your personal information for as long as your account is active or as needed to provide services:

• Account Data: Retained for the lifetime of your account plus 5 years after account closure for regulatory compliance
• Transaction Records: Retained for a minimum of 7 years as required by financial regulations
• Communication Records: Retained for 3 years from the date of communication
• Payment Proofs: Retained for 2 years from the date of deposit approval
• Usage Data: Retained for 1 year in anonymized form for analytics purposes

After the retention period, data is securely deleted or anonymized. You may request early deletion of your data, subject to legal and regulatory requirements.`
    },
    {
      title: 'Your Rights',
      content: `Depending on your jurisdiction, you may have the following rights regarding your personal data:

• Access: Request a copy of all personal data we hold about you
• Correction: Request correction of inaccurate or incomplete data
• Deletion: Request deletion of your personal data (subject to legal obligations)
• Portability: Request your data in a commonly used, machine-readable format
• Objection: Object to certain processing of your personal data
• Restriction: Request restriction of processing in certain circumstances
• Withdrawal: Withdraw consent for data processing where consent was the basis

To exercise any of these rights, please contact our Data Protection Officer through the Contact Us page. We will respond to your request within 30 days.

Note: Some requests may be subject to verification of your identity and may not be fulfilled if they conflict with legal obligations or legitimate business interests.`
    },
    {
      title: 'Children\'s Privacy',
      content: `${appName} is not intended for use by individuals under the age of 18 (or the age of majority in your jurisdiction). We do not knowingly collect personal information from children.

If we become aware that a child under 18 has provided us with personal information, we will take immediate steps to delete such information from our records.

If you believe that a child has provided personal information to us, please contact us immediately through our support channels, and we will investigate and take appropriate action.

Parents and guardians are encouraged to monitor their children's online activities and to help enforce this policy by instructing their children never to provide personal information on our platform.`
    },
    {
      title: 'International Data Transfers',
      content: `${appName} operates globally, and your data may be transferred to and processed in countries other than your own. These countries may have different data protection laws than your jurisdiction.

When we transfer data internationally, we implement appropriate safeguards including:

• Standard contractual clauses approved by relevant regulatory bodies
• Data processing agreements with all service providers
• Encryption of data in transit across borders
• Regular assessment of recipient country data protection adequacy

By using our platform, you consent to the transfer of your information to countries outside your jurisdiction, subject to the protections described in this policy.`
    },
    {
      title: 'Policy Updates',
      content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or for other operational reasons.

When we make material changes to this policy:
• We will notify you via in-app notification
• A prominent notice will be displayed on the platform
• The "Last Updated" date at the top of this page will be revised

We encourage you to review this Privacy Policy periodically to stay informed about how we protect your data. Your continued use of the platform after any changes constitutes acceptance of the updated policy.

If you disagree with any changes, you may close your account and request deletion of your data.`
    },
  ];

  const [openSections, setOpenSections] = useState<Record<number, boolean>>({ 0: true });
  const toggleSection = (index: number) => setOpenSections(prev => ({ ...prev, [index]: !prev[index] }));

  return (
    <div className="pb-28 pt-2 px-4">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'home' })}
        className={`flex items-center gap-2 mb-4 text-xs font-medium ${dark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'} transition-colors`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${dark ? 'bg-gradient-to-br from-blue-900/30 via-indigo-900/20 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-white'} border ${dark ? 'border-blue-800/30' : 'border-blue-200/60'}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-10 -mt-10 blur-2xl" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Privacy Policy</h1>
            <p className={`text-xs ${dark ? 'text-blue-400/70' : 'text-blue-600/70'}`}>Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Your privacy is critically important to us. This policy explains how {appName} collects, uses, and protects your personal information.
        </p>
      </motion.div>

      <div className="space-y-2.5">
        {sections.map((section, index) => {
          const isOpen = openSections[index] || false;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`rounded-2xl overflow-hidden border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
            >
              <button
                onClick={() => toggleSection(index)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${dark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
              >
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${dark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>
                  {index + 1}
                </span>
                <p className={`text-sm font-semibold flex-1 ${dark ? 'text-white' : 'text-slate-900'}`}>{section.title}</p>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                </motion.div>
              </button>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`px-4 pb-4 border-t ${dark ? 'border-slate-800/50' : 'border-slate-100'}`}
                >
                  <p className={`text-xs leading-[1.8] whitespace-pre-line pt-3 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {section.content}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className={`mt-6 text-center p-4 rounded-2xl ${dark ? 'bg-slate-900/50 border border-slate-800/40' : 'bg-slate-50 border border-slate-200/40'}`}>
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          © {new Date().getFullYear()} {appName}. All rights reserved. Your privacy matters.
        </p>
      </div>
    </div>
  );
}


// ===================== TERMS & CONDITIONS =====================
export function TermsConditions() {
  const { state, dispatch } = useApp();
  const dark = state.darkMode;
  const appName = state.appName;

  const sections = [
    {
      title: 'Acceptance of Terms',
      content: `By accessing, browsing, or using the ${appName} platform ("Platform"), you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must immediately cease using the Platform.

These Terms constitute a legally binding agreement between you ("User," "you," or "your") and ${appName} ("Company," "we," "us," or "our"). We reserve the right to modify these Terms at any time, and your continued use of the Platform constitutes acceptance of any modifications.

You represent and warrant that you are at least 18 years of age (or the legal age of majority in your jurisdiction), have the legal capacity to enter into these Terms, and are not prohibited from using the Platform under applicable laws.`
    },
    {
      title: 'Account Registration & Security',
      content: `To access certain features of the Platform, you must create an account by providing accurate, current, and complete information. You agree to:

• Provide truthful and accurate information during registration
• Maintain the security and confidentiality of your login credentials
• Immediately notify us of any unauthorized access to your account
• Accept responsibility for all activities that occur under your account
• Not create multiple accounts or accounts using false identities
• Not share your account credentials with any third party

We reserve the right to suspend or terminate accounts that violate these Terms, provide false information, or engage in suspicious activities. You are solely responsible for maintaining the confidentiality of your account credentials.

Account verification may be required for certain operations including withdrawals above specified thresholds. Failure to complete verification when requested may result in restricted access to Platform features.`
    },
    {
      title: 'Investment Plans & Returns',
      content: `${appName} offers structured investment plans with specified return rates and maturity periods. By participating in any investment plan, you acknowledge and agree that:

• Investment plans have defined terms, return rates, and maturity periods as displayed on the Platform
• Returns are credited upon completion of the maturity period, not before
• Past performance does not guarantee future results
• Investment amounts are deducted from your deposited balance (signup bonuses cannot be used for investments)
• You must deposit funds through approved payment methods before investing
• The Company reserves the right to modify investment plans with reasonable notice
• All investments are subject to platform availability and operational capacity

Minimum investment amounts, maximum investment limits, and plan availability are determined at the Company's sole discretion and may be adjusted based on market conditions and platform capacity.

Investment returns are generated through the Company's diversified operations including cryptocurrency mining, trading, and ecosystem activities.`
    },
    {
      title: 'Mining Operations',
      content: `The ${appName} mining system allows users to earn cryptocurrency through our cloud-based mining infrastructure. By using the mining feature, you agree that:

• Mining speeds and earnings are determined by the platform's algorithm
• Mining speed increases are tied to referral network growth
• Mining earnings accumulate in your mining wallet and must be claimed or transferred
• The Company may adjust mining parameters including base speed, growth patterns, and earning rates
• Mining operations may be temporarily suspended for maintenance or upgrades
• Mining earnings are subject to the terms of this agreement and applicable taxes

The Company does not guarantee any specific mining output or earning rate. Mining performance depends on various factors including network conditions, algorithm parameters, and platform capacity.`
    },
    {
      title: 'MLM & Referral Program',
      content: `The ${appName} Multi-Level Marketing (MLM) and referral program rewards users for growing the platform's user base. By participating, you agree that:

• Commission rates are set by the Company and may be adjusted with notice
• Commissions are earned on qualifying activities of referred users (investments, joining bonuses)
• The referral program operates on a 3-level structure (Level 1, Level 2, Level 3)
• Self-referral or creation of fake accounts to earn bonuses is strictly prohibited
• Commission earnings are credited to your referral wallet
• The Company reserves the right to reverse commissions earned through fraudulent activities
• Referral bonuses are subject to verification and may be withheld pending review

Users must not make exaggerated income claims or guarantees when promoting the Platform. All promotional materials must be truthful and comply with applicable advertising standards.`
    },
    {
      title: 'Deposits & Withdrawals',
      content: `Financial transactions on the Platform are subject to the following terms:

Deposits:
• Deposits must be made through approved payment methods displayed on the Platform
• All deposits require proof of payment (screenshot) and are subject to admin verification
• Deposit amounts are credited only after admin approval
• The Company is not responsible for funds sent to incorrect payment addresses
• Minimum deposit amounts apply as specified on the Platform
• Processing times may vary depending on the payment method and verification requirements

Withdrawals:
• Withdrawals are processed from your main balance only
• Minimum withdrawal amounts apply as specified on the Platform
• Withdrawal requests are subject to admin review and approval
• The Company reserves the right to request additional verification for withdrawals
• Processing times may vary; typically 24-72 hours for standard requests
• The Company may temporarily suspend withdrawals for security or operational reasons
• Withdrawal fees, if applicable, will be clearly displayed before confirmation`
    },
    {
      title: 'Prohibited Activities',
      content: `You agree not to engage in any of the following prohibited activities:

• Fraud: Creating fake accounts, submitting false payment proofs, or any form of financial fraud
• Money Laundering: Using the Platform for money laundering or financing of illegal activities
• Hacking: Attempting to gain unauthorized access to the Platform, other user accounts, or our systems
• Manipulation: Attempting to manipulate mining speeds, investment returns, or referral commissions through unauthorized means
• Spam: Sending unsolicited messages or spamming referral links in violation of applicable laws
• Impersonation: Impersonating ${appName} staff, other users, or any third party
• Reverse Engineering: Attempting to reverse engineer, decompile, or disassemble any part of the Platform
• Circumvention: Attempting to bypass security measures, access restrictions, or platform limitations
• Illegal Use: Using the Platform for any purpose that violates local, national, or international laws

Violation of these prohibitions may result in immediate account suspension, forfeiture of balances, and potential legal action.`
    },
    {
      title: 'Limitation of Liability',
      content: `To the maximum extent permitted by applicable law:

• ${appName} provides the Platform on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind
• We do not guarantee uninterrupted, error-free, or secure operation of the Platform
• We are not liable for any losses arising from market volatility, regulatory changes, or force majeure events
• Our total liability shall not exceed the amount of deposits you have made in the preceding 12 months
• We are not responsible for losses due to your failure to secure your account credentials
• We are not liable for any indirect, incidental, special, consequential, or punitive damages

You acknowledge that cryptocurrency investments carry inherent risks, and you accept full responsibility for your investment decisions. The Company does not provide financial, investment, or tax advice.`
    },
    {
      title: 'Account Termination',
      content: `Either party may terminate this agreement at any time:

User Termination:
• You may request account closure by contacting support
• Remaining eligible balances will be processed for withdrawal subject to verification
• Account closure is irreversible; all data may be permanently deleted after the retention period

Company Termination:
• We may suspend or terminate your account for violation of these Terms
• We may suspend accounts for extended inactivity (180+ days without login)
• In cases of fraud or illegal activity, balances may be frozen and forfeited
• We will provide reasonable notice when possible, except in cases requiring immediate action

Upon termination, your right to access the Platform ceases immediately. Provisions that by their nature should survive termination (including limitation of liability, dispute resolution, and intellectual property) shall survive.`
    },
    {
      title: 'Governing Law & Disputes',
      content: `These Terms shall be governed by and construed in accordance with applicable international commercial law. Any disputes arising from or relating to these Terms or your use of the Platform shall be resolved through the following process:

1. Informal Resolution: You agree to first attempt to resolve any dispute informally by contacting our support team. Most concerns can be resolved quickly through direct communication.

2. Mediation: If informal resolution fails, the parties agree to attempt mediation before a mutually agreed-upon mediator.

3. Arbitration: If mediation is unsuccessful, disputes shall be resolved through binding arbitration in accordance with applicable rules.

4. Jurisdiction: For any matters not subject to arbitration, the parties consent to the exclusive jurisdiction of the courts in the Company's principal place of business.

Class Action Waiver: You agree that any dispute resolution proceedings will be conducted on an individual basis and not as part of a class, consolidated, or representative action.`
    },
  ];

  const [openSections, setOpenSections] = useState<Record<number, boolean>>({ 0: true });
  const toggleSection = (index: number) => setOpenSections(prev => ({ ...prev, [index]: !prev[index] }));

  return (
    <div className="pb-28 pt-2 px-4">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'home' })}
        className={`flex items-center gap-2 mb-4 text-xs font-medium ${dark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'} transition-colors`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${dark ? 'bg-gradient-to-br from-purple-900/30 via-violet-900/20 to-slate-900' : 'bg-gradient-to-br from-purple-50 via-violet-50 to-white'} border ${dark ? 'border-purple-800/30' : 'border-purple-200/60'}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full -mr-10 -mt-10 blur-2xl" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-400 to-violet-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Terms & Conditions</h1>
            <p className={`text-xs ${dark ? 'text-purple-400/70' : 'text-purple-600/70'}`}>Effective: {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>
        <div className={`flex items-start gap-2 p-3 rounded-xl mt-2 ${dark ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-purple-50 border border-purple-200'}`}>
          <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${dark ? 'text-purple-400' : 'text-purple-500'}`} />
          <p className={`text-[11px] leading-relaxed ${dark ? 'text-purple-300/80' : 'text-purple-700'}`}>
            Please read these terms carefully before using {appName}. By using our platform, you agree to be bound by these terms.
          </p>
        </div>
      </motion.div>

      <div className="space-y-2.5">
        {sections.map((section, index) => {
          const isOpen = openSections[index] || false;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`rounded-2xl overflow-hidden border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
            >
              <button
                onClick={() => toggleSection(index)}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${dark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
              >
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${dark ? 'bg-purple-500/15 text-purple-400' : 'bg-purple-50 text-purple-600'}`}>
                  {index + 1}
                </span>
                <p className={`text-sm font-semibold flex-1 ${dark ? 'text-white' : 'text-slate-900'}`}>{section.title}</p>
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                </motion.div>
              </button>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`px-4 pb-4 border-t ${dark ? 'border-slate-800/50' : 'border-slate-100'}`}
                >
                  <p className={`text-xs leading-[1.8] whitespace-pre-line pt-3 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {section.content}
                  </p>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className={`mt-6 text-center p-4 rounded-2xl ${dark ? 'bg-slate-900/50 border border-slate-800/40' : 'bg-slate-50 border border-slate-200/40'}`}>
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          © {new Date().getFullYear()} {appName}. These terms are legally binding upon acceptance.
        </p>
      </div>
    </div>
  );
}


// ===================== HELP & SUPPORT =====================
export function HelpSupport() {
  const { state, dispatch } = useApp();
  const dark = state.darkMode;
  const appName = state.appName;

  const faqs = [
    {
      question: 'How do I get started?',
      answer: `Getting started with ${appName} is simple:\n\n1. Create your account with your email and phone number\n2. You'll receive a $${state.adminSettings.signupBonus} welcome bonus automatically\n3. Make your first deposit through any of our supported payment methods\n4. Once your deposit is approved, choose an investment plan\n5. Start mining to earn additional passive income\n6. Share your referral code to boost your mining speed and earn commissions!`
    },
    {
      question: 'How long does deposit approval take?',
      answer: `Deposit processing times depend on the payment method and verification:\n\n• Bank Transfer: 1-24 hours (business days)\n• Cryptocurrency (BTC/USDT): 30 minutes to 2 hours\n• Mobile Payment: 1-6 hours\n\nAll deposits require admin verification for security. You'll receive a notification once your deposit is approved. Make sure to upload a clear payment proof screenshot for faster processing.`
    },
    {
      question: 'Why can\'t I use my bonus for investments?',
      answer: `The signup bonus is a welcome reward designed to let you explore the platform. For security and sustainability reasons, investment plans require deposited funds only.\n\nYour bonus remains in your wallet and counts toward your total balance. To invest, simply make a deposit through any of our supported payment methods. Once approved, you can start investing immediately.`
    },
    {
      question: 'How does mining work?',
      answer: `${appName}'s mining system runs on our cloud-based infrastructure:\n\n• Mining starts at a base speed of ${state.adminSettings.miningBaseSpeed}\n• Speed automatically increases over time\n• Each referral you bring boosts your mining speed through our odd-growth pattern\n• Mining earnings accumulate in your Mining Wallet\n• You can claim earnings anytime and transfer them to your Main Balance\n• No hardware required — everything runs in the cloud!\n\nTip: The more referrals you have, the faster you mine!`
    },
    {
      question: 'When do I receive my investment profit?',
      answer: `Investment profits are automatically credited upon plan maturity:\n\n• All current plans have a 7-day maturity period\n• A countdown timer shows exactly when your profit will be credited\n• Once matured, the total return (investment + profit) is credited to your Investment Balance\n• You can then transfer it to your Main Balance for withdrawal\n• You'll receive a notification when profit is credited\n\nYou can track all active investments and their countdown timers on the Investments page.`
    },
    {
      question: 'How do withdrawals work?',
      answer: `To withdraw funds from ${appName}:\n\n1. Transfer any sub-wallet balances to your Main Balance first\n2. Go to Wallet → Withdraw\n3. Enter the amount (minimum: $${state.adminSettings.minWithdraw})\n4. Submit your withdrawal request\n5. Admin will process your request (typically 24-72 hours)\n6. You'll receive a notification once processed\n\nNote: Withdrawal requests are subject to admin review for security purposes. Ensure your payment details are accurate to avoid delays.`
    },
    {
      question: 'How does the referral program work?',
      answer: `${appName}'s 3-level MLM referral program rewards you for growing the community:\n\n• Level 1 (Direct Referrals): ${state.adminSettings.l1Commission}% commission on their investments\n• Level 2 (Their Referrals): ${state.adminSettings.l2Commission}% commission\n• Level 3 (Extended Network): ${state.adminSettings.l3Commission}% commission\n\nAdditional Benefits:\n• $${state.adminSettings.referralJoinBonus} joining bonus for each direct referral\n• Mining speed boost for each referral\n• Track your team and earnings on the Team page\n\nShare your unique referral code from your Dashboard or Team page!`
    },
    {
      question: 'Is my account secure?',
      answer: `We take security very seriously at ${appName}:\n\n• All data is encrypted using industry-standard encryption\n• Deposits and withdrawals require admin verification\n• Real-time notifications for all account activities\n• Suspicious activity monitoring and alerts\n• Regular security audits and updates\n\nTo protect your account:\n• Use a strong, unique password\n• Never share your login credentials\n• Report any suspicious activity immediately\n• Keep your registered email and phone number updated`
    },
    {
      question: 'Can I have multiple investments at once?',
      answer: `Yes! You can have multiple active investments simultaneously. There is no limit on the number of active investment plans. Each investment operates independently with its own:\n\n• Countdown timer\n• Profit calculation\n• Maturity date\n• Status tracking (Active/Completed)\n\nThis allows you to diversify across different plan amounts and maximize your returns. Just ensure you have sufficient deposited balance for each investment.`
    },
    {
      question: 'What happens if my withdrawal is rejected?',
      answer: `If a withdrawal is rejected:\n\n• The withdrawn amount is automatically refunded to your Main Balance\n• You'll receive a notification explaining the rejection\n• Common reasons include: insufficient verification, suspicious activity, or temporary platform maintenance\n\nIf you believe a rejection was made in error, please contact our support team through the Contact Us page with your transaction details.`
    },
  ];

  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });
  const toggleFaq = (index: number) => setOpenFaqs(prev => ({ ...prev, [index]: !prev[index] }));

  const guides = [
    { title: 'Making Your First Deposit', icon: Wallet, desc: 'Step-by-step guide to fund your account', color: 'emerald' },
    { title: 'Choosing Investment Plans', icon: TrendingUp, desc: 'Compare plans and maximize returns', color: 'amber' },
    { title: 'Mining Setup & Optimization', icon: Cpu, desc: 'Boost your mining speed effectively', color: 'blue' },
    { title: 'Building Your Team', icon: Users, desc: 'Grow referrals and earn commissions', color: 'purple' },
  ];

  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    emerald: { bg: dark ? 'bg-emerald-500/15' : 'bg-emerald-50', text: dark ? 'text-emerald-400' : 'text-emerald-600', border: dark ? 'border-emerald-500/20' : 'border-emerald-200' },
    amber: { bg: dark ? 'bg-amber-500/15' : 'bg-amber-50', text: dark ? 'text-amber-400' : 'text-amber-600', border: dark ? 'border-amber-500/20' : 'border-amber-200' },
    blue: { bg: dark ? 'bg-blue-500/15' : 'bg-blue-50', text: dark ? 'text-blue-400' : 'text-blue-600', border: dark ? 'border-blue-500/20' : 'border-blue-200' },
    purple: { bg: dark ? 'bg-purple-500/15' : 'bg-purple-50', text: dark ? 'text-purple-400' : 'text-purple-600', border: dark ? 'border-purple-500/20' : 'border-purple-200' },
  };

  return (
    <div className="pb-28 pt-2 px-4">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'home' })}
        className={`flex items-center gap-2 mb-4 text-xs font-medium ${dark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'} transition-colors`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${dark ? 'bg-gradient-to-br from-emerald-900/30 via-teal-900/20 to-slate-900' : 'bg-gradient-to-br from-emerald-50 via-teal-50 to-white'} border ${dark ? 'border-emerald-800/30' : 'border-emerald-200/60'}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-10 -mt-10 blur-2xl" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <HelpCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Help & Support</h1>
            <p className={`text-xs ${dark ? 'text-emerald-400/70' : 'text-emerald-600/70'}`}>We're here to help you succeed</p>
          </div>
        </div>
        <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Find answers to common questions, explore guides, or contact our support team for personalized assistance.
        </p>
      </motion.div>

      {/* Quick Guides */}
      <div className="mb-5">
        <h2 className={`text-sm font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>📚 Quick Guides</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {guides.map((guide, i) => {
            const Icon = guide.icon;
            const colors = colorMap[guide.color];
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] ${dark ? 'bg-slate-900/80 border-slate-800/60 hover:border-slate-700' : 'bg-white border-slate-200/60 hover:border-slate-300'}`}
              >
                <div className={`w-10 h-10 rounded-xl ${colors.bg} flex items-center justify-center mb-2`}>
                  <Icon className={`w-5 h-5 ${colors.text}`} />
                </div>
                <p className={`text-xs font-semibold mb-0.5 ${dark ? 'text-white' : 'text-slate-900'}`}>{guide.title}</p>
                <p className={`text-[10px] ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{guide.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* FAQs */}
      <div className="mb-5">
        <h2 className={`text-sm font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>❓ Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {faqs.map((faq, index) => {
            const isOpen = openFaqs[index] || false;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`rounded-2xl overflow-hidden border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className={`w-full flex items-center gap-3 p-4 text-left transition-colors ${dark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${dark ? 'bg-emerald-500/15' : 'bg-emerald-50'}`}>
                    <HelpCircle className={`w-3.5 h-3.5 ${dark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                  </div>
                  <p className={`text-[13px] font-semibold flex-1 ${dark ? 'text-white' : 'text-slate-900'}`}>{faq.question}</p>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className={`w-4 h-4 ${dark ? 'text-slate-500' : 'text-slate-400'}`} />
                  </motion.div>
                </button>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`px-4 pb-4 border-t ${dark ? 'border-slate-800/50' : 'border-slate-100'}`}
                  >
                    <p className={`text-xs leading-[1.8] whitespace-pre-line pt-3 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Support Contact Card */}
      <div className={`rounded-2xl p-5 border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}>
        <h3 className={`text-sm font-bold mb-2 ${dark ? 'text-white' : 'text-slate-900'}`}>Still Need Help?</h3>
        <p className={`text-xs mb-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Our support team is available to assist you. Visit the Contact Us page for direct communication channels.
        </p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => dispatch({ type: 'SET_TAB', payload: 'contact' })}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25"
        >
          <MessageCircle className="w-4 h-4" />
          Contact Support
        </motion.button>
      </div>

      <div className={`mt-6 text-center p-4 rounded-2xl ${dark ? 'bg-slate-900/50 border border-slate-800/40' : 'bg-slate-50 border border-slate-200/40'}`}>
        <Clock className={`w-4 h-4 mx-auto mb-1.5 ${dark ? 'text-slate-600' : 'text-slate-400'}`} />
        <p className={`text-[10px] ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
          Support hours: 24/7 · Average response time: 2-4 hours
        </p>
      </div>
    </div>
  );
}


// ===================== CONTACT US =====================
export function ContactUs() {
  const { state, dispatch } = useApp();
  const dark = state.darkMode;
  const appName = state.appName;
  const [formData, setFormData] = useState({ name: state.currentUser?.name || '', email: state.currentUser?.email || '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!formData.subject.trim() || !formData.message.trim()) {
      dispatch({ type: 'SET_TOAST', payload: { message: 'Please fill in all required fields.', type: 'error' } });
      return;
    }
    setSubmitted(true);
    dispatch({ type: 'SET_TOAST', payload: { message: 'Your message has been sent! We\'ll respond within 24 hours.', type: 'success' } });
  };

  const contactChannels = [
    {
      icon: Mail,
      title: 'Email Support',
      value: `support@${appName.toLowerCase().replace(/\s+/g, '')}.com`,
      desc: 'For general inquiries and account issues',
      color: 'blue',
      action: `mailto:support@${appName.toLowerCase().replace(/\s+/g, '')}.com`,
    },
    {
      icon: MessageCircle,
      title: 'Live Chat',
      value: 'Available 24/7',
      desc: 'Instant support for urgent matters',
      color: 'emerald',
      action: '#',
    },
    {
      icon: Phone,
      title: 'Phone Support',
      value: '+1 (800) 555-0199',
      desc: 'Mon-Fri, 9 AM - 6 PM EST',
      color: 'amber',
      action: 'tel:+18005550199',
    },
    {
      icon: Globe,
      title: 'Telegram Community',
      value: `@${appName.replace(/\s+/g, '')}Official`,
      desc: 'Join our community channel',
      color: 'cyan',
      action: '#',
    },
  ];

  const colorMapContact: Record<string, { bg: string; text: string; iconBg: string }> = {
    blue: { bg: dark ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200', text: dark ? 'text-blue-400' : 'text-blue-600', iconBg: dark ? 'bg-blue-500/20' : 'bg-blue-100' },
    emerald: { bg: dark ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200', text: dark ? 'text-emerald-400' : 'text-emerald-600', iconBg: dark ? 'bg-emerald-500/20' : 'bg-emerald-100' },
    amber: { bg: dark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-amber-50 border-amber-200', text: dark ? 'text-amber-400' : 'text-amber-600', iconBg: dark ? 'bg-amber-500/20' : 'bg-amber-100' },
    cyan: { bg: dark ? 'bg-cyan-500/10 border-cyan-500/20' : 'bg-cyan-50 border-cyan-200', text: dark ? 'text-cyan-400' : 'text-cyan-600', iconBg: dark ? 'bg-cyan-500/20' : 'bg-cyan-100' },
  };

  return (
    <div className="pb-28 pt-2 px-4">
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'SET_TAB', payload: 'home' })}
        className={`flex items-center gap-2 mb-4 text-xs font-medium ${dark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-amber-600'} transition-colors`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-6 mb-5 relative overflow-hidden ${dark ? 'bg-gradient-to-br from-cyan-900/30 via-blue-900/20 to-slate-900' : 'bg-gradient-to-br from-cyan-50 via-blue-50 to-white'} border ${dark ? 'border-cyan-800/30' : 'border-cyan-200/60'}`}
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full -mr-10 -mt-10 blur-2xl" />
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>Contact Us</h1>
            <p className={`text-xs ${dark ? 'text-cyan-400/70' : 'text-cyan-600/70'}`}>We'd love to hear from you</p>
          </div>
        </div>
        <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
          Have a question, suggestion, or need assistance? Reach out through any of our support channels below.
        </p>
      </motion.div>

      {/* Contact Channels */}
      <div className="mb-5">
        <h2 className={`text-sm font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>📬 Contact Channels</h2>
        <div className="space-y-2.5">
          {contactChannels.map((channel, i) => {
            const Icon = channel.icon;
            const colors = colorMapContact[channel.color];
            return (
              <motion.a
                key={i}
                href={channel.action}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all hover:scale-[1.01] ${dark ? 'bg-slate-900/80 border-slate-800/60 hover:border-slate-700' : 'bg-white border-slate-200/60 hover:border-slate-300'}`}
              >
                <div className={`w-11 h-11 rounded-xl ${colors.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-5 h-5 ${colors.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[13px] font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{channel.title}</p>
                  <p className={`text-xs font-medium ${colors.text}`}>{channel.value}</p>
                  <p className={`text-[10px] mt-0.5 ${dark ? 'text-slate-500' : 'text-slate-400'}`}>{channel.desc}</p>
                </div>
                <ExternalLink className={`w-4 h-4 shrink-0 ${dark ? 'text-slate-600' : 'text-slate-300'}`} />
              </motion.a>
            );
          })}
        </div>
      </div>

      {/* Office Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={`rounded-2xl p-4 mb-5 border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
      >
        <h3 className={`text-sm font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>🏢 Office</h3>
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${dark ? 'bg-red-500/15' : 'bg-red-50'}`}>
            <MapPin className={`w-5 h-5 ${dark ? 'text-red-400' : 'text-red-500'}`} />
          </div>
          <div>
            <p className={`text-xs font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{appName} Headquarters</p>
            <p className={`text-[11px] leading-relaxed mt-1 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              1209 Orange Street, Wilmington{'\n'}
              New Castle County, Delaware 19801{'\n'}
              United States of America
            </p>
          </div>
        </div>
      </motion.div>

      {/* Contact Form */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={`rounded-2xl p-5 border ${dark ? 'bg-slate-900/80 border-slate-800/60' : 'bg-white border-slate-200/60'}`}
      >
        <h3 className={`text-sm font-bold mb-4 ${dark ? 'text-white' : 'text-slate-900'}`}>✉️ Send Us a Message</h3>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-400" />
            </div>
            <h4 className={`text-base font-bold mb-2 ${dark ? 'text-white' : 'text-slate-900'}`}>Message Sent!</h4>
            <p className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              Thank you for reaching out. Our team will respond within 24 hours.
            </p>
            <button
              onClick={() => { setSubmitted(false); setFormData(prev => ({ ...prev, subject: '', message: '' })); }}
              className={`mt-4 text-xs font-semibold ${dark ? 'text-amber-400' : 'text-amber-600'}`}
            >
              Send Another Message
            </button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none border transition-colors ${
                  dark
                    ? 'bg-slate-800/60 border-slate-700 text-white focus:border-amber-500/50'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-400'
                }`}
              />
            </div>
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none border transition-colors ${
                  dark
                    ? 'bg-slate-800/60 border-slate-700 text-white focus:border-amber-500/50'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-400'
                }`}
              />
            </div>
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Subject *</label>
              <select
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none border transition-colors ${
                  dark
                    ? 'bg-slate-800/60 border-slate-700 text-white focus:border-amber-500/50'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-amber-400'
                }`}
              >
                <option value="">Select a topic...</option>
                <option value="account">Account Issues</option>
                <option value="deposit">Deposit / Payment</option>
                <option value="withdrawal">Withdrawal Request</option>
                <option value="investment">Investment Plans</option>
                <option value="mining">Mining Issues</option>
                <option value="referral">Referral / MLM</option>
                <option value="technical">Technical Support</option>
                <option value="complaint">Complaint</option>
                <option value="suggestion">Suggestion / Feedback</option>
                <option value="partnership">Partnership Inquiry</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className={`text-[11px] font-semibold block mb-1.5 ${dark ? 'text-slate-400' : 'text-slate-600'}`}>Message *</label>
              <textarea
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Describe your issue or question in detail..."
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs outline-none border transition-colors resize-none ${
                  dark
                    ? 'bg-slate-800/60 border-slate-700 text-white placeholder-slate-600 focus:border-amber-500/50'
                    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-amber-400'
                }`}
              />
            </div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 mt-1"
            >
              <Mail className="w-4 h-4" />
              Send Message
            </motion.button>
            <p className={`text-[10px] text-center ${dark ? 'text-slate-600' : 'text-slate-400'}`}>
              We typically respond within 2-4 hours during business hours.
            </p>
          </div>
        )}
      </motion.div>

      {/* Response Times */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={`mt-4 rounded-2xl p-4 border ${dark ? 'bg-slate-900/50 border-slate-800/40' : 'bg-slate-50 border border-slate-200/40'}`}
      >
        <h4 className={`text-xs font-bold mb-3 ${dark ? 'text-white' : 'text-slate-900'}`}>⏰ Expected Response Times</h4>
        <div className="space-y-2">
          {[
            { label: 'General Inquiries', time: '2-4 hours' },
            { label: 'Account Issues', time: '1-2 hours' },
            { label: 'Deposit/Withdrawal', time: '30 min - 1 hour' },
            { label: 'Technical Support', time: '1-3 hours' },
            { label: 'Partnership', time: '24-48 hours' },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between">
              <span className={`text-[11px] ${dark ? 'text-slate-400' : 'text-slate-600'}`}>{item.label}</span>
              <span className={`text-[11px] font-semibold ${dark ? 'text-amber-400' : 'text-amber-600'}`}>{item.time}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
