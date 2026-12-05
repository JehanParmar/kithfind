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
  PanelLeft,
  BadgeCheck,
  PackageCheck,
  Settings2,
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
import { KithFindMark, KithFindWordmark } from '@/components/brand';
import { cn } from '@/lib/utils';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import Auth01, { type AuthSubmitPayload, type CampusRole } from '@/components/ui/auth-01';

// Brand emblem (see components/brand.tsx)
const KithFindLogo: React.FC<{ size?: number; light?: boolean }> = ({ size = 34, light = false }) => (
  <KithFindMark size={size} tone={light ? 'light' : 'dark'} />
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
  | 'claims'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'help'
  | 'admin';

const STORAGE_SESSION_KEY = 'kithfind_session_v1';

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_SESSION_KEY) ?? sessionStorage.getItem(STORAGE_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // `remember` omitted -> keep the session in whichever store it already lives in.
  const handleLogin = (newSession: UserSession, remember?: boolean) => {
    setSession(newSession);
    try {
      const sessionOnly =
        remember === false ||
        (remember === undefined &&
          sessionStorage.getItem(STORAGE_SESSION_KEY) !== null &&
          localStorage.getItem(STORAGE_SESSION_KEY) === null);
      const payload = JSON.stringify(newSession);
      if (sessionOnly) {
        localStorage.removeItem(STORAGE_SESSION_KEY);
        sessionStorage.setItem(STORAGE_SESSION_KEY, payload);
      } else {
        sessionStorage.removeItem(STORAGE_SESSION_KEY);
        localStorage.setItem(STORAGE_SESSION_KEY, payload);
      }
    } catch {
      /* storage unavailable: session lives in memory only */
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem(STORAGE_SESSION_KEY);
      sessionStorage.removeItem(STORAGE_SESSION_KEY);
    } catch {
      /* ignore */
    }
  };

  if (!session) {
    return <AuthGateScreen onAuthenticated={handleLogin} />;
  }

  return (
    <KithFindWorkspace
      session={session}
      onLogout={handleLogout}
      onUpdateSession={(s) => handleLogin(s)}
    />
  );
}

