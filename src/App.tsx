import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  PlusCircle,
  Compass,
  Home,
  Bell,
  MessageSquare,
  User,
  Shield,
  CheckCircle2,
  X,
  MapPin,
  Calendar,
  Clock,
  Tag,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Bookmark,
  Eye,
  Filter,
  LayoutGrid,
  List,
  Camera,
  Upload,
  Check,
  AlertTriangle,
  QrCode,
  Send,
  HelpCircle,
  LogOut,
  Menu,
  SlidersHorizontal,
  Trash2,
  Edit3,
  RotateCcw,
  ExternalLink,
  Flag,
  Users,
  BarChart3,
  FileText,
  Lock,
  Mail,
  Building2,
  GraduationCap,
  ChevronRight,
  ZoomIn,
  Command,
  ShieldCheck,
} from 'lucide-react';
import {
  CampusItem,
  ItemType,
  ItemCategory,
  CampusLocation,
  PotentialMatch,
  OwnershipClaim,
  Conversation,
  AppNotification,
  UserSession,
} from './types';
import {
  CATEGORIES,
  LOCATIONS,
  SAMPLE_UPLOAD_PHOTOS,
  SEED_ITEMS,
  SEED_MATCHES,
  SEED_CLAIMS,
  SEED_CONVERSATIONS,
  SEED_NOTIFICATIONS,
} from './mockData';

// Custom Geometric Brand Emblem for KithFind
const KithFindLogo: React.FC<{ size?: number; light?: boolean }> = ({ size = 34, light = false }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect width="48" height="48" rx="12" fill={light ? '#FFFFFF' : '#123D32'} />
    <circle
      cx="24"
      cy="22"
      r="10"
      stroke={light ? '#123D32' : '#FFFFFF'}
      strokeWidth="3.2"
    />
    <circle cx="24" cy="22" r="3.5" fill="#477DBB" />
    <path
      d="M17 33L24 39.5L31 33"
      stroke={light ? '#123D32' : '#FFFFFF'}
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Animated Counter Hook
const AnimatedNumber: React.FC<{ value: number }> = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 650;
    const stepTime = 20;
    const steps = Math.max(1, Math.floor(duration / stepTime));
    const increment = value / steps;
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display}</span>;
};

type NavTab =
  | 'overview'
  | 'lost'
  | 'found'
  | 'discover'
  | 'report'
  | 'activity'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'help'
  | 'admin';

const STORAGE_SESSION_KEY = 'kithfind_session_v1';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleLogin = (newSession: UserSession) => {
    setSession(newSession);
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(newSession));
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem(STORAGE_SESSION_KEY);
  };

  if (!session) {
    return <AuthGateScreen onAuthenticated={handleLogin} />;
  }

  return <KithFindWorkspace session={session} onLogout={handleLogout} onUpdateSession={handleLogin} />;
}