/* ============================================================================
   1. LOGIN & REGISTRATION GATE
============================================================================ */
function AuthGateScreen({
  onAuthenticated,
}: {
  onAuthenticated: (s: UserSession, remember?: boolean) => void;
}) {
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

  const launchFreshRealUser = (opts: {
    name?: string;
    identifier?: string;
    role?: CampusRole;
    department?: string;
    remember?: boolean;
  }) => {
    const cleanId = (opts.identifier || 'student.new@university.edu').trim();
    const isTestId =
      cleanId.toUpperCase() === 'KITH-TEST-01' ||
      cleanId.toLowerCase() === 'demo.tester@university.edu';

    if (isTestId) {
      launchTestAccount();
      return;
    }

    const derivedName =
      opts.name?.trim() ||
      cleanId
        .split('@')[0]
        .replace(/[._-]/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase()) ||
      'Campus Member';

    const initials = derivedName
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const isEmail = cleanId.includes('@');

    onAuthenticated(
      {
        id: `user-real-${Date.now()}`,
        name: derivedName,
        email: isEmail ? cleanId : `${cleanId.toLowerCase()}@university.edu`,
        role: opts.role || 'Student',
        department: opts.department || 'Computer Science & Eng.',
        campusId: isEmail ? `KF-${Math.floor(10000 + Math.random() * 90000)}` : cleanId.toUpperCase(),
        isTestAccount: false,
        avatar: initials || 'CM',
        joinedDate: new Date().toISOString().slice(0, 10),
      },
      opts.remember,
    );
  };

  const handleSubmit = (p: AuthSubmitPayload) => {
    launchFreshRealUser({
      name: p.mode === 'register' ? p.fullName : undefined,
      identifier: p.identifier,
      role: p.mode === 'register' ? p.role : undefined,
      department: p.mode === 'register' ? p.department : undefined,
      remember: p.mode === 'login' ? p.remember : true,
    });
  };

  return (
    <Auth01
      onSubmit={handleSubmit}
      onTestAccount={launchTestAccount}
      onFreshAccount={() =>
        launchFreshRealUser({ name: 'Campus Student', identifier: 'student.new@university.edu' })
      }
    />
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
        targetTab: 'claims',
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

  type NavDef = { id: NavTab; label: string; icon: React.ElementType; badge?: number };

  const pendingClaims = claims.filter(
    (c) => c.status === 'Pending Review' || c.status === 'Under Verification'
  ).length;
  const newMatchCount = matches.filter((m) => m.status === 'New').length;

  const navGroups: { label: string; items: NavDef[] }[] = [
    {
      label: 'Workspace',
      items: [
        { id: 'overview', label: 'Home', icon: Home },
        { id: 'lost', label: 'Lost Items', icon: Search },
        { id: 'found', label: 'Found Items', icon: PackageCheck },
        { id: 'discover', label: 'Discover & AI Matches', icon: Compass, badge: newMatchCount },
      ],
    },
    {
      label: 'Recovery',
      items: [
        { id: 'claims', label: 'Claims & Handovers', icon: BadgeCheck, badge: pendingClaims },
        { id: 'activity', label: 'My Reports', icon: FileText },
      ],
    },
    {
      label: 'Community',
      items: [
        { id: 'messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgCount },
        { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount },
      ],
    },
    {
      label: 'Account',
      items: [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'help', label: 'Help & Support', icon: HelpCircle },
      ],
    },
  ];
  const navItems = navGroups.flatMap((g) => g.items);

  const zoneCounts = LOCATIONS.map((name) => ({
    name,
    count: items.filter((i) => i.location === name && i.status !== 'Recovered').length,
  }))
    .filter((z) => z.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const firstName = session.name.split(' ')[0];
  const pageTitle = selectedItem
    ? 'Item details'
    : activeTab === 'overview'
    ? `Welcome back, ${firstName}`
    : activeTab === 'report'
    ? 'Report an item'
    : activeTab === 'admin'
    ? 'Admin Console'
    : navItems.find((n) => n.id === activeTab)?.label ?? 'KithFind';

  const go = (tab: NavTab, after?: () => void) => {
    setSelectedItem(null);
    setActiveTab(tab);
    after?.();
  };

  const toggleSidebar = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) setSidebarOpen((o) => !o);
    else setMobileMenuOpen(true);
  };

  const openNotification = (notif: AppNotification) => {
    setNotifications((prev) => prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
    if (notif.targetItemId) {
      const found = items.find((i) => i.id === notif.targetItemId);
      if (found) {
        setSelectedItem(found);
        return;
      }
    }
    const claimRelated =
      notif.category === 'New Claim' ||
      notif.category === 'Claim Approved' ||
      notif.category === 'Claim Rejected' ||
      notif.category === 'Item Recovered';
    setSelectedItem(null);
    setActiveTab(claimRelated ? 'claims' : (notif.targetTab as NavTab));
  };

  const renderSidebar = (after?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b px-4">
        <button
          onClick={() => go('overview', after)}
          className="flex cursor-pointer items-center gap-2.5 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
          aria-label="KithFind home"
        >
          <KithFindMark size={34} />
          <KithFindWordmark subtitle="University lost & found" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <Button className="w-full justify-start" onClick={() => go('report', after)}>
          <PlusCircle /> Report an item
        </Button>

        <nav className="mt-5 space-y-5" aria-label="Primary">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-xs font-medium text-muted-foreground">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id && !selectedItem;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => go(item.id, after)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/30',
                          isActive
                            ? 'bg-accent font-medium text-accent-foreground'
                            : 'text-slate-600 hover:bg-accent/60 hover:text-foreground'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className={cn('size-4 shrink-0', isActive ? 'text-accent-foreground' : 'text-muted-foreground')} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge ? (
                          <span className="rounded-full bg-[#315D9B] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                            {item.badge}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-6">
          <p className="mb-1.5 px-3 text-xs font-medium text-muted-foreground">Campus hotspots</p>
          {zoneCounts.length === 0 ? (
            <p className="px-3 text-xs text-muted-foreground">Active listings by zone will show up here.</p>
          ) : (
            <ul className="space-y-0.5">
              {zoneCounts.map((z) => (
                <li key={z.name}>
                  <button
                    onClick={() => go('discover', after)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm text-slate-600 outline-none transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{z.name}</span>
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">{z.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="shrink-0 space-y-2 border-t p-3">
        <button
          onClick={() => go('admin', after)}
          className={cn(
            'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors',
            activeTab === 'admin' && !selectedItem
              ? 'bg-accent text-accent-foreground'
              : 'text-slate-500 hover:bg-accent/60 hover:text-foreground'
          )}
        >
          <Shield className="size-3.5" /> Admin console
          <span
            className={cn(
              'ml-auto rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase',
              session.isTestAccount ? 'bg-[#EDF3FA] text-[#315D9B]' : 'bg-[#EAF3EF] text-[#123D32]'
            )}
          >
            {session.isTestAccount ? 'Test' : 'Live'}
          </span>
        </button>

        <div className="flex items-center gap-3 px-1.5 pt-1">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {session.avatar}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium leading-tight">{session.name}</p>
            <p className="truncate text-xs text-muted-foreground">{session.email}</p>
          </div>
          <Button variant="ghost" size="icon" className="size-8" onClick={onLogout} aria-label="Sign out" title="Sign out">
            <LogOut />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* DESKTOP SIDEBAR */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card transition-transform duration-200 lg:block',
          sidebarOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'
        )}
      >
        {renderSidebar()}
      </aside>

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
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebar(() => setMobileMenuOpen(false))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn('min-w-0 transition-[padding] duration-200', sidebarOpen && 'lg:pl-64')}>
        {/* HEADER */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
          <Button variant="ghost" size="icon" aria-label="Toggle navigation" onClick={toggleSidebar}>
            <PanelLeft />
          </Button>
          <h1 className="truncate text-lg font-semibold">{pageTitle}</h1>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Search (Ctrl K)" title="Search (Ctrl/⌘ K)" onClick={() => setCommandOpen(true)}>
              <Search />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label={`Notifications${unreadNotifCount ? `, ${unreadNotifCount} unread` : ''}`}
              onClick={() => go('notifications')}
            >
              <Bell />
              {unreadNotifCount > 0 && (
                <span className="absolute right-2 top-2 size-2 rounded-full bg-[#315D9B] ring-2 ring-background" />
              )}
            </Button>
            <button
              onClick={() => go('profile')}
              aria-label="Open profile"
              className="ml-1 cursor-pointer rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {session.avatar}
                </AvatarFallback>
              </Avatar>
            </button>
          </div>
        </header>

      {/* MAIN CONTENT AREA */}
      <main className="pb-24 lg:pb-12">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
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
                    claims={claims}
                    notifications={notifications}
                    onOpenReport={openReportWizard}
                    onSelectItem={setSelectedItem}
                    onNavigate={setActiveTab}
                    onOpenNotification={openNotification}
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

                {(activeTab === 'activity' || activeTab === 'claims') && (
                  <MyActivityView
                    key={activeTab}
                    initialTab={activeTab === 'claims' ? 'claims' : 'lost'}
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
                    onOpenItem={(ref) => {
                      const it = items.find((i) => i.refCode === ref);
                      if (it) setSelectedItem(it);
                      else showToast(`Listing ${ref} is no longer available`);
                    }}
                    onRead={(id) =>
                      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)))
                    }
                  />
                )}

                {activeTab === 'notifications' && (
                  <NotificationsView
                    notifications={notifications}
                    onMarkAllRead={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                      showToast('All notifications marked read');
                    }}
                    onClickNotification={openNotification}
                    onNavigate={setActiveTab}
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
                    onNavigate={setActiveTab}
                    onSelectItem={setSelectedItem}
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
      </div>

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
const CLAIM_PROGRESS: Record<OwnershipClaim['status'], number> = {
  'Pending Review': 20,
  'Under Verification': 50,
  Approved: 80,
  'Successfully Recovered': 100,
  Rejected: 0,
};

const NOTIF_ICON: Record<AppNotification['category'], React.ElementType> = {
  'Potential Match': Sparkles,
  'New Claim': ShieldCheck,
  'Claim Approved': BadgeCheck,
  'Claim Rejected': AlertTriangle,
  'Item Recovered': PackageCheck,
  'New Message': MessageSquare,
  'Listing Update': FileText,
};

const overviewChartConfig = {
  reported: { label: 'Reported', color: '#315D9B' },
  recovered: { label: 'Recovered', color: '#123D32' },
} satisfies ChartConfig;

/** Daily report / recovery counts for the 14 days ending at the newest listing. */
function buildDailySeries(items: CampusItem[], days = 14) {
  const latest = items.reduce((max, i) => (i.date > max ? i.date : max), '');
  const todayKey = new Date().toISOString().slice(0, 10);
  const anchor = new Date(`${latest || todayKey}T00:00:00Z`);
  return Array.from({ length: days }, (_, idx) => {
    const d = new Date(anchor.getTime() - (days - 1 - idx) * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const sameDay = items.filter((i) => i.date === key);
    return {
      day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      reported: sameDay.length,
      recovered: sameDay.filter((i) => i.status === 'Recovered').length,
    };
  });
}

function claimBadgeClass(status: OwnershipClaim['status']) {
  switch (status) {
    case 'Approved':
    case 'Successfully Recovered':
      return 'border-transparent bg-emerald-100 text-emerald-800';
    case 'Rejected':
      return 'border-transparent bg-red-100 text-red-700';
    case 'Under Verification':
      return 'border-transparent bg-[#EDF3FA] text-[#315D9B]';
    default:
      return 'border-transparent bg-slate-100 text-slate-700';
  }
}

function OverviewView({
  session,
  items,
  matches,
  claims,
  notifications,
  onOpenReport,
  onSelectItem,
  onNavigate,
  onOpenNotification,
  onZoomImage,
}: {
  session: UserSession;
  items: CampusItem[];
  matches: PotentialMatch[];
  claims: OwnershipClaim[];
  notifications: AppNotification[];
  onOpenReport: (type: ItemType) => void;
  onSelectItem: (item: CampusItem) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenNotification: (n: AppNotification) => void;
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
          i.location.toLowerCase().includes(q) ||
          i.refCode.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, items]);

  const recoveredCount = items.filter((i) => i.status === 'Recovered').length;
  const activeItems = items.filter((i) => i.status !== 'Recovered');
  const lostActive = activeItems.filter((i) => i.type === 'lost').length;
  const foundActive = activeItems.filter((i) => i.type === 'found').length;
  const openClaims = claims.filter((c) => c.status === 'Pending Review' || c.status === 'Under Verification');
  const newMatches = matches.filter((m) => m.status === 'New').length;
  const recoveryRate = items.length ? Math.round((recoveredCount / items.length) * 100) : 0;

  const series = useMemo(() => buildDailySeries(items), [items]);
  const chartHasData = series.some((p) => p.reported > 0);

  const trackedClaims = useMemo(() => {
    const unresolved = (c: OwnershipClaim) => c.status === 'Pending Review' || c.status === 'Under Verification' || c.status === 'Approved';
    return [...claims].sort((a, b) => Number(unresolved(b)) - Number(unresolved(a))).slice(0, 3);
  }, [claims]);

  const stats = [
    {
      label: 'Active listings',
      value: activeItems.length,
      suffix: '',
      hint: `${lostActive} lost · ${foundActive} found`,
      icon: FileText,
      tab: 'discover' as NavTab,
    },
    {
      label: 'Claims to review',
      value: openClaims.length,
      suffix: '',
      hint: openClaims.length ? 'Waiting on verification' : 'Nothing pending',
      icon: ShieldCheck,
      tab: 'claims' as NavTab,
    },
    {
      label: 'AI potential matches',
      value: matches.length,
      suffix: '',
      hint: newMatches ? `${newMatches} new to review` : 'No new matches',
      icon: Sparkles,
      tab: 'discover' as NavTab,
    },
    {
      label: 'Recovery rate',
      value: recoveryRate,
      suffix: '%',
      hint: `${recoveredCount} of ${items.length} items returned`,
      icon: BarChart3,
      tab: 'activity' as NavTab,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Search + primary actions */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <div className="flex h-11 items-center rounded-md border border-input bg-background px-3 shadow-xs transition focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
              <Search className="mr-2.5 size-4 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by item, category, campus zone or reference ID…"
                aria-label="Search listings"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <AnimatePresence>
              {query.trim() && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-lg border bg-card shadow-xl"
                >
                  {instantMatches.length === 0 ? (
                    <div className="p-6 text-center text-sm text-muted-foreground">
                      No listings matching “{query}”.{' '}
                      <button
                        onClick={() => onOpenReport('lost')}
                        className="cursor-pointer font-semibold text-foreground underline"
                      >
                        Report it as lost
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {instantMatches.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => onSelectItem(item)}
                          className="flex w-full cursor-pointer items-center gap-3 p-3 text-left transition hover:bg-accent/60"
                        >
                          <Avatar className="size-11 rounded-md">
                            <AvatarImage src={item.imageUrl} alt={item.title} className="rounded-md" />
                            <AvatarFallback className="rounded-md text-xs">{item.category.slice(0, 2)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium">{item.title}</div>
                            <div className="mt-0.5 text-xs text-muted-foreground">
                              {item.location} · {item.date} · {item.refCode}
                            </div>
                          </div>
                          <Badge
                            className={
                              item.type === 'lost'
                                ? 'border-transparent bg-[#EAF3EF] text-[#123D32]'
                                : 'border-transparent bg-[#EDF3FA] text-[#315D9B]'
                            }
                          >
                            {item.type === 'lost' ? 'Lost' : 'Found'}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:flex">
            <Button size="lg" className="h-11 px-5" onClick={() => onOpenReport('lost')}>
              <Search /> I lost something
            </Button>
            <Button
              size="lg"
              className="h-11 bg-[#315D9B] px-5 text-white hover:bg-[#284e84]"
              onClick={() => onOpenReport('found')}
            >
              <PackageCheck /> I found something
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onNavigate(stat.tab)}
            className="cursor-pointer rounded-lg text-left outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <Card className="h-full transition hover:border-foreground/25">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <stat.icon aria-hidden className="size-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold tabular-nums">
                  <AnimatedNumber value={stat.value} />
                  {stat.suffix}
                </p>
                <p className="text-xs text-muted-foreground">{stat.hint}</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Reports vs recoveries</CardTitle>
          <CardDescription>
            Items reported on campus against items marked recovered, by listing date (last 14 days)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <ChartContainer config={overviewChartConfig} className="h-64 w-full">
              <AreaChart data={series} margin={{ left: 4, right: 4, top: 8 }} accessibilityLayer>
                <defs>
                  <linearGradient id="kfRecovered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-recovered)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--color-recovered)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" minTickGap={24} />
                <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                  dataKey="reported"
                  type="monotone"
                  stroke="var(--color-reported)"
                  strokeDasharray="4 4"
                  fill="none"
                  strokeWidth={2}
                />
                <Area
                  dataKey="recovered"
                  type="monotone"
                  stroke="var(--color-recovered)"
                  fill="url(#kfRecovered)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
            {!chartHasData && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-10">
                <p className="rounded-md bg-background/90 px-3 py-1.5 text-sm text-muted-foreground">
                  Your trend appears here once reports come in.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Claims + activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="space-y-1.5">
              <CardTitle className="text-lg">Claims & handovers</CardTitle>
              <CardDescription>Ownership verification, step by step</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('claims')}>
              View all
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {trackedClaims.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <ShieldCheck className="mx-auto mb-2 size-6 text-muted-foreground" />
                <p className="text-sm font-medium">No claims yet</p>
                <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
                  When someone claims a found item, or you claim one, the verification progress shows up here.
                </p>
              </div>
            ) : (
              trackedClaims.map((claim) => (
                <button
                  key={claim.id}
                  type="button"
                  onClick={() => onNavigate('claims')}
                  className="flex cursor-pointer flex-col gap-2 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-medium">{claim.itemTitle}</h3>
                    <Badge className={claimBadgeClass(claim.status)}>{claim.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {claim.isIncoming ? 'Claimed by' : 'Your claim as'} {claim.claimantName} · {claim.claimantRole}
                  </p>
                  <div className="flex items-center gap-3">
                    <Progress value={CLAIM_PROGRESS[claim.status]} aria-label={`${claim.itemTitle} verification progress`} />
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {CLAIM_PROGRESS[claim.status]}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <Avatar className="size-6">
                      <AvatarImage src={claim.itemImage} alt={claim.itemTitle} />
                      <AvatarFallback className="text-[10px]">
                        {claim.claimantName
                          .split(' ')
                          .map((p) => p[0])
                          .join('')
                          .slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">Submitted {claim.submittedDate}</span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
            <div className="space-y-1.5">
              <CardTitle className="text-lg">Recent activity</CardTitle>
              <CardDescription>Matches, claims and messages for you</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('notifications')}>
              View all
            </Button>
          </CardHeader>
          <CardContent>
            {notifications.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center">
                <Bell className="mx-auto mb-2 size-6 text-muted-foreground" />
                <p className="text-sm font-medium">All quiet</p>
                <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
                  You’ll be notified here when an AI match, claim or message needs you.
                </p>
              </div>
            ) : (
              <ol className="flex flex-col gap-4">
                {notifications.slice(0, 5).map((n) => {
                  const Icon = NOTIF_ICON[n.category];
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => onOpenNotification(n)}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                      >
                        <Avatar className="size-8">
                          {n.itemImage ? <AvatarImage src={n.itemImage} alt="" /> : null}
                          <AvatarFallback className="bg-[#EAF3EF] text-[#123D32]">
                            <Icon className="size-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm leading-snug">
                            <span className="font-medium">{n.title}</span>
                          </p>
                          <p className="line-clamp-1 text-xs text-muted-foreground">{n.description}</p>
                          <p className="text-xs text-muted-foreground/80">{n.timestamp}</p>
                        </div>
                        {!n.read && <span aria-label="Unread" className="mt-2 size-2 shrink-0 rounded-full bg-[#315D9B]" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI potential matches */}
      {matches.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-[#315D9B]" />
              <h2 className="text-lg font-semibold tracking-tight">AI-assisted potential matches</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('discover')}>
              Explore all
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {matches.slice(0, 2).map((m) => {
              const lost = items.find((i) => i.id === m.lostItemId);
              const found = items.find((i) => i.id === m.foundItemId);
              if (!lost || !found) return null;
              return (
                <Card key={m.id}>
                  <CardContent className="space-y-4 p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <Badge className="gap-1.5 border-transparent bg-[#EDF3FA] text-[#315D9B]">
                        <Sparkles className="size-3" /> {m.confidence}% similarity
                      </Badge>
                      <span className="text-xs text-muted-foreground">{lost.location}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { it: lost, tag: 'Lost', color: 'text-[#123D32]' },
                        { it: found, tag: 'Found', color: 'text-[#315D9B]' },
                      ].map(({ it, tag, color }) => (
                        <button
                          key={tag}
                          onClick={() => onSelectItem(it)}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-background p-2 text-left transition hover:bg-accent/50"
                        >
                          <Avatar className="size-12 rounded-md">
                            <AvatarImage src={it.imageUrl} alt={it.title} className="rounded-md" />
                            <AvatarFallback className="rounded-md text-xs">{tag[0]}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <span className={`text-[11px] font-semibold ${color}`}>{tag}</span>
                            <div className="truncate text-xs font-medium">{it.title}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">{m.reason}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Recently reported */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Recently reported</h2>
          {items.length > 0 && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => onNavigate('lost')}>
                All lost
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('found')}>
                All found
              </Button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="flex flex-col items-center p-10 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-lg bg-[#EAF3EF] text-[#123D32]">
                <Sparkles className="size-6" />
              </div>
              <h3 className="text-base font-semibold">No items reported yet</h3>
              <p className="mx-auto mb-5 mt-1 max-w-md text-sm text-muted-foreground">
                This workspace starts clean. Publish your first lost or found report and it will appear here with AI tagging.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button onClick={() => onOpenReport('lost')}>Report lost item</Button>
                <Button className="bg-[#315D9B] text-white hover:bg-[#284e84]" onClick={() => onOpenReport('found')}>
                  Report found item
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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

      {/* How it works */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How KithFind works</CardTitle>
          <CardDescription>From “where is it?” to back in your hands, without sharing your phone number</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Camera,
              title: 'Report with a photo',
              desc: 'Log a lost or found item in under a minute. AI suggests the category and tags, and you pin the campus zone.',
            },
            {
              icon: ShieldCheck,
              title: 'Verify ownership privately',
              desc: 'Claimants describe hidden marks only the owner knows. Contact details stay masked, chat stays in-app.',
            },
            {
              icon: QrCode,
              title: 'Hand over with a QR pass',
              desc: 'Approved claims get a QR handover pass for pickup at a safe campus spot or desk.',
            },
          ].map((s) => (
            <div key={s.title} className="flex gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#EAF3EF] text-[#123D32]">
                <s.icon className="size-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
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
  initialTab,
}: {
  initialTab?: 'lost' | 'found' | 'claims' | 'recovered' | 'saved';
  items: CampusItem[];
  claims: OwnershipClaim[];
  onSelectItem: (it: CampusItem) => void;
  onDeleteItem: (id: string) => void;
  onMarkRecovered: (id: string) => void;
  onUpdateClaimStatus: (id: string, status: OwnershipClaim['status']) => void;
  onOpenQrPass: (claim: OwnershipClaim) => void;
  onOpenReport: (type: ItemType) => void;
}) {
  const [tab, setTab] = useState<'lost' | 'found' | 'claims' | 'recovered' | 'saved'>(initialTab ?? 'claims');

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
function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'KF'
  );
}

function MessagesView({
  conversations,
  onSendMessage,
  onNavigate,
  onOpenItem,
  onRead,
}: {
  conversations: Conversation[];
  onSendMessage: (convId: string, text: string, safeSpot?: string) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenItem: (refCode: string) => void;
  onRead: (convId: string) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(conversations[0]?.id || '');
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [checks, setChecks] = useState<Record<string, boolean[]>>({});
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === selectedId) || conversations[0];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeConv?.id, activeConv?.messages.length]);

  useEffect(() => {
    if (activeConv && activeConv.unreadCount > 0) onRead(activeConv.id);
  }, [activeConv?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleConvs = conversations.filter((c) => {
    if (filter === 'unread' && c.unreadCount === 0) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.participantName.toLowerCase().includes(q) ||
      c.itemTitle.toLowerCase().includes(q) ||
      c.itemRef.toLowerCase().includes(q)
    );
  });
  const unreadThreads = conversations.filter((c) => c.unreadCount > 0).length;

  const CHECKLIST = [
    'Distinguishing details verified',
    'Safe campus spot agreed',
    'Campus ID and QR Handover Pass ready',
    'Item condition confirmed at handover',
  ];
  const checked = (activeConv && checks[activeConv.id]) || CHECKLIST.map(() => false);
  const toggleCheck = (idx: number) => {
    if (!activeConv) return;
    const next = [...checked];
    next[idx] = !next[idx];
    setChecks((prev) => ({ ...prev, [activeConv.id]: next }));
  };

  const SAFE_SPOTS = [
    { name: 'Main Library Help Desk', note: 'Staffed, CCTV, open until 8 PM' },
    { name: 'Gate 1 Security Office', note: 'Guard on duty 24/7' },
    { name: 'Cafeteria North Counter', note: 'Busy and well lit' },
  ];

  if (conversations.length === 0) {
    return (
      <Card className="border-dashed shadow-none">
        <CardContent className="flex flex-col items-center p-12 text-center">
          <MessageSquare className="mx-auto mb-3 size-10 text-[#315D9B]" />
          <h2 className="text-lg font-semibold">No private messages yet</h2>
          <p className="mx-auto mb-5 mt-1 max-w-md text-sm text-muted-foreground">
            When you contact a finder or review an ownership claim, private campus coordination threads appear here.
          </p>
          <Button onClick={() => onNavigate('discover')}>Browse campus listings</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid h-[calc(100svh-10rem)] min-h-[520px] overflow-hidden rounded-lg border bg-card shadow-sm lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_320px]">
      {/* Thread list */}
      <div className={cn('min-h-0 flex-col border-r', chatOpen ? 'hidden lg:flex' : 'flex')}>
        <div className="space-y-3 border-b p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Campus handoff threads</h2>
            {unreadThreads > 0 && (
              <Badge className="border-transparent bg-[#315D9B] text-white">{unreadThreads} new</Badge>
            )}
          </div>
          <div className="flex h-9 items-center rounded-md border border-input bg-background px-2.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
            <Search className="mr-2 size-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search person, item or ref…"
              aria-label="Search conversations"
              className="w-full bg-transparent text-xs outline-none placeholder:text-muted-foreground/70"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'unread'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  filter === f
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                {f === 'all' ? `All (${conversations.length})` : `Unread (${unreadThreads})`}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 divide-y overflow-y-auto">
          {visibleConvs.length === 0 ? (
            <p className="p-6 text-center text-xs text-muted-foreground">No conversations match.</p>
          ) : (
            visibleConvs.map((conv) => {
              const last = conv.messages[conv.messages.length - 1];
              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setSelectedId(conv.id);
                    setChatOpen(true);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-3 p-3.5 text-left transition-colors',
                    activeConv?.id === conv.id ? 'bg-accent/70' : 'hover:bg-accent/40'
                  )}
                >
                  <Avatar className="size-11 rounded-md">
                    <AvatarImage src={conv.itemImage} alt={conv.itemTitle} className="rounded-md" />
                    <AvatarFallback className="rounded-md text-xs">{getInitials(conv.participantName)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('truncate text-sm', conv.unreadCount ? 'font-semibold' : 'font-medium')}>
                        {conv.participantName}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{conv.lastTimestamp}</span>
                    </div>
                    <div className="truncate text-[11px] font-medium text-[#315D9B]">{conv.itemTitle}</div>
                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted-foreground">{last?.text}</span>
                      {conv.unreadCount > 0 && (
                        <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-[#315D9B] text-[10px] font-semibold text-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat pane */}
      {activeConv && (
        <div className={cn('min-h-0 min-w-0 flex-col xl:border-r', chatOpen ? 'flex' : 'hidden lg:flex')}>
          <div className="flex items-center gap-3 border-b bg-background/60 px-4 py-3">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 lg:hidden"
              aria-label="Back to conversations"
              onClick={() => setChatOpen(false)}
            >
              <ArrowLeft />
            </Button>
            <Avatar className="size-10">
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                {getInitials(activeConv.participantName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{activeConv.participantName}</div>
              <div className="truncate text-xs text-muted-foreground">
                {activeConv.participantRole} · {activeConv.itemTitle} ({activeConv.itemRef})
              </div>
            </div>
            <Button variant="outline" size="sm" className="hidden sm:inline-flex xl:hidden" onClick={() => onOpenItem(activeConv.itemRef)}>
              View listing
            </Button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
            <p className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3" /> Private thread · phone numbers and personal emails stay hidden
            </p>
            {activeConv.messages.map((m) => (
              <div
                key={m.id}
                className={cn('flex max-w-[85%] flex-col sm:max-w-[75%]', m.sender === 'me' ? 'ml-auto items-end' : 'items-start')}
              >
                <div
                  className={cn(
                    'rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                    m.sender === 'me' ? 'rounded-br-md bg-[#123D32] text-white' : 'rounded-bl-md bg-slate-100 text-slate-800'
                  )}
                >
                  {m.text}
                </div>
                {m.safeSpot && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#EDF3FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#315D9B]">
                    <MapPin className="size-3" /> Safe spot: {m.safeSpot}
                  </span>
                )}
                <span className="mt-1 text-[11px] text-muted-foreground">{m.timestamp}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 border-t p-3.5">
            <div className="flex flex-wrap gap-1.5 xl:hidden">
              {SAFE_SPOTS.map((spot) => (
                <button
                  key={spot.name}
                  type="button"
                  onClick={() => onSendMessage(activeConv.id, `Let's meet at ${spot.name} for safe verification.`, spot.name)}
                  className="cursor-pointer rounded-full bg-[#EDF3FA] px-2.5 py-1 text-[11px] font-semibold text-[#315D9B] transition hover:bg-[#315D9B] hover:text-white"
                >
                  + Suggest {spot.name}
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
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message…"
                aria-label="Message"
              />
              <Button type="submit" className="shrink-0">
                <Send /> Send
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Details rail (wide screens) */}
      {activeConv && (
        <aside className="hidden min-h-0 flex-col gap-5 overflow-y-auto bg-background/40 p-4 xl:flex">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">About this item</p>
            <div className="overflow-hidden rounded-lg border bg-card">
              <img src={activeConv.itemImage} alt={activeConv.itemTitle} className="h-28 w-full object-cover" />
              <div className="space-y-2 p-3">
                <div>
                  <p className="text-sm font-semibold leading-snug">{activeConv.itemTitle}</p>
                  <p className="text-xs text-muted-foreground">Ref {activeConv.itemRef}</p>
                </div>
                <Button variant="outline" size="sm" className="w-full" onClick={() => onOpenItem(activeConv.itemRef)}>
                  View listing
                </Button>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Handover checklist</p>
              <span className="text-xs tabular-nums text-muted-foreground">
                {checked.filter(Boolean).length}/{CHECKLIST.length}
              </span>
            </div>
            <Progress value={(checked.filter(Boolean).length / CHECKLIST.length) * 100} className="mb-3" aria-label="Handover checklist progress" />
            <ul className="space-y-2">
              {CHECKLIST.map((label, idx) => (
                <li key={label}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-snug">
                    <Checkbox checked={checked[idx]} onCheckedChange={() => toggleCheck(idx)} className="mt-0.5" />
                    <span className={cn(checked[idx] && 'text-muted-foreground line-through')}>{label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Suggest a safe spot</p>
            <div className="space-y-1.5">
              {SAFE_SPOTS.map((spot) => (
                <button
                  key={spot.name}
                  onClick={() => onSendMessage(activeConv.id, `Let's meet at ${spot.name} for safe verification.`, spot.name)}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-md border bg-card p-2.5 text-left transition hover:border-[#315D9B]/50 hover:bg-[#EDF3FA]/50"
                >
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-[#315D9B]" />
                  <span>
                    <span className="block text-xs font-medium">{spot.name}</span>
                    <span className="block text-[11px] text-muted-foreground">{spot.note}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="rounded-lg bg-[#EAF3EF] p-3 text-xs leading-relaxed text-[#123D32]">
            Only hand over an item after the claimant’s details match. Never share OTPs, bank details or your phone number in chat.
          </p>
        </aside>
      )}
    </div>
  );
}

/* ============================================================================
   10. NOTIFICATIONS VIEW
============================================================================ */
type NotifFilter = 'all' | 'unread' | 'matches' | 'claims' | 'messages' | 'listings';

const CLAIM_CATEGORIES: AppNotification['category'][] = ['New Claim', 'Claim Approved', 'Claim Rejected', 'Item Recovered'];

const NOTIF_FILTERS: { id: NotifFilter; label: string; test: (n: AppNotification) => boolean }[] = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'unread', label: 'Unread', test: (n) => !n.read },
  { id: 'matches', label: 'AI matches', test: (n) => n.category === 'Potential Match' },
  { id: 'claims', label: 'Claims & handovers', test: (n) => CLAIM_CATEGORIES.includes(n.category) },
  { id: 'messages', label: 'Messages', test: (n) => n.category === 'New Message' },
  { id: 'listings', label: 'Listings', test: (n) => n.category === 'Listing Update' },
];

function NotificationsView({
  notifications,
  onMarkAllRead,
  onClickNotification,
  onNavigate,
}: {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onClickNotification: (n: AppNotification) => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const [filter, setFilter] = useState<NotifFilter>('all');
  const active = NOTIF_FILTERS.find((f) => f.id === filter) ?? NOTIF_FILTERS[0];
  const shown = notifications.filter(active.test);
  const fresh = shown.filter((n) => !n.read);
  const earlier = shown.filter((n) => n.read);
  const unreadTotal = notifications.filter((n) => !n.read).length;

  const renderRow = (n: AppNotification) => {
    const Icon = NOTIF_ICON[n.category];
    return (
      <li key={n.id}>
        <button
          onClick={() => onClickNotification(n)}
          className={cn(
            'flex w-full cursor-pointer items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-accent/50 sm:px-5',
            !n.read && 'bg-[#EDF3FA]/50'
          )}
        >
          <Avatar className="size-11 rounded-md">
            {n.itemImage ? <AvatarImage src={n.itemImage} alt="" className="rounded-md" /> : null}
            <AvatarFallback className="rounded-md bg-[#EAF3EF] text-[#123D32]">
              <Icon className="size-4" />
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#315D9B]">
                <Icon className="size-3" /> {n.category}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">{n.timestamp}</span>
            </div>
            <div className="mt-0.5 text-sm font-semibold">{n.title}</div>
            <p className="line-clamp-2 text-xs text-muted-foreground">{n.description}</p>
          </div>
          {!n.read && <span aria-label="Unread" className="size-2.5 shrink-0 rounded-full bg-[#315D9B]" />}
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">AI match alerts, ownership claims, and handoff updates</p>
        </div>
        {notifications.length > 0 && (
          <Button variant="outline" onClick={onMarkAllRead} disabled={unreadTotal === 0}>
            <CheckCircle2 /> Mark all read
          </Button>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter notifications">
            {NOTIF_FILTERS.map((f) => {
              const count = notifications.filter(f.test).length;
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                    filter === f.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'bg-card text-muted-foreground hover:text-foreground'
                  )}
                >
                  {f.label} <span className="ml-1 tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {notifications.length === 0 ? (
            <Card className="border-dashed shadow-none">
              <CardContent className="flex flex-col items-center p-12 text-center">
                <Bell className="mx-auto mb-2 size-8 text-muted-foreground" />
                <h3 className="text-base font-semibold">You’re all caught up</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Alerts for AI matches and ownership claims will appear here automatically.
                </p>
              </CardContent>
            </Card>
          ) : shown.length === 0 ? (
            <Card className="border-dashed shadow-none">
              <CardContent className="p-10 text-center text-sm text-muted-foreground">
                Nothing in “{active.label}” right now.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {fresh.length > 0 && (
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b px-5 py-3">
                    <h2 className="text-sm font-semibold">New</h2>
                    <span className="text-xs text-muted-foreground">{fresh.length} unread</span>
                  </div>
                  <ul className="divide-y">{fresh.map(renderRow)}</ul>
                </Card>
              )}
              {earlier.length > 0 && (
                <Card className="overflow-hidden">
                  <div className="border-b px-5 py-3">
                    <h2 className="text-sm font-semibold">Earlier</h2>
                  </div>
                  <ul className="divide-y">{earlier.map(renderRow)}</ul>
                </Card>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Inbox summary</CardTitle>
              <CardDescription>
                {unreadTotal === 0 ? 'Everything is read.' : `${unreadTotal} of ${notifications.length} still need a look`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {NOTIF_FILTERS.filter((f) => !['all', 'unread'].includes(f.id)).map((f) => {
                const count = notifications.filter(f.test).length;
                const pct = notifications.length ? (count / notifications.length) * 100 : 0;
                return (
                  <div key={f.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{f.label}</span>
                      <span className="tabular-nums text-muted-foreground">{count}</span>
                    </div>
                    <Progress value={pct} aria-label={`${f.label} share of notifications`} />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Jump to</CardTitle>
              <CardDescription>The places these alerts usually lead</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              <Button variant="outline" className="justify-start" onClick={() => onNavigate('claims')}>
                <BadgeCheck /> Review claims & handovers
              </Button>
              <Button variant="outline" className="justify-start" onClick={() => onNavigate('discover')}>
                <Sparkles /> See AI matches
              </Button>
              <Button variant="outline" className="justify-start" onClick={() => onNavigate('messages')}>
                <MessageSquare /> Open messages
              </Button>
              <Button variant="ghost" className="justify-start text-muted-foreground" onClick={() => onNavigate('profile')}>
                <Settings2 /> Manage alert preferences
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   11. PROFILE VIEW
============================================================================ */
interface ProfilePrefs {
  maskEmail: boolean;
  firstNameOnly: boolean;
  allowMessages: boolean;
  matchAlerts: boolean;
  claimAlerts: boolean;
  messageAlerts: boolean;
  weeklyDigest: boolean;
}

const DEFAULT_PREFS: ProfilePrefs = {
  maskEmail: true,
  firstNameOnly: true,
  allowMessages: true,
  matchAlerts: true,
  claimAlerts: true,
  messageAlerts: true,
  weeklyDigest: false,
};

function PrefRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium leading-tight">{title}</p>
        {desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
    </div>
  );
}

function ProfileView({
  session,
  items,
  claims,
  onUpdateSession,
  onLogout,
  showToast,
  onNavigate,
  onSelectItem,
}: {
  session: UserSession;
  items: CampusItem[];
  claims: OwnershipClaim[];
  onUpdateSession: (s: UserSession) => void;
  onLogout: () => void;
  showToast: (m: string) => void;
  onNavigate: (tab: NavTab) => void;
  onSelectItem: (item: CampusItem) => void;
}) {
  const prefsKey = `kithfind_prefs_${session.id}_v1`;
  const [name, setName] = useState(session.name);
  const [department, setDepartment] = useState(session.department);
  const [role, setRole] = useState<CampusRole>(session.role);
  const [prefs, setPrefs] = useState<ProfilePrefs>(() => {
    try {
      const raw = localStorage.getItem(prefsKey);
      if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return DEFAULT_PREFS;
  });
  const setPref = (key: keyof ProfilePrefs) => (v: boolean) => setPrefs((p) => ({ ...p, [key]: v }));

  const myItems = items.filter((i) => i.isMine);
  const recovered = myItems.filter((i) => i.status === 'Recovered').length;
  const openClaims = claims.filter((c) => c.status === 'Pending Review' || c.status === 'Under Verification').length;
  const savedCount = items.filter((i) => i.isSaved).length;
  const dirty = name !== session.name || department !== session.department || role !== session.role;

  const stats = [
    { label: 'My reports', value: myItems.length, hint: `${myItems.filter((i) => i.type === 'lost').length} lost · ${myItems.filter((i) => i.type === 'found').length} found`, icon: FileText, tab: 'activity' as NavTab },
    { label: 'Open claims', value: openClaims, hint: `${claims.length} total`, icon: ShieldCheck, tab: 'claims' as NavTab },
    { label: 'Recovered', value: recovered, hint: 'Items returned to owners', icon: PackageCheck, tab: 'activity' as NavTab },
    { label: 'Saved items', value: savedCount, hint: 'Bookmarked listings', icon: BadgeCheck, tab: 'discover' as NavTab },
  ];

  const save = () => {
    onUpdateSession({ ...session, name: name.trim() || session.name, department: department.trim() || session.department, role, avatar: getInitials(name.trim() || session.name) });
    try {
      localStorage.setItem(prefsKey, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
    showToast('Profile and preferences saved');
  };

  return (
    <div className="space-y-6">
      {/* Identity banner */}
      <Card className="overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-[#123D32] via-[#1C5948] to-[#315D9B]" />
        <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar className="-mt-10 size-20 shrink-0 rounded-xl border-4 border-card shadow-sm">
              <AvatarFallback className="rounded-lg bg-primary text-2xl font-semibold text-primary-foreground">
                {session.avatar}
              </AvatarFallback>
            </Avatar>
            <div className="pt-1 sm:pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight">{session.name}</h1>
                <Badge className="border-transparent bg-[#EAF3EF] text-[#123D32]">{session.role}</Badge>
                <Badge variant="outline" className={session.isTestAccount ? 'text-[#315D9B]' : 'text-[#123D32]'}>
                  {session.isTestAccount ? 'QA sandbox' : 'Live workspace'}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {session.department} · Campus ID {session.campusId}
              </p>
              <p className="text-xs text-muted-foreground">
                {session.email} · Member since {session.joinedDate}
              </p>
            </div>
          </div>
          <div className="flex gap-2 sm:pt-3">
            <Button variant="outline" onClick={() => onNavigate('activity')}>
              <FileText /> My reports
            </Button>
            <Button variant="outline" className="hover:bg-red-50 hover:text-red-600" onClick={onLogout}>
              <LogOut /> Sign out
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onNavigate(s.tab)}
            className="cursor-pointer rounded-lg text-left outline-none transition focus-visible:ring-[3px] focus-visible:ring-ring/30"
          >
            <Card className="h-full transition hover:border-foreground/25">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{s.label}</CardTitle>
                <s.icon aria-hidden className="size-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold tabular-nums">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.hint}</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account details</CardTitle>
              <CardDescription>How you appear to other students, faculty and staff</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="pf-name" className="text-xs font-medium uppercase text-muted-foreground">Display name</label>
                  <Input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pf-dept" className="text-xs font-medium uppercase text-muted-foreground">Department</label>
                  <Input id="pf-dept" value={department} onChange={(e) => setDepartment(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pf-email" className="text-xs font-medium uppercase text-muted-foreground">University email</label>
                  <Input id="pf-email" value={session.email} readOnly className="bg-muted/50 text-muted-foreground" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pf-id" className="text-xs font-medium uppercase text-muted-foreground">Campus ID</label>
                  <Input id="pf-id" value={session.campusId} readOnly className="bg-muted/50 text-muted-foreground" />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium uppercase text-muted-foreground">I am a</span>
                <div role="radiogroup" aria-label="University role" className="grid max-w-md grid-cols-3 gap-2">
                  {(['Student', 'Faculty', 'Staff'] as CampusRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      role="radio"
                      aria-checked={role === r}
                      onClick={() => setRole(r)}
                      className={cn(
                        'h-10 cursor-pointer rounded-md border text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25',
                        role === r
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-input bg-background text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button onClick={save}>Save changes</Button>
                {dirty && <span className="text-xs text-muted-foreground">You have unsaved changes</span>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div className="space-y-1.5">
                <CardTitle className="text-lg">My recent reports</CardTitle>
                <CardDescription>The last items you logged on campus</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('activity')}>
                View all
              </Button>
            </CardHeader>
            <CardContent>
              {myItems.length === 0 ? (
                <div className="rounded-lg border border-dashed p-8 text-center">
                  <FileText className="mx-auto mb-2 size-6 text-muted-foreground" />
                  <p className="text-sm font-medium">No reports yet</p>
                  <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
                    Items you report as lost or found will be listed here.
                  </p>
                  <Button className="mt-4" size="sm" onClick={() => onNavigate('report')}>
                    <PlusCircle /> Report an item
                  </Button>
                </div>
              ) : (
                <ul className="divide-y">
                  {myItems.slice(0, 4).map((it) => (
                    <li key={it.id}>
                      <button
                        onClick={() => onSelectItem(it)}
                        className="flex w-full cursor-pointer items-center gap-3 py-3 text-left transition-colors hover:bg-accent/40"
                      >
                        <Avatar className="size-11 rounded-md">
                          <AvatarImage src={it.imageUrl} alt={it.title} className="rounded-md" />
                          <AvatarFallback className="rounded-md text-xs">{it.category.slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{it.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {it.location} · {it.date} · {it.refCode}
                          </p>
                        </div>
                        <Badge
                          className={
                            it.type === 'lost'
                              ? 'border-transparent bg-[#EAF3EF] text-[#123D32]'
                              : 'border-transparent bg-[#EDF3FA] text-[#315D9B]'
                          }
                        >
                          {it.type === 'lost' ? 'Lost' : 'Found'}
                        </Badge>
                        <Badge variant="outline">{it.status}</Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Privacy & safety</CardTitle>
              <CardDescription>Control what others can see</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <PrefRow
                title="Mask personal email"
                desc="Hidden until an ownership claim is approved"
                checked={prefs.maskEmail}
                onChange={setPref('maskEmail')}
              />
              <PrefRow
                title="Show first name only"
                desc="On public lost and found listings"
                checked={prefs.firstNameOnly}
                onChange={setPref('firstNameOnly')}
              />
              <PrefRow
                title="Allow in-app messages"
                desc="Finders and claimants can contact you privately"
                checked={prefs.allowMessages}
                onChange={setPref('allowMessages')}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notification preferences</CardTitle>
              <CardDescription>Choose what reaches your inbox</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <PrefRow title="Instant AI smart-match alerts" checked={prefs.matchAlerts} onChange={setPref('matchAlerts')} />
              <PrefRow title="Claim and handover updates" checked={prefs.claimAlerts} onChange={setPref('claimAlerts')} />
              <PrefRow title="New message alerts" checked={prefs.messageAlerts} onChange={setPref('messageAlerts')} />
              <PrefRow title="Weekly campus digest" desc="A Monday summary of new listings" checked={prefs.weeklyDigest} onChange={setPref('weeklyDigest')} />
              <Button variant="outline" className="w-full" onClick={save}>
                Save preferences
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-[#EAF3EF]/60">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="size-4 text-[#123D32]" /> Safe handover tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-700">
                <li>Meet at a staffed campus desk, such as the library or Gate 1 security office.</li>
                <li>Bring your campus ID and QR Handover Pass.</li>
                <li>Keep your phone number and personal email out of chats.</li>
                <li>Report any pressure to hand over items early.</li>
              </ul>
            </CardContent>
          </Card>
        </div>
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