/* ============================================================================
   1. LOGIN & REGISTRATION GATE
============================================================================ */
function AuthGateScreen({ onAuthenticated }: { onAuthenticated: (s: UserSession) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Computer Science & Eng.');
  const [role, setRole] = useState<'Student' | 'Faculty' | 'Staff'>('Student');
  const [error, setError] = useState('');

  const launchTestAccount = () => {
    onAuthenticated({
      id: 'user-test-01',
      name: 'Demo Tester (QA)',
      email: 'demo.tester@university.edu',
      role: 'Student',
      department: 'Computer Science & Eng.',
      campusId: 'KITH-TEST-01',
      isTestAccount: true,
      avatar: 'DT',
      joinedDate: '2026-08-15',
    });
  };

  const launchFreshRealUser = (customName?: string, customEmail?: string, customRole?: 'Student' | 'Faculty' | 'Staff', customDept?: string) => {
    const cleanEmail = (customEmail || identifier || 'student@university.edu').trim();
    const isTestId =
      cleanEmail.toUpperCase() === 'KITH-TEST-01' ||
      cleanEmail.toLowerCase() === 'demo.tester@university.edu';

    if (isTestId) {
      launchTestAccount();
      return;
    }

    const derivedName =
      customName?.trim() ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\w/g, (l) => l.toUpperCase()) ||
      'Campus Member';

    const initials = derivedName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    onAuthenticated({
      id: `user-real-${Date.now()}`,
      name: derivedName,
      email: cleanEmail.includes('@') ? cleanEmail : `${cleanEmail.toLowerCase()}@university.edu`,
      role: customRole || role,
      department: customDept || department,
      campusId: cleanEmail.includes('@') ? `KF-${Math.floor(10000 + Math.random() * 90000)}` : cleanEmail.toUpperCase(),
      isTestAccount: false,
      avatar: initials || 'CM',
      joinedDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your University Email or Campus ID.');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    launchFreshRealUser(fullName, identifier, role, department);
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] flex flex-col lg:flex-row">
      {/* Left Brand Showcase */}
      <div className="lg:w-[46%] bg-[#123D32] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -bottom-24 w-96 h-96 rounded-full bg-[#1C5948]/50 blur-2xl pointer-events-none" />
        <div className="absolute top-20 right-12 w-48 h-48 rounded-full bg-[#315D9B]/25 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <KithFindLogo size={40} light />
          <div>
            <span className="text-xl font-bold tracking-tight block leading-none">KithFind</span>
            <span className="text-xs text-emerald-200/80 font-medium">Campus Recovery Network</span>
          </div>
        </div>

        <div className="relative z-10 my-12 lg:my-0 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-emerald-100 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#477DBB]" />
            <span>AI-Assisted Visual Matching & QR Handover</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4">
            Reuniting campus belongings with their people.
          </h1>
          <p className="text-emerald-100/80 text-sm sm:text-base leading-relaxed mb-8">
            Report misplaced gear in seconds, verify ownership privately without exposing personal contact details, and complete safe on-campus handoffs.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/15">
            <div>
              <div className="text-xl font-bold text-white">3-Step</div>
              <div className="text-xs text-emerald-200/75 mt-0.5">Guided Reporting</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">QR Pass</div>
              <div className="text-xs text-emerald-200/75 mt-0.5">Verified Pickup</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Private</div>
              <div className="text-xs text-emerald-200/75 mt-0.5">In-App Messaging</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-emerald-200/70">
          University Student, Faculty & Staff Portal • PWA Ready
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-sm p-7 sm:p-9"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {mode === 'login' ? 'Sign in to KithFind' : 'Create Campus Account'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {mode === 'login'
                  ? 'Access your live campus recovery workspace'
                  : 'Start fresh with a clean personal portal'}
              </p>
            </div>
          </div>

          {/* Quick Environment Launchers */}
          <div className="mb-6 p-3.5 rounded-xl bg-[#EDF3FA] border border-[#315D9B]/20">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-[#315D9B] uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Quick Workspace Access
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={launchTestAccount}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#315D9B] hover:bg-[#264b80] text-white text-xs font-semibold transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Test ID: KITH-TEST-01
              </button>
              <button
                type="button"
                onClick={() => launchFreshRealUser('Campus Student', 'student.new@university.edu')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-[#123D32] border border-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                Fresh Account (0 Items)
              </button>
            </div>
            <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
              Use <strong className="font-semibold text-[#315D9B]">KITH-TEST-01</strong> to explore all 32 pre-loaded items, AI matches & claims, or sign in normally for a clean slate.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#123D32] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#123D32] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32] focus:ring-2 focus:ring-[#123D32]/10"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                University Email or Campus ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@university.edu or KITH-TEST-01"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32] focus:ring-2 focus:ring-[#123D32]/10"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">University Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'Student' | 'Faculty' | 'Staff')}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#123D32]"
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Staff">Staff</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32] focus:ring-2 focus:ring-[#123D32]/10"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#123D32] hover:bg-[#1C5948] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <span>{mode === 'login' ? 'Enter KithFind Portal' : 'Create Clean Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. MAIN WORKSPACE SHELL
============================================================================ */
function KithFindWorkspace({
  session,
  onLogout,
  onUpdateSession,
}: {
  session: UserSession;
  onLogout: () => void;
  onUpdateSession: (s: UserSession) => void;
}) {
  const storagePrefix = session.isTestAccount ? 'kithfind_test_sandbox_v1' : `kithfind_real_${session.email}_v1`;

  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [selectedItem, setSelectedItem] = useState<CampusItem | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);
  const [qrPassClaim, setQrPassClaim] = useState<OwnershipClaim | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportDefaultType, setReportDefaultType] = useState<ItemType>('lost');
  const [toast, setToast] = useState<string | null>(null);

  // Scoped state per account mode
  const [items, setItems] = useState<CampusItem[]>(() => {
    try {
      const raw = localStorage.getItem(`${storagePrefix}_items`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return session.isTestAccount ? SEED_ITEMS : [];
  });

  const [matches] = useState<PotentialMatch[]>(() => (session.isTestAccount ? SEED_MATCHES : []));

  const [claims, setClaims] = useState<OwnershipClaim[]>(() => {
    try {
      const raw = localStorage.getItem(`${storagePrefix}_claims`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return session.isTestAccount ? SEED_CLAIMS : [];
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const raw = localStorage.getItem(`${storagePrefix}_convos`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return session.isTestAccount ? SEED_CONVERSATIONS : [];
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      const raw = localStorage.getItem(`${storagePrefix}_notifs`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return session.isTestAccount ? SEED_NOTIFICATIONS : [];
  });

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_items`, JSON.stringify(items));
  }, [items, storagePrefix]);

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_claims`, JSON.stringify(claims));
  }, [claims, storagePrefix]);

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_convos`, JSON.stringify(conversations));
  }, [conversations, storagePrefix]);

  useEffect(() => {
    localStorage.setItem(`${storagePrefix}_notifs`, JSON.stringify(notifications));
  }, [notifications, storagePrefix]);

  // Keyboard shortcut Cmd+K / Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
        setLightboxImage(null);
        setQrPassClaim(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const unreadMsgCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  const openReportWizard = (type: ItemType) => {
    setReportDefaultType(type);
    setSelectedItem(null);
    setActiveTab('report');
  };

  const handleAddItem = (newItem: CampusItem) => {
    setItems((prev) => [newItem, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        category: 'Listing Update',
        title: `${newItem.type === 'lost' ? 'Lost' : 'Found'} Report Published (${newItem.refCode})`,
        description: `"${newItem.title}" is now live across campus discovery.`,
        timestamp: 'Just now',
        read: false,
        targetTab: newItem.type === 'lost' ? 'lost' : 'found',
        targetItemId: newItem.id,
        itemImage: newItem.imageUrl,
      },
      ...prev,
    ]);
    showToast(`Report ${newItem.refCode} published!`);
  };

  const handleToggleSave = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, isSaved: !it.isSaved } : it))
    );
    showToast('Updated saved bookmarks');
  };

  const handleSubmitClaim = (claim: OwnershipClaim) => {
    setClaims((prev) => [claim, ...prev]);
    setItems((prev) =>
      prev.map((it) => (it.id === claim.itemId ? { ...it, status: 'Under Verification' } : it))
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        category: 'New Claim',
        title: `Ownership Claim Submitted`,
        description: `Your verification details for "${claim.itemTitle}" are pending review.`,
        timestamp: 'Just now',
        read: false,
        targetTab: 'activity',
        itemImage: claim.itemImage,
      },
      ...prev,
    ]);
    showToast('Ownership claim submitted for verification');
  };

  const handleUpdateClaimStatus = (claimId: string, status: OwnershipClaim['status']) => {
    setClaims((prev) =>
      prev.map((c) =>
        c.id === claimId
          ? {
              ...c,
              status,
              handoverCode: status === 'Approved' ? c.handoverCode || `KF-QR-${Math.floor(1000 + Math.random() * 9000)}` : c.handoverCode,
            }
          : c
      )
    );
    showToast(`Claim marked as ${status}`);
  };

  const navItems: { id: NavTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'lost', label: 'Lost Items', icon: Search },
    { id: 'found', label: 'Found Items', icon: CheckCircle2 },
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'report', label: 'Report an Item', icon: PlusCircle },
    { id: 'activity', label: 'My Activity', icon: FileText },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgCount },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-slate-900 flex flex-col lg:flex-row">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="p-5 flex items-center justify-between border-b border-slate-100">
          <button
            onClick={() => {
              setSelectedItem(null);
              setActiveTab('overview');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <KithFindLogo size={34} />
            <div>
              <span className="font-bold text-lg text-[#123D32] tracking-tight block leading-none">KithFind</span>
              <span className="text-[11px] text-slate-400 font-medium">University Portal</span>
            </div>
          </button>
          <button
            onClick={() => setCommandOpen(true)}
            title="Quick Search (Cmd+K)"
            className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Command className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Account Environment Pill */}
        <div className="px-4 pt-3">
          <div
            className={`px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
              session.isTestAccount
                ? 'bg-[#EDF3FA] text-[#315D9B] border border-[#315D9B]/20'
                : 'bg-[#EAF3EF] text-[#123D32] border border-[#123D32]/15'
            }`}
          >
            <span className="font-semibold truncate">
              {session.isTestAccount ? 'QA Sandbox (32 Items)' : 'Live Clean Workspace'}
            </span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/80">
              {session.isTestAccount ? 'TEST' : 'LIVE'}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !selectedItem;
            const isReport = item.id === 'report';
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedItem(null);
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition relative cursor-pointer ${
                  isReport
                    ? 'bg-[#123D32] text-white hover:bg-[#1C5948] shadow-xs my-2'
                    : isActive
                    ? 'text-[#123D32] font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {isActive && !isReport && (
                  <motion.div
                    layoutId="sidebarActivePill"
                    className="absolute inset-0 bg-[#EAF3EF] rounded-xl -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isReport ? 'text-white' : isActive ? 'text-[#123D32]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                      isActive ? 'bg-[#123D32] text-white' : 'bg-[#315D9B] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Admin Console & Sign Out */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <button
            onClick={() => {
              setSelectedItem(null);
              setActiveTab('admin');
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-[#315D9B] text-white'
                : 'bg-slate-50 text-slate-700 hover:bg-[#EDF3FA] hover:text-[#315D9B]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Shield className="w-4 h-4" />
              <span>Admin Console</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-70" />
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Account / Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => {
            setSelectedItem(null);
            setActiveTab('overview');
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <KithFindLogo size={30} />
          <span className="font-bold text-base text-[#123D32]">KithFind</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCommandOpen(true)}
            className="p-2 rounded-xl bg-slate-100 text-slate-600"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSelectedItem(null);
              setActiveTab('notifications');
            }}
            className="p-2 rounded-xl bg-slate-100 text-slate-600 relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#315D9B]" />
            )}
          </button>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-[#EAF3EF] text-[#123D32]"
            aria-label="Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="absolute right-0 top-0 bottom-0 w-72 bg-white p-5 flex flex-col justify-between shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <span className="font-bold text-[#123D32]">Navigation</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-4 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setSelectedItem(null);
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#EAF3EF] hover:text-[#123D32]"
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </span>
                        {item.badge ? (
                          <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#315D9B] text-white">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      setActiveTab('admin');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#315D9B] bg-[#EDF3FA] mt-2"
                  >
                    <Shield className="w-4 h-4" />
                    Admin Console
                  </button>
                </div>
              </div>

              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                <LogOut className="w-3.5 h-3.5" />
                Switch Account / Sign Out
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
          <AnimatePresence mode="wait">
            {selectedItem ? (
              <motion.div
                key={`detail-${selectedItem.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <ItemDetailView
                  item={selectedItem}
                  allItems={items}
                  session={session}
                  onBack={() => setSelectedItem(null)}
                  onSelectItem={setSelectedItem}
                  onToggleSave={handleToggleSave}
                  onZoomImage={(url, title) => setLightboxImage({ url, title })}
                  onSubmitClaim={handleSubmitClaim}
                  onMessageReporter={() => {
                    setSelectedItem(null);
                    setActiveTab('messages');
                    showToast(`Opened private chat with ${selectedItem.reporterName}`);
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'overview' && (
                  <OverviewView
                    session={session}
                    items={items}
                    matches={matches}
                    unreadNotifCount={unreadNotifCount}
                    onOpenReport={openReportWizard}
                    onSelectItem={setSelectedItem}
                    onNavigate={setActiveTab}
                    onZoomImage={(url, title) => setLightboxImage({ url, title })}
                  />
                )}

                {(activeTab === 'lost' || activeTab === 'found') && (
                  <CatalogView
                    type={activeTab}
                    items={items.filter((i) => i.type === activeTab)}
                    onSelectItem={setSelectedItem}
                    onToggleSave={handleToggleSave}
                    onOpenReport={() => openReportWizard(activeTab)}
                    onZoomImage={(url, title) => setLightboxImage({ url, title })}
                  />
                )}

                {activeTab === 'discover' && (
                  <DiscoverView
                    items={items}
                    matches={matches}
                    onSelectItem={setSelectedItem}
                    onZoomImage={(url, title) => setLightboxImage({ url, title })}
                    onOpenReport={openReportWizard}
                  />
                )}

                {activeTab === 'report' && (
                  <ReportWizardView
                    defaultType={reportDefaultType}
                    session={session}
                    existingItems={items}
                    onSubmitItem={handleAddItem}
                    onCancel={() => setActiveTab('overview')}
                    onViewItem={(it) => {
                      setSelectedItem(it);
                    }}
                  />
                )}

                {activeTab === 'activity' && (
                  <MyActivityView
                    items={items}
                    claims={claims}
                    onSelectItem={setSelectedItem}
                    onDeleteItem={(id) => {
                      setItems((prev) => prev.filter((i) => i.id !== id));
                      showToast('Report removed');
                    }}
                    onMarkRecovered={(id) => {
                      setItems((prev) =>
                        prev.map((i) => (i.id === id ? { ...i, status: 'Recovered' } : i))
                      );
                      showToast('Item marked as Recovered!');
                    }}
                    onUpdateClaimStatus={handleUpdateClaimStatus}
                    onOpenQrPass={setQrPassClaim}
                    onOpenReport={openReportWizard}
                  />
                )}

                {activeTab === 'messages' && (
                  <MessagesView
                    conversations={conversations}
                    onSendMessage={(convId, text, safeSpot) => {
                      setConversations((prev) =>
                        prev.map((c) =>
                          c.id === convId
                            ? {
                                ...c,
                                unreadCount: 0,
                                lastTimestamp: 'Just now',
                                messages: [
                                  ...c.messages,
                                  {
                                    id: `msg-${Date.now()}`,
                                    sender: 'me',
                                    text,
                                    timestamp: new Date().toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    }),
                                    safeSpot,
                                  },
                                ],
                              }
                            : c
                        )
                      );
                    }}
                    onNavigate={setActiveTab}
                  />
                )}

                {activeTab === 'notifications' && (
                  <NotificationsView
                    notifications={notifications}
                    onMarkAllRead={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                      showToast('All notifications marked read');
                    }}
                    onClickNotification={(notif) => {
                      setNotifications((prev) =>
                        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
                      );
                      if (notif.targetItemId) {
                        const found = items.find((i) => i.id === notif.targetItemId);
                        if (found) {
                          setSelectedItem(found);
                          return;
                        }
                      }
                      setActiveTab(notif.targetTab as NavTab);
                    }}
                  />
                )}

                {activeTab === 'profile' && (
                  <ProfileView
                    session={session}
                    items={items}
                    claims={claims}
                    onUpdateSession={onUpdateSession}
                    onLogout={onLogout}
                    showToast={showToast}
                  />
                )}

                {activeTab === 'help' && <HelpSupportView onOpenReport={openReportWizard} />}

                {activeTab === 'admin' && (
                  <AdminConsoleView
                    items={items}
                    claims={claims}
                    onToggleFlag={(id) => {
                      setItems((prev) =>
                        prev.map((i) =>
                          i.id === id
                            ? { ...i, status: i.status === 'Flagged' ? 'Active' : 'Flagged' }
                            : i
                        )
                      );
                      showToast('Listing moderation status updated');
                    }}
                    onDeleteItem={(id) => {
                      setItems((prev) => prev.filter((i) => i.id !== id));
                      showToast('Listing removed by moderator');
                    }}
                    onUpdateClaimStatus={handleUpdateClaimStatus}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION (5 DESTINATIONS) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'overview' as NavTab, label: 'Home', icon: Home },
          { id: 'discover' as NavTab, label: 'Discover', icon: Compass },
          { id: 'report' as NavTab, label: 'Report', icon: PlusCircle, primary: true },
          { id: 'activity' as NavTab, label: 'Activity', icon: FileText },
          { id: 'profile' as NavTab, label: 'Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id && !selectedItem;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedItem(null);
                setActiveTab(tab.id);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl text-[11px] font-semibold transition ${
                tab.primary
                  ? 'bg-[#123D32] text-white px-4 shadow-xs'
                  : active
                  ? 'text-[#123D32]'
                  : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* COMMAND PALETTE (CMD+K) */}
      <AnimatePresence>
        {commandOpen && (
          <CommandPaletteModal
            items={items}
            onClose={() => setCommandOpen(false)}
            onSelectItem={(it) => {
              setSelectedItem(it);
              setCommandOpen(false);
            }}
            onNavigate={(tab) => {
              setSelectedItem(null);
              setActiveTab(tab);
              setCommandOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* IMAGE LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLightboxImage(null)}
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              className="max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                <img src={lightboxImage.url} alt={lightboxImage.title} className="w-full h-full object-cover" />
                <button
                  onClick={() => setLightboxImage(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <p className="font-semibold text-sm text-slate-900">{lightboxImage.title}</p>
                <span className="text-xs text-slate-500">KithFind Verified Photo Preview</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR HANDOVER PASS MODAL */}
      <AnimatePresence>
        {qrPassClaim && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setQrPassClaim(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="max-w-sm w-full bg-white rounded-2xl border border-slate-200 p-6 shadow-xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF3EF] text-[#123D32] text-xs font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED HANDOVER PASS
              </div>
              <h3 className="text-lg font-bold text-slate-900">{qrPassClaim.itemTitle}</h3>
              <p className="text-xs text-slate-500 mt-1">Present at Campus Security Desk or to Finder</p>

              <div className="my-5 p-5 rounded-2xl bg-[#F7F9F8] border border-slate-200 flex flex-col items-center">
                <QrCode className="w-32 h-32 text-[#123D32]" strokeWidth={1.6} />
                <span className="mt-3 font-mono text-sm font-bold tracking-widest text-[#315D9B]">
                  {qrPassClaim.handoverCode || 'KF-QR-9021'}
                </span>
              </div>

              <div className="text-left text-xs bg-[#EDF3FA] rounded-xl p-3 text-slate-700 space-y-1 mb-5">
                <div>
                  <strong>Claimant:</strong> {qrPassClaim.claimantName}
                </div>
                <div>
                  <strong>Status:</strong> {qrPassClaim.status}
                </div>
              </div>

              <button
                onClick={() => setQrPassClaim(null)}
                className="w-full py-2.5 rounded-xl bg-[#123D32] text-white text-sm font-semibold cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 bg-[#123D32] text-white px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   3. OVERVIEW DASHBOARD
============================================================================ */
function OverviewView({
  session,
  items,
  matches,
  unreadNotifCount,
  onOpenReport,
  onSelectItem,
  onNavigate,
  onZoomImage,
}: {
  session: UserSession;
  items: CampusItem[];
  matches: PotentialMatch[];
  unreadNotifCount: number;
  onOpenReport: (type: ItemType) => void;
  onSelectItem: (item: CampusItem) => void;
  onNavigate: (tab: NavTab) => void;
  onZoomImage: (url: string, title: string) => void;
}) {
  const [query, setQuery] = useState('');

  const instantMatches = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return items
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, items]);

  const recoveredCount = items.filter((i) => i.status === 'Recovered').length;
  const activeCount = items.filter((i) => i.status !== 'Recovered').length;

  return (
    <div className="space-y-8">
      {/* A. Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#315D9B]">
            {session.department} • {session.role}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-0.5">
            Welcome back, {session.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {items.length === 0
              ? 'Your campus recovery feed is clean and ready. Report a lost or found item below.'
              : 'Search live campus listings, review AI-matched pairs, or log a new item.'}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => onNavigate('notifications')}
            className="relative p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 transition cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#315D9B] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadNotifCount}
              </span>
            )}
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="flex items-center gap-2.5 pl-2 pr-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#123D32] text-white text-xs font-bold flex items-center justify-center">
              {session.avatar}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">{session.name}</div>
              <div className="text-[11px] text-slate-400">{session.campusId}</div>
            </div>
          </button>
        </div>
      </div>

      {/* B. Prominent Search Field */}
      <div className="relative">
        <div className="flex items-center bg-white rounded-2xl border border-slate-200 focus-within:border-[#123D32] focus-within:ring-4 focus-within:ring-[#123D32]/10 shadow-xs transition px-4 py-3.5">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for something you've lost..."
            className="w-full text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onNavigate('discover')}
            className="ml-2 px-3 py-1.5 rounded-xl bg-[#F7F9F8] hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>

        {/* Instant Search Dropdown with Item Photographs */}
        <AnimatePresence>
          {query.trim() && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl z-20 overflow-hidden"
            >
              {instantMatches.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  No listings matching "{query}".{' '}
                  <button
                    onClick={() => onOpenReport('lost')}
                    className="text-[#123D32] font-semibold underline cursor-pointer"
                  >
                    Report it as lost
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {instantMatches.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className="w-full p-3.5 hover:bg-[#F7F9F8] flex items-center gap-3.5 text-left transition cursor-pointer"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">{item.title}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{item.location}</span>
                          <span>•</span>
                          <span>{item.date}</span>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                          item.type === 'lost'
                            ? 'bg-[#EAF3EF] text-[#123D32]'
                            : 'bg-[#EDF3FA] text-[#315D9B]'
                        }`}
                      >
                        {item.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* C. Two Primary Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onOpenReport('lost')}
          className="group p-6 rounded-2xl bg-[#123D32] hover:bg-[#1C5948] text-white text-left transition shadow-xs flex items-center justify-between cursor-pointer"
        >
          <div>
            <span className="inline-block px-2.5 py-1 rounded-lg bg-white/10 text-emerald-100 text-[11px] font-semibold mb-3">
              Report Misplaced Item
            </span>
            <h2 className="text-xl font-bold">I Lost Something</h2>
            <p className="text-sm text-emerald-100/80 mt-1">
              Report an item you've misplaced and activate AI smart matching.
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 group-hover:bg-white/20 flex items-center justify-center shrink-0 transition">
            <ArrowRight className="w-5 h-5" />
          </div>
        </motion.button>

        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onOpenReport('found')}
          className="group p-6 rounded-2xl bg-[#315D9B] hover:bg-[#284e84] text-white text-left transition shadow-xs flex items-center justify-between cursor-pointer"
        >
          <div>
            <span className="inline-block px-2.5 py-1 rounded-lg bg-white/15 text-blue-100 text-[11px] font-semibold mb-3">
              Log Recovered Belonging
            </span>
            <h2 className="text-xl font-bold">I Found Something</h2>
            <p className="text-sm text-blue-100/85 mt-1">
              Help someone recover their belongings safely on campus.
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 group-hover:bg-white/25 flex items-center justify-center shrink-0 transition">
            <ArrowRight className="w-5 h-5" />
          </div>
        </motion.button>
      </div>

      {/* F. Community Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Items Reported', value: items.length, accent: 'text-[#123D32]' },
          { label: 'Successfully Recovered', value: recoveredCount, accent: 'text-[#315D9B]' },
          { label: 'Active Listings', value: activeCount, accent: 'text-[#123D32]' },
          { label: 'AI Potential Matches', value: matches.length, accent: 'text-[#315D9B]' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col justify-between"
          >
            <span className="text-xs font-medium text-slate-500">{stat.label}</span>
            <span className={`text-2xl sm:text-3xl font-bold mt-2 ${stat.accent}`}>
              <AnimatedNumber value={stat.value} />
            </span>
          </div>
        ))}
      </div>

      {/* E. Potential Matches (Shown when matches exist) */}
      {matches.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#315D9B]" />
              <h2 className="text-lg font-bold text-slate-900">AI-Assisted Potential Matches</h2>
            </div>
            <button
              onClick={() => onNavigate('discover')}
              className="text-xs font-semibold text-[#315D9B] hover:underline cursor-pointer"
            >
              Explore All Matches
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {matches.slice(0, 2).map((m) => {
              const lost = items.find((i) => i.id === m.lostItemId);
              const found = items.find((i) => i.id === m.foundItemId);
              if (!lost || !found) return null;
              return (
                <div
                  key={m.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDF3FA] text-[#315D9B] text-xs font-bold">
                      <Sparkles className="w-3 h-3" /> {m.confidence}% Similarity Match
                    </span>
                    <span className="text-xs text-slate-400">{lost.location}</span>
                  </div>

                  {/* Side-by-Side Photographs */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => onSelectItem(lost)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F7F9F8] hover:bg-[#EAF3EF]/60 border border-slate-200/70 text-left transition cursor-pointer"
                    >
                      <img
                        src={lost.imageUrl}
                        alt={lost.title}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#123D32]">Lost</span>
                        <div className="text-xs font-semibold text-slate-900 truncate">{lost.title}</div>
                      </div>
                    </button>

                    <button
                      onClick={() => onSelectItem(found)}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F7F9F8] hover:bg-[#EDF3FA]/60 border border-slate-200/70 text-left transition cursor-pointer"
                    >
                      <img
                        src={found.imageUrl}
                        alt={found.title}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#315D9B]">Found</span>
                        <div className="text-xs font-semibold text-slate-900 truncate">{found.title}</div>
                      </div>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{m.reason}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* D. Recently Reported Items */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recently Reported Items</h2>
          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onNavigate('lost')}
                className="text-xs font-semibold text-[#123D32] hover:underline cursor-pointer"
              >
                All Lost
              </button>
              <button
                onClick={() => onNavigate('found')}
                className="text-xs font-semibold text-[#315D9B] hover:underline cursor-pointer"
              >
                All Found
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#EAF3EF] text-[#123D32] flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">No items reported yet</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
              This live campus workspace starts completely clean. Publish your first lost or found report to see it appear here with AI tagging.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => onOpenReport('lost')}
                className="px-4 py-2.5 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
              >
                Report Lost Item
              </button>
              <button
                onClick={() => onOpenReport('found')}
                className="px-4 py-2.5 rounded-xl bg-[#315D9B] text-white text-xs font-semibold cursor-pointer"
              >
                Report Found Item
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {items.slice(0, 6).map((item) => (
              <ItemCardHorizontal
                key={item.id}
                item={item}
                onSelect={() => onSelectItem(item)}
                onZoom={() => onZoomImage(item.imageUrl, item.title)}
              />
            ))}
          </div>
        )}
      </section>

      {/* G. How KithFind Works (3 Steps) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
        <h2 className="text-base font-bold text-slate-900 mb-4">How KithFind Works in Three Steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Log or Browse with Photos',
              desc: 'Post a misplaced or found item in under a minute with AI category tagging and campus zone pins.',
            },
            {
              step: '02',
              title: 'Verify Ownership Privately',
              desc: 'Claimants submit hidden distinguishing marks while keeping phone numbers and personal emails masked.',
            },
            {
              step: '03',
              title: 'Safe Campus QR Handover',
              desc: 'Approve valid claims to generate a QR Handover Pass for pickup at verified campus desks.',
            },
          ].map((s) => (
            <div key={s.step} className="flex gap-3.5">
              <span className="w-8 h-8 rounded-lg bg-[#EAF3EF] text-[#123D32] font-bold text-xs flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
   REUSABLE ITEM CARD WITH PHOTOGRAPH BESIDE DETAILS
============================================================================ */
function ItemCardHorizontal({
  item,
  onSelect,
  onToggleSave,
  onZoom,
}: {
  item: CampusItem;
  onSelect: () => void;
  onToggleSave?: () => void;
  onZoom?: () => void;
}) {
  const isLost = item.type === 'lost';
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md transition p-3.5 flex gap-3.5 items-stretch"
    >
      {/* Photograph Beside Item Details */}
      <div className="relative w-28 sm:w-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
        <img
          src={item.imageUrl}
          alt={item.title}
          onClick={onSelect}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300 cursor-pointer"
        />
        {onZoom && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onZoom();
            }}
            title="Zoom photo"
            className="absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-slate-900/65 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                isLost ? 'bg-[#EAF3EF] text-[#123D32]' : 'bg-[#EDF3FA] text-[#315D9B]'
              }`}
            >
              {isLost ? 'Lost' : 'Found'} • {item.category}
            </span>
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave();
                }}
                className={`p-1 rounded-lg transition cursor-pointer ${
                  item.isSaved ? 'text-[#315D9B]' : 'text-slate-300 hover:text-slate-500'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={item.isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>

          <h3
            onClick={onSelect}
            className="text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-[#123D32] transition cursor-pointer"
          >
            {item.title}
          </h3>

          <div className="mt-2 space-y-1 text-xs text-slate-500">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{item.date}</span>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-500">{item.status}</span>
          <button
            onClick={onSelect}
            className={`text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              isLost ? 'text-[#123D32]' : 'text-[#315D9B]'
            }`}
          >
            <span>View Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
   4. LOST & FOUND CATALOG VIEW
============================================================================ */
function CatalogView({
  type,
  items,
  onSelectItem,
  onToggleSave,
  onOpenReport,
  onZoomImage,
}: {
  type: ItemType;
  items: CampusItem[];
  onSelectItem: (item: CampusItem) => void;
  onToggleSave: (id: string) => void;
  onOpenReport: () => void;
  onZoomImage: (url: string, title: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [location, setLocation] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'az'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filtered = useMemo(() => {
    return items
      .filter((item) => {
        const matchesSearch =
          !search.trim() ||
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase()) ||
          item.refCode.toLowerCase().includes(search.toLowerCase());
        const matchesCat = category === 'All' || item.category === category;
        const matchesLoc = location === 'All' || item.location === location;
        const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
        return matchesSearch && matchesCat && matchesLoc && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.date.localeCompare(a.date);
        if (sortBy === 'oldest') return a.date.localeCompare(b.date);
        return a.title.localeCompare(b.title);
      });
  }, [items, search, category, location, statusFilter, sortBy]);

  const isLost = type === 'lost';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase mb-1.5 ${
              isLost ? 'bg-[#EAF3EF] text-[#123D32]' : 'bg-[#EDF3FA] text-[#315D9B]'
            }`}
          >
            {isLost ? 'Campus Lost Registry' : 'Campus Found Registry'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {isLost ? 'Lost Belongings' : 'Found Items'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Showing {filtered.length} {isLost ? 'lost' : 'found'} listings across campus zones
          </p>
        </div>

        <button
          onClick={onOpenReport}
          className={`px-4 py-2.5 rounded-xl text-white text-xs font-semibold flex items-center gap-2 self-start cursor-pointer ${
            isLost ? 'bg-[#123D32] hover:bg-[#1C5948]' : 'bg-[#315D9B] hover:bg-[#264b80]'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isLost ? 'Report Lost Item' : 'Log Found Item'}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item name, description, ref ID..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white"
          >
            <option value="All">All Locations</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Matched">Matched</option>
            <option value="Under Verification">Under Verification</option>
            <option value="Recovered">Recovered</option>
          </select>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'az')}
              className="font-semibold text-slate-800 bg-transparent focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="az">Alphabetical (A–Z)</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#123D32] shadow-2xs' : 'text-slate-500'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#123D32] shadow-2xs' : 'text-slate-500'
              }`}
              aria-label="List view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <h3 className="text-base font-bold text-slate-900">No {type} items found</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            {items.length === 0
              ? `No ${type} items have been reported in this workspace yet.`
              : 'Try clearing one or more filters to broaden your search.'}
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLocation('All');
              setStatusFilter('All');
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <ItemCardHorizontal
              key={item.id}
              item={item}
              onSelect={() => onSelectItem(item)}
              onToggleSave={() => onToggleSave(item.id)}
              onZoom={() => onZoomImage(item.imageUrl, item.title)}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-3.5 flex items-center gap-4 cursor-pointer transition"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-slate-200"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-mono text-slate-400">{item.refCode}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                    {item.category}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{item.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description}</p>
              </div>
              <div className="hidden sm:flex flex-col items-end text-xs text-slate-500 shrink-0">
                <span className="font-semibold text-slate-800">{item.location}</span>
                <span>{item.date}</span>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-[#EAF3EF] text-[#123D32] text-[10px] font-bold">
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. DISCOVER VIEW (UNIFIED AI EXPLORATION)
============================================================================ */
function DiscoverView({
  items,
  matches,
  onSelectItem,
  onZoomImage,
  onOpenReport,
}: {
  items: CampusItem[];
  matches: PotentialMatch[];
  onSelectItem: (item: CampusItem) => void;
  onZoomImage: (url: string, title: string) => void;
  onOpenReport: (type: ItemType) => void;
}) {
  const [aiQuery, setAiQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<string>('All');
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Black headphones near library',
    'Student ID card cafeteria',
    'Green water bottle auditorium',
  ]);

  const smartPrompts = [
    'Black noise-cancelling headphones left in Library',
    'SanDisk portable drive in AI lab',
    'Green insulated flask near Auditorium',
    'Scientific calculator from exam room',
  ];

  const zoneCounts = useMemo(() => {
    const map: Record<string, number> = {};
    LOCATIONS.forEach((loc) => {
      map[loc] = items.filter((i) => i.location === loc).length;
    });
    return map;
  }, [items]);

  const discoveredItems = useMemo(() => {
    return items.filter((item) => {
      const zoneOk = selectedZone === 'All' || item.location === selectedZone;
      if (!aiQuery.trim()) return zoneOk;
      const tokens = aiQuery.toLowerCase().split(/\s+/);
      const haystack = `${item.title} ${item.category} ${item.location} ${item.description} ${item.aiTags.join(' ')}`.toLowerCase();
      return zoneOk && tokens.some((t) => t.length > 2 && haystack.includes(t));
    });
  }, [items, aiQuery, selectedZone]);

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF3FA] text-[#315D9B] text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" /> Unified AI Discovery Engine
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Discover & Smart Match</h1>
        <p className="text-sm text-slate-500 mt-1">
          Describe what you are looking for in plain language across both Lost and Found reports.
        </p>
      </div>

      {/* Natural Language Smart Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F7F9F8] border border-slate-200 focus-within:border-[#315D9B]">
          <Sparkles className="w-5 h-5 text-[#315D9B] shrink-0" />
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && aiQuery.trim() && !recentSearches.includes(aiQuery.trim())) {
                setRecentSearches((prev) => [aiQuery.trim(), ...prev.slice(0, 4)]);
              }
            }}
            placeholder='Try "black headphones left on 3rd floor library" or "blue backpack"...'
            className="w-full bg-transparent text-sm focus:outline-none"
          />
          {aiQuery && (
            <button onClick={() => setAiQuery('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Smart Suggestions:</span>
          {smartPrompts.map((p) => (
            <button
              key={p}
              onClick={() => setAiQuery(p)}
              className="px-3 py-1 rounded-full bg-[#EDF3FA] hover:bg-[#315D9B] hover:text-white text-[#315D9B] text-xs font-medium transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-medium text-slate-400">Recent:</span>
          {recentSearches.map((r) => (
            <button
              key={r}
              onClick={() => setAiQuery(r)}
              className="text-[11px] text-slate-600 hover:text-[#123D32] bg-slate-100 px-2.5 py-0.5 rounded-md cursor-pointer"
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Campus Zone Explorer */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Browse by Campus Zone</h2>
          {selectedZone !== 'All' && (
            <button
              onClick={() => setSelectedZone('All')}
              className="text-xs font-semibold text-[#315D9B] cursor-pointer"
            >
              Clear Zone Filter
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {LOCATIONS.map((loc) => {
            const active = selectedZone === loc;
            return (
              <button
                key={loc}
                onClick={() => setSelectedZone(active ? 'All' : loc)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#123D32] text-white border-[#123D32]'
                    : 'bg-white hover:border-[#123D32]/40 text-slate-800 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <MapPin className={`w-3.5 h-3.5 ${active ? 'text-emerald-300' : 'text-[#315D9B]'}`} />
                  <span className={`text-xs font-bold ${active ? 'text-emerald-200' : 'text-slate-400'}`}>
                    {zoneCounts[loc] || 0}
                  </span>
                </div>
                <div className="text-xs font-bold mt-2 truncate">{loc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* "You Might Be Looking For" */}
      {items.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">You Might Be Looking For</h2>
              <p className="text-xs text-slate-500">
                AI-curated cross-matches and recently logged campus belongings
              </p>
            </div>
            {matches.length > 0 && (
              <span className="text-xs font-semibold text-[#315D9B]">{matches.length} active AI pairs</span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {discoveredItems.slice(0, 9).map((item) => (
              <ItemCardHorizontal
                key={item.id}
                item={item}
                onSelect={() => onSelectItem(item)}
                onZoom={() => onZoomImage(item.imageUrl, item.title)}
              />
            ))}
          </div>
        </section>
      )}

      {items.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <h3 className="text-base font-bold text-slate-900">Discovery feed is awaiting reports</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">
            Once items are reported on campus, KithFind automatically groups similar items and location hotspots here.
          </p>
          <button
            onClick={() => onOpenReport('lost')}
            className="px-4 py-2.5 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
          >
            Create First Listing
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. MULTI-STEP REPORT WIZARD (WITH AI VISION & DUPLICATE CHECK)
============================================================================ */
function ReportWizardView({
  defaultType,
  session,
  existingItems,
  onSubmitItem,
  onCancel,
  onViewItem,
}: {
  defaultType: ItemType;
  session: UserSession;
  existingItems: CampusItem[];
  onSubmitItem: (item: CampusItem) => void;
  onCancel: () => void;
  onViewItem: (item: CampusItem) => void;
}) {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<ItemType>(defaultType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<CampusLocation>('Library');
  const [specificSpot, setSpecificSpot] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [timeApprox, setTimeApprox] = useState('02:30 PM');
  const [identifyingMarks, setIdentifyingMarks] = useState('');
  const [imageUrl, setImageUrl] = useState(SAMPLE_UPLOAD_PHOTOS[0].url);
  const [aiDetectedTags, setAiDetectedTags] = useState<string[]>(SAMPLE_UPLOAD_PHOTOS[0].tags);
  const [aiScanning, setAiScanning] = useState(false);
  const [submittedItem, setSubmittedItem] = useState<CampusItem | null>(null);

  // AI Duplicate Detection
  const potentialDuplicate = useMemo(() => {
    if (title.trim().length < 4) return null;
    const words = title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    return (
      existingItems.find(
        (it) =>
          it.type === type &&
          it.category === category &&
          words.some((w) => it.title.toLowerCase().includes(w))
      ) || null
    );
  }, [title, type, category, existingItems]);

  const handlePhotoSelect = (sample: (typeof SAMPLE_UPLOAD_PHOTOS)[0]) => {
    setAiScanning(true);
    setImageUrl(sample.url);
    setTimeout(() => {
      setCategory(sample.category);
      setAiDetectedTags(sample.tags);
      setAiScanning(false);
    }, 550);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiScanning(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
      setTimeout(() => {
        setAiDetectedTags(['Uploaded Photo', category, 'Verified Image']);
        setAiScanning(false);
      }, 600);
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = () => {
    const refCode = `KF-${type === 'lost' ? 'L' : 'F'}-${Math.floor(3000 + Math.random() * 6999)}`;
    const newItem: CampusItem = {
      id: `item-${Date.now()}`,
      refCode,
      type,
      title: title.trim() || `${category} Item`,
      category,
      description: description.trim() || 'Reported via KithFind Campus Portal.',
      location,
      specificSpot: specificSpot.trim() || location,
      date,
      timeApprox,
      status: 'Active',
      imageUrl,
      identifyingMarks: identifyingMarks.trim() || 'Available upon verification',
      reporterName: session.name,
      reporterRole: session.role,
      reporterDepartment: session.department,
      reporterHandle: `@${session.name.toLowerCase().replace(/\s+/g, '.')}`,
      isMine: true,
      aiTags: aiDetectedTags,
    };
    onSubmitItem(newItem);
    setSubmittedItem(newItem);
  };

  if (submittedItem) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#EAF3EF] text-[#123D32] flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <span className="px-3 py-1 rounded-full bg-[#EDF3FA] text-[#315D9B] font-mono text-xs font-bold">
          Reference ID: {submittedItem.refCode}
        </span>
        <h2 className="text-2xl font-bold text-slate-900 mt-3">Report Published Successfully</h2>
        <p className="text-sm text-slate-500 mt-1.5">
          KithFind’s AI matcher is now scanning incoming campus listings for potential matches.
        </p>

        <div className="my-6 p-3.5 rounded-2xl bg-[#F7F9F8] border border-slate-200 flex items-center gap-3.5 text-left">
          <img
            src={submittedItem.imageUrl}
            alt={submittedItem.title}
            className="w-16 h-16 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase text-[#123D32]">{submittedItem.type}</div>
            <div className="text-sm font-bold text-slate-900 truncate">{submittedItem.title}</div>
            <div className="text-xs text-slate-500">
              {submittedItem.location} • {submittedItem.date}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onViewItem(submittedItem)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
          >
            View Live Listing
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Return to Overview
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Report a Campus Item</h1>
          <p className="text-sm text-slate-500">Step {step} of 4 • Guided Recovery Submission</p>
        </div>
        <button onClick={onCancel} className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer">
          Cancel
        </button>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-4 gap-2">
        {['1. Report Type', '2. Photo & AI Tag', '3. Item Details', '4. Review'].map((label, idx) => {
          const active = idx + 1 <= step;
          return (
            <div key={label} className="space-y-1.5">
              <div className={`h-1.5 rounded-full transition ${active ? 'bg-[#123D32]' : 'bg-slate-200'}`} />
              <span className={`text-[11px] font-semibold block ${active ? 'text-[#123D32]' : 'text-slate-400'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">What would you like to report?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setType('lost')}
                className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                  type === 'lost'
                    ? 'border-[#123D32] bg-[#EAF3EF]/60'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="px-2.5 py-1 rounded-lg bg-[#123D32] text-white text-xs font-bold">LOST</span>
                <h3 className="text-base font-bold text-slate-900 mt-3">I Lost Something</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Create a lost report and get notified when matching items are logged.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setType('found')}
                className={`p-5 rounded-2xl border-2 text-left transition cursor-pointer ${
                  type === 'found'
                    ? 'border-[#315D9B] bg-[#EDF3FA]/70'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="px-2.5 py-1 rounded-lg bg-[#315D9B] text-white text-xs font-bold">FOUND</span>
                <h3 className="text-base font-bold text-slate-900 mt-3">I Found Something</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Log an item found on campus so its owner can verify and claim it.
                </p>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Item Photograph & AI Recognition</h2>
                <p className="text-xs text-slate-500">Upload a photo or pick a sample image to auto-detect category tags</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDF3FA] text-[#315D9B] text-xs font-bold">
                <Sparkles className="w-3 h-3" /> AI Vision Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                {aiScanning && (
                  <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs font-semibold">
                    <Sparkles className="w-6 h-6 animate-pulse mb-2 text-emerald-300" />
                    <span>Scanning object & suggesting category...</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#123D32] cursor-pointer transition bg-[#F7F9F8]">
                  <Upload className="w-5 h-5 text-[#123D32] mb-1.5" />
                  <span className="text-xs font-bold text-slate-800">Upload Photo from Device</span>
                  <span className="text-[11px] text-slate-400 mt-0.5">JPG, PNG or WebP</span>
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block mb-2">
                    Or test AI Vision with a sample photo:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {SAMPLE_UPLOAD_PHOTOS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => handlePhotoSelect(s)}
                        className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 hover:border-[#315D9B] text-left text-[11px] font-medium cursor-pointer"
                      >
                        <img src={s.url} alt={s.label} className="w-7 h-7 rounded object-cover shrink-0" />
                        <span className="truncate">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#EAF3EF] border border-[#123D32]/15">
                  <div className="text-[11px] font-bold text-[#123D32] mb-1">
                    AI Suggested Category: {category}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {aiDetectedTags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-white text-[10px] font-semibold text-slate-700">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Item & Location Details</h2>

            {potentialDuplicate && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <strong>AI Duplicate Alert:</strong> A similar {potentialDuplicate.type} report (
                  <span className="font-semibold">{potentialDuplicate.title}</span>) already exists in{' '}
                  {potentialDuplicate.location}.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Item Name *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sony WH-1000XM5 Matte Black Headphones"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Campus Zone</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value as CampusLocation)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Specific Spot / Room</label>
                <input
                  type="text"
                  value={specificSpot}
                  onChange={(e) => setSpecificSpot(e.target.value)}
                  placeholder="e.g. 3rd Floor Window Desk #14"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Approx. Time</label>
                  <input
                    type="text"
                    value={timeApprox}
                    onChange={(e) => setTimeApprox(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe color, brand, case contents, or circumstances..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Distinguishing / Hidden Verification Marks
                </label>
                <input
                  type="text"
                  value={identifyingMarks}
                  onChange={(e) => setIdentifyingMarks(e.target.value)}
                  placeholder="e.g. Initials inside cover, sticker on bottom, lockscreen wallpaper..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-slate-900">Preview & Confirm Report</h2>
            <div className="p-4 rounded-2xl bg-[#F7F9F8] border border-slate-200 flex flex-col sm:flex-row gap-4">
              <img
                src={imageUrl}
                alt={title}
                className="w-full sm:w-40 h-36 rounded-xl object-cover shrink-0 border border-slate-200"
              />
              <div className="space-y-2 text-xs">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-md font-bold uppercase ${
                    type === 'lost' ? 'bg-[#EAF3EF] text-[#123D32]' : 'bg-[#EDF3FA] text-[#315D9B]'
                  }`}
                >
                  {type} • {category}
                </span>
                <h3 className="text-base font-bold text-slate-900">{title || `${category} Belonging`}</h3>
                <p className="text-slate-600">{description || 'No additional description provided.'}</p>
                <div className="text-slate-500 pt-1">
                  <strong>Location:</strong> {location} ({specificSpot || 'General Zone'}) • <strong>When:</strong>{' '}
                  {date} at {timeApprox}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
          >
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="px-5 py-2.5 rounded-xl bg-[#123D32] hover:bg-[#1C5948] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              className="px-6 py-2.5 rounded-xl bg-[#123D32] hover:bg-[#1C5948] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Submit Official Report</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   7. ITEM DETAIL & OWNERSHIP CLAIM VIEW
============================================================================ */
function ItemDetailView({
  item,
  allItems,
  session,
  onBack,
  onSelectItem,
  onToggleSave,
  onZoomImage,
  onSubmitClaim,
  onMessageReporter,
}: {
  item: CampusItem;
  allItems: CampusItem[];
  session: UserSession;
  onBack: () => void;
  onSelectItem: (it: CampusItem) => void;
  onToggleSave: (id: string) => void;
  onZoomImage: (url: string, title: string) => void;
  onSubmitClaim: (claim: OwnershipClaim) => void;
  onMessageReporter: () => void;
}) {
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [distinguishingDetails, setDistinguishingDetails] = useState('');

  const relatedItems = useMemo(
    () => allItems.filter((i) => i.id !== item.id && i.category === item.category).slice(0, 3),
    [allItems, item]
  );

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!explanation.trim()) return;
    onSubmitClaim({
      id: `claim-${Date.now()}`,
      itemId: item.id,
      itemTitle: item.title,
      itemImage: item.imageUrl,
      claimantName: session.name,
      claimantRole: `${session.role} • ${session.department}`,
      claimantDepartment: session.department,
      explanation,
      distinguishingDetails: distinguishingDetails || 'Provided in verification note',
      submittedDate: new Date().toISOString().slice(0, 10),
      status: 'Pending Review',
      isIncoming: false,
    });
    setClaimModalOpen(false);
    setExplanation('');
    setDistinguishingDetails('');
  };

  return (
    <div className="space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#123D32] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Listings</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Image Column */}
        <div className="lg:col-span-5">
          <div className="relative rounded-2xl overflow-hidden bg-white border border-slate-200 aspect-[4/3]">
            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            <button
              onClick={() => onZoomImage(item.imageUrl, item.title)}
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/75 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Expand Photo</span>
            </button>
          </div>
        </div>

        {/* Right Details Column */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    item.type === 'lost' ? 'bg-[#EAF3EF] text-[#123D32]' : 'bg-[#EDF3FA] text-[#315D9B]'
                  }`}
                >
                  {item.type}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {item.category}
                </span>
                <span className="font-mono text-xs text-slate-400">{item.refCode}</span>
              </div>

              <button
                onClick={() => onToggleSave(item.id)}
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                <Bookmark className="w-4 h-4" fill={item.isSaved ? '#315D9B' : 'none'} />
              </button>
            </div>

            <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 p-4 rounded-xl bg-[#F7F9F8] border border-slate-200/80 text-xs">
              <div>
                <span className="text-slate-400 block">Campus Location</span>
                <strong className="text-slate-900 text-sm">
                  {item.location} — {item.specificSpot}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block">Date & Approx. Time</span>
                <strong className="text-slate-900 text-sm">
                  {item.date} • {item.timeApprox}
                </strong>
              </div>
              <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
                <span className="text-slate-400 block">Verification Hint</span>
                <span className="text-slate-700 font-medium">{item.identifyingMarks}</span>
              </div>
            </div>

            {/* Privacy-Conscious Reporter Card */}
            <div className="mt-5 flex items-center justify-between p-3.5 rounded-xl border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#123D32] text-white font-bold text-xs flex items-center justify-center">
                  {item.reporterName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">{item.reporterName}</div>
                  <div className="text-[11px] text-slate-500">
                    {item.reporterRole} • {item.reporterDepartment} (Contact Masked)
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#123D32] bg-[#EAF3EF] px-2.5 py-1 rounded-full">
                Verified Campus ID
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
            {item.type === 'found' ? (
              <button
                onClick={() => setClaimModalOpen(true)}
                className="flex-1 py-3 px-5 rounded-xl bg-[#123D32] hover:bg-[#1C5948] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                This Might Be Mine — Submit Ownership Claim
              </button>
            ) : (
              <button
                onClick={onMessageReporter}
                className="flex-1 py-3 px-5 rounded-xl bg-[#315D9B] hover:bg-[#264b80] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                I Found This Item — Notify Owner
              </button>
            )}
            <button
              onClick={onMessageReporter}
              className="py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Private Message</span>
            </button>
          </div>
        </div>
      </div>

      {/* Related Items */}
      {relatedItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">Similar {item.category} Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedItems.map((rel) => (
              <ItemCardHorizontal key={rel.id} item={rel} onSelect={() => onSelectItem(rel)} />
            ))}
          </div>
        </section>
      )}

      {/* Ownership Claim Modal */}
      <AnimatePresence>
        {claimModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setClaimModalOpen(false)}
          >
            <motion.form
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              onSubmit={handleClaimSubmit}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bg-white rounded-2xl p-6 sm:p-7 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">Submit Ownership Claim</h3>
                <button type="button" onClick={() => setClaimModalOpen(false)}>
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Provide specific details only the true owner would know to verify "{item.title}".
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Where & when did you lose this item? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Describe where you last had it..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Distinguishing Characteristics (Stickers, serial, contents)
                </label>
                <input
                  type="text"
                  value={distinguishingDetails}
                  onChange={(e) => setDistinguishingDetails(e.target.value)}
                  placeholder="e.g. Small scratch on right hinge, initials inside..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Claim for Review
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
   8. MY ACTIVITY & CLAIM MANAGEMENT HUB
============================================================================ */
function MyActivityView({
  items,
  claims,
  onSelectItem,
  onDeleteItem,
  onMarkRecovered,
  onUpdateClaimStatus,
  onOpenQrPass,
  onOpenReport,
}: {
  items: CampusItem[];
  claims: OwnershipClaim[];
  onSelectItem: (it: CampusItem) => void;
  onDeleteItem: (id: string) => void;
  onMarkRecovered: (id: string) => void;
  onUpdateClaimStatus: (id: string, status: OwnershipClaim['status']) => void;
  onOpenQrPass: (claim: OwnershipClaim) => void;
  onOpenReport: (type: ItemType) => void;
}) {
  const [tab, setTab] = useState<'lost' | 'found' | 'claims' | 'recovered' | 'saved'>('claims');

  const myLost = items.filter((i) => i.isMine && i.type === 'lost');
  const myFound = items.filter((i) => i.isMine && i.type === 'found');
  const recovered = items.filter((i) => i.status === 'Recovered');
  const saved = items.filter((i) => i.isSaved);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Activity & Recovery</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your reports, verify incoming ownership claims, and access QR handover passes.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'claims' as const, label: `Claims & Verification (${claims.length})` },
          { id: 'lost' as const, label: `My Lost Reports (${myLost.length})` },
          { id: 'found' as const, label: `My Found Reports (${myFound.length})` },
          { id: 'recovered' as const, label: `Recovered (${recovered.length})` },
          { id: 'saved' as const, label: `Saved (${saved.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              tab === t.id
                ? 'bg-[#123D32] text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'claims' && (
        <div className="space-y-4">
          {claims.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
              <h3 className="text-base font-bold text-slate-900">No ownership claims yet</h3>
              <p className="text-sm text-slate-500 mt-1">
                Claims you submit on found items or receive from students appear here.
              </p>
            </div>
          ) : (
            claims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 justify-between"
              >
                <div className="flex gap-4">
                  <img
                    src={claim.itemImage}
                    alt={claim.itemTitle}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          claim.isIncoming
                            ? 'bg-[#EDF3FA] text-[#315D9B]'
                            : 'bg-[#EAF3EF] text-[#123D32]'
                        }`}
                      >
                        {claim.isIncoming ? 'Incoming Claim Review' : 'My Submitted Claim'}
                      </span>
                      <span className="text-xs font-semibold text-slate-700">{claim.status}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{claim.itemTitle}</h3>
                    <p className="text-xs text-slate-600">{claim.explanation}</p>
                    <p className="text-xs text-slate-500">
                      <strong>Proof:</strong> {claim.distinguishingDetails}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-end justify-between gap-2 shrink-0">
                  {claim.isIncoming && claim.status === 'Pending Review' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdateClaimStatus(claim.id, 'Approved')}
                        className="px-3.5 py-2 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onUpdateClaimStatus(claim.id, 'Rejected')}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {(claim.status === 'Approved' || claim.status === 'Successfully Recovered') && (
                    <button
                      onClick={() => onOpenQrPass(claim)}
                      className="px-3.5 py-2 rounded-xl bg-[#315D9B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>QR Handover Pass</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {(tab === 'lost' || tab === 'found' || tab === 'recovered' || tab === 'saved') && (
        <div className="space-y-3">
          {(tab === 'lost'
            ? myLost
            : tab === 'found'
            ? myFound
            : tab === 'recovered'
            ? recovered
            : saved
          ).length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
              <h3 className="text-base font-bold text-slate-900">Nothing in this section yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-4">
                Report a lost or found item to begin tracking it from your personal dashboard.
              </p>
              <button
                onClick={() => onOpenReport('lost')}
                className="px-4 py-2 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
              >
                Create New Report
              </button>
            </div>
          ) : (
            (tab === 'lost'
              ? myLost
              : tab === 'found'
              ? myFound
              : tab === 'recovered'
              ? recovered
              : saved
            ).map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div
                  onClick={() => onSelectItem(item)}
                  className="flex items-center gap-3.5 cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div>
                    <span className="text-[11px] font-mono text-slate-400">{item.refCode}</span>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">
                      {item.location} • {item.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== 'Recovered' && (
                    <button
                      onClick={() => onMarkRecovered(item.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#EAF3EF] text-[#123D32] text-xs font-semibold cursor-pointer"
                    >
                      Mark Recovered
                    </button>
                  )}
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   9. MESSAGES VIEW
============================================================================ */
function MessagesView({
  conversations,
  onSendMessage,
  onNavigate,
}: {
  conversations: Conversation[];
  onSendMessage: (convId: string, text: string, safeSpot?: string) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id || '');
  const [draft, setDraft] = useState('');

  const activeConv = conversations.find((c) => c.id === selectedId) || conversations[0];

  if (conversations.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
        <MessageSquare className="w-10 h-10 text-[#315D9B] mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">No private messages yet</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
          When you contact a finder or review an ownership claim, private campus coordination threads appear here.
        </p>
        <button
          onClick={() => onNavigate('discover')}
          className="px-4 py-2.5 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
        >
          Browse Campus Listings
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
      {/* Conversation List */}
      <div className="md:col-span-4 border-r border-slate-200 divide-y divide-slate-100">
        <div className="p-4 font-bold text-sm text-slate-900">Campus Handoff Threads</div>
        {conversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => setSelectedId(conv.id)}
            className={`w-full p-3.5 text-left flex items-center gap-3 transition cursor-pointer ${
              activeConv?.id === conv.id ? 'bg-[#EAF3EF]/70' : 'hover:bg-slate-50'
            }`}
          >
            <img
              src={conv.itemImage}
              alt={conv.itemTitle}
              className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 truncate">{conv.participantName}</span>
                <span className="text-[10px] text-slate-400">{conv.lastTimestamp}</span>
              </div>
              <div className="text-[11px] font-medium text-[#315D9B] truncate">{conv.itemTitle}</div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                {conv.messages[conv.messages.length - 1]?.text}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Chat Pane */}
      {activeConv && (
        <div className="md:col-span-8 flex flex-col justify-between">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-[#F7F9F8]">
            <div className="flex items-center gap-3">
              <img
                src={activeConv.itemImage}
                alt={activeConv.itemTitle}
                className="w-10 h-10 rounded-xl object-cover border border-slate-200"
              />
              <div>
                <div className="text-sm font-bold text-slate-900">{activeConv.participantName}</div>
                <div className="text-xs text-slate-500">
                  {activeConv.itemTitle} ({activeConv.itemRef})
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[360px]">
            {activeConv.messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col max-w-[80%] ${
                  m.sender === 'me' ? 'ml-auto items-end' : 'items-start'
                }`}
              >
                <div
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${
                    m.sender === 'me'
                      ? 'bg-[#123D32] text-white'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
                {m.safeSpot && (
                  <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EDF3FA] text-[#315D9B] text-[10px] font-bold">
                    <MapPin className="w-3 h-3" /> Safe Spot: {m.safeSpot}
                  </span>
                )}
                <span className="text-[10px] text-slate-400 mt-1">{m.timestamp}</span>
              </div>
            ))}
          </div>

          <div className="p-3.5 border-t border-slate-200 space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {['Main Library Help Desk', 'Gate 1 Security Office', 'Cafeteria North Counter'].map((spot) => (
                <button
                  key={spot}
                  type="button"
                  onClick={() =>
                    onSendMessage(activeConv.id, `Let's meet at ${spot} for safe verification.`, spot)
                  }
                  className="px-2.5 py-1 rounded-full bg-[#EDF3FA] hover:bg-[#315D9B] hover:text-white text-[#315D9B] text-[11px] font-semibold transition cursor-pointer"
                >
                  + Suggest {spot}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                onSendMessage(activeConv.id, draft.trim());
                setDraft('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#123D32]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#123D32] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   10. NOTIFICATIONS VIEW
============================================================================ */
function NotificationsView({
  notifications,
  onMarkAllRead,
  onClickNotification,
}: {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onClickNotification: (n: AppNotification) => void;
}) {
  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500">AI match alerts, ownership claims, and handoff updates</p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={onMarkAllRead}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <Bell className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-900">You're all caught up</h3>
          <p className="text-sm text-slate-500 mt-1">
            Alerts for AI matches and ownership claims will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => onClickNotification(n)}
              className={`w-full p-4 rounded-2xl border text-left flex items-center gap-3.5 transition cursor-pointer ${
                n.read
                  ? 'bg-white border-slate-200/80'
                  : 'bg-[#EDF3FA]/60 border-[#315D9B]/30 shadow-2xs'
              }`}
            >
              {n.itemImage && (
                <img
                  src={n.itemImage}
                  alt=""
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#315D9B] uppercase">{n.category}</span>
                  <span className="text-[11px] text-slate-400">{n.timestamp}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{n.title}</div>
                <p className="text-xs text-slate-600 mt-0.5">{n.description}</p>
              </div>
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#315D9B] shrink-0" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   11. PROFILE VIEW
============================================================================ */
function ProfileView({
  session,
  items,
  claims,
  onUpdateSession,
  onLogout,
  showToast,
}: {
  session: UserSession;
  items: CampusItem[];
  claims: OwnershipClaim[];
  onUpdateSession: (s: UserSession) => void;
  onLogout: () => void;
  showToast: (m: string) => void;
}) {
  const [name, setName] = useState(session.name);
  const [department, setDepartment] = useState(session.department);
  const [maskEmail, setMaskEmail] = useState(true);
  const [instantMatchAlerts, setInstantMatchAlerts] = useState(true);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#123D32] text-white text-xl font-bold flex items-center justify-center">
            {session.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{session.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] text-[#123D32] text-[11px] font-bold">
                {session.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {session.email} • ID: {session.campusId}
            </p>
            <p className="text-xs text-slate-500">{session.department}</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 text-xs font-semibold flex items-center gap-2 self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs text-slate-500">My Reports</span>
          <div className="text-2xl font-bold text-[#123D32] mt-1">
            {items.filter((i) => i.isMine).length}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs text-slate-500">Claims</span>
          <div className="text-2xl font-bold text-[#315D9B] mt-1">{claims.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <span className="text-xs text-slate-500">Workspace</span>
          <div className="text-sm font-bold text-slate-900 mt-2">
            {session.isTestAccount ? 'QA Sandbox' : 'Live Production'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Account & Privacy Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9F8] cursor-pointer">
            <span className="text-xs font-semibold text-slate-800">
              Mask personal email until ownership claim is approved
            </span>
            <input
              type="checkbox"
              checked={maskEmail}
              onChange={(e) => setMaskEmail(e.target.checked)}
              className="accent-[#123D32]"
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F7F9F8] cursor-pointer">
            <span className="text-xs font-semibold text-slate-800">
              Instant AI Smart-Match push alerts
            </span>
            <input
              type="checkbox"
              checked={instantMatchAlerts}
              onChange={(e) => setInstantMatchAlerts(e.target.checked)}
              className="accent-[#123D32]"
            />
          </label>
        </div>

        <button
          onClick={() => {
            onUpdateSession({ ...session, name, department });
            showToast('Profile preferences saved');
          }}
          className="px-5 py-2.5 rounded-xl bg-[#123D32] text-white text-xs font-semibold cursor-pointer"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   12. HELP & SUPPORT VIEW
============================================================================ */
function HelpSupportView({ onOpenReport }: { onOpenReport: (t: ItemType) => void }) {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Campus Recovery Help & Safe Desks</h1>
        <p className="text-sm text-slate-500 mt-1">
          Official physical drop-off points and ownership verification guidelines
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            desk: 'Main Block Ground Reception',
            hours: '08:00 AM – 08:00 PM (Mon–Sat)',
            note: 'Primary custody desk for electronics, wallets, and smart IDs.',
          },
          {
            desk: 'Central Library Circulation Counter',
            hours: '08:30 AM – 10:00 PM (Daily)',
            note: 'Handles books, calculators, chargers, and reading-room items.',
          },
          {
            desk: 'Gate 1 Campus Security Office',
            hours: '24/7 Emergency Custody',
            note: 'After-hours drop-off and QR Handover Pass verification.',
          },
          {
            desk: 'Sports Complex & Hostel Warden Office',
            hours: '07:00 AM – 09:30 PM',
            note: 'Keys, sports gear, and residential block recoveries.',
          },
        ].map((d) => (
          <div key={d.desk} className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-[#123D32]">{d.desk}</h3>
            <div className="text-xs font-semibold text-[#315D9B] mt-1">{d.hours}</div>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">{d.note}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#EAF3EF] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-[#123D32]">Need to report an item right now?</h3>
          <p className="text-xs text-slate-700 mt-0.5">
            Use our 4-step wizard to notify campus security and trigger AI matching.
          </p>
        </div>
        <button
          onClick={() => onOpenReport('lost')}
          className="px-4 py-2.5 rounded-xl bg-[#123D32] text-white text-xs font-semibold shrink-0 cursor-pointer"
        >
          Start Report Wizard
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   13. ADMIN CONSOLE VIEW
============================================================================ */
function AdminConsoleView({
  items,
  claims,
  onToggleFlag,
  onDeleteItem,
  onUpdateClaimStatus,
}: {
  items: CampusItem[];
  claims: OwnershipClaim[];
  onToggleFlag: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onUpdateClaimStatus: (id: string, status: OwnershipClaim['status']) => void;
}) {
  const [adminFilter, setAdminFilter] = useState<'all' | 'lost' | 'found' | 'flagged'>('all');

  const filteredItems = items.filter((i) => {
    if (adminFilter === 'lost') return i.type === 'lost';
    if (adminFilter === 'found') return i.type === 'found';
    if (adminFilter === 'flagged') return i.status === 'Flagged';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EDF3FA] text-[#315D9B] text-xs font-bold mb-1">
            <Shield className="w-3.5 h-3.5" /> University Moderation Console
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Campus Operations & Analytics</h1>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total Listings', val: items.length },
          { label: 'Lost Reports', val: items.filter((i) => i.type === 'lost').length },
          { label: 'Found Reports', val: items.filter((i) => i.type === 'found').length },
          { label: 'Pending Claims', val: claims.filter((c) => c.status === 'Pending Review').length },
          { label: 'Recovered', val: items.filter((i) => i.status === 'Recovered').length },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs text-slate-500">{kpi.label}</span>
            <div className="text-2xl font-bold text-slate-900 mt-1">{kpi.val}</div>
          </div>
        ))}
      </div>

      {/* Moderation Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-900">Listings Moderation Queue</h2>
          <div className="flex gap-1.5">
            {(['all', 'lost', 'found', 'flagged'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAdminFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  adminFilter === f ? 'bg-[#315D9B] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No records in this moderation view.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F9F8] text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Item</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold">Zone</th>
                  <th className="py-3 px-4 font-semibold">Reporter</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{item.title}</div>
                          <div className="text-[11px] font-mono text-slate-400">{item.refCode}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-[11px]">{item.type}</td>
                    <td className="py-3 px-4 text-slate-600">{item.location}</td>
                    <td className="py-3 px-4 text-slate-600">{item.reporterName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === 'Flagged'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-[#EAF3EF] text-[#123D32]'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => onToggleFlag(item.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 font-semibold cursor-pointer"
                      >
                        {item.status === 'Flagged' ? 'Unflag' : 'Flag'}
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Claims Audit */}
      {claims.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Ownership Claim Audit</h2>
          {claims.map((c) => (
            <div
              key={c.id}
              className="p-3 rounded-xl bg-[#F7F9F8] flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <img src={c.itemImage} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div>
                  <div className="font-bold text-slate-900">{c.itemTitle}</div>
                  <div className="text-slate-500">
                    Claimant: {c.claimantName} • Status: <strong>{c.status}</strong>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onUpdateClaimStatus(c.id, 'Approved')}
                  className="px-3 py-1 rounded-lg bg-[#123D32] text-white font-semibold cursor-pointer"
                >
                  Approve
                </button>
                <button
                  onClick={() => onUpdateClaimStatus(c.id, 'Successfully Recovered')}
                  className="px-3 py-1 rounded-lg bg-[#315D9B] text-white font-semibold cursor-pointer"
                >
                  Mark Recovered
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   14. COMMAND PALETTE (CMD+K)
============================================================================ */
function CommandPaletteModal({
  items,
  onClose,
  onSelectItem,
  onNavigate,
}: {
  items: CampusItem[];
  onClose: () => void;
  onSelectItem: (it: CampusItem) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const [q, setQ] = useState('');
  const matches = useMemo(() => {
    if (!q.trim()) return items.slice(0, 4);
    return items
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q.toLowerCase()) ||
          i.location.toLowerCase().includes(q.toLowerCase()) ||
          i.refCode.toLowerCase().includes(q.toLowerCase())
      )
      .slice(0, 6);
  }, [q, items]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-start justify-center pt-20 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, y: -10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: -10 }}
        className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3.5 border-b border-slate-200 flex items-center gap-2.5">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Jump to page or search items..."
            className="w-full text-sm focus:outline-none"
          />
          <button onClick={onClose} className="text-xs text-slate-400 hover:text-slate-600">
            ESC
          </button>
        </div>

        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase text-slate-400">Quick Actions</div>
          <button
            onClick={() => onNavigate('report')}
            className="w-full px-3 py-2 rounded-xl hover:bg-[#EAF3EF] text-left text-xs font-semibold text-[#123D32] flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report a Lost or Found Item</span>
          </button>
          <button
            onClick={() => onNavigate('discover')}
            className="w-full px-3 py-2 rounded-xl hover:bg-[#EDF3FA] text-left text-xs font-semibold text-[#315D9B] flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Open AI Smart Discover</span>
          </button>

          {matches.length > 0 && (
            <>
              <div className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase text-slate-400">
                Matching Campus Listings
              </div>
              {matches.map((it) => (
                <button
                  key={it.id}
                  onClick={() => onSelectItem(it)}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-50 flex items-center gap-3 text-left cursor-pointer"
                >
                  <img src={it.imageUrl} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">{it.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {it.type.toUpperCase()} • {it.location}
                    </div>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
