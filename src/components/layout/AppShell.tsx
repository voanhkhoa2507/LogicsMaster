'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Map,
  BookOpen,
  Award,
  FlaskConical,
  Briefcase,
  ClipboardCheck,
  Calculator,
  BarChart3,
  MessageSquare,
  Bot,
  Settings,
  ShieldAlert,
  Menu,
  X,
  Flame,
  Zap,
  Globe,
  Sun,
  Moon,
  LogOut,
  Anchor,
  Search,
  CornerDownLeft,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { logoutUser } from '@/lib/client-store';
import {
  STATIC_LABS,
  STATIC_CASES,
  STATIC_LESSONS,
  STATIC_ROADMAPS,
  STATIC_EXAMS,
} from '@/lib/curriculum';
import { cn, computeLevelFromXp } from '@/lib/utils';

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: 'LEARNER' | 'INSTRUCTOR' | 'ADMIN';
  xp: number;
  streakDays: number;
  selectedRoadmapSlug?: string | null;
}

const NAV_GROUPS = [
  {
    id: 'overview',
    labelVi: 'Điều hành',
    labelEn: 'Overview',
    items: [
      { href: '/dashboard', vi: 'Control Tower', en: 'Control Tower', icon: LayoutDashboard },
      { href: '/analytics', vi: 'Năng lực & Portfolio', en: 'Analytics & Portfolio', icon: BarChart3 },
    ],
  },
  {
    id: 'learning',
    labelVi: 'Học thuật',
    labelEn: 'Learning',
    items: [
      { href: '/roadmaps', vi: 'Lộ trình Nghề nghiệp', en: 'Learning Roadmaps', icon: Map },
      { href: '/courses', vi: 'Giáo trình & Học tập', en: 'Courses & Lessons', icon: BookOpen },
      { href: '/certifications', vi: 'Trung tâm Chứng chỉ', en: 'Certification Center', icon: Award },
    ],
  },
  {
    id: 'simulation',
    labelVi: 'Mô phỏng & Khảo thí',
    labelEn: 'Simulation & Exams',
    items: [
      { href: '/labs', vi: 'Phòng Lab Mô phỏng', en: 'Simulation Labs', icon: FlaskConical },
      { href: '/cases', vi: 'Case Study Tình huống', en: 'Case Studies', icon: Briefcase },
      { href: '/exams', vi: 'Trung tâm Thi thử', en: 'Exam Center', icon: ClipboardCheck },
    ],
  },
  {
    id: 'tools',
    labelVi: 'Tiện ích & Cộng đồng',
    labelEn: 'Tools & Community',
    items: [
      { href: '/tools', vi: 'Công cụ Tính cước', en: 'Calculators', icon: Calculator },
      { href: '/assistant', vi: 'Trợ lý LogiAI', en: 'LogiAI Assistant', icon: Bot },
      { href: '/community', vi: 'Cộng đồng Học thuật', en: 'Community', icon: MessageSquare },
      { href: '/profile', vi: 'Hồ sơ & Cài đặt', en: 'Profile & Settings', icon: Settings },
    ],
  },
];

interface QuickJumpItem {
  href: string;
  title: string;
  meta: string;
  type: 'LAB' | 'CASE' | 'LESSON' | 'ROADMAP' | 'EXAM' | 'TOOL';
}

export function AppShell({
  user,
  children,
  fullBleed = false,
  pageTitle,
}: {
  user: NavUser | null;
  children: React.ReactNode;
  fullBleed?: boolean;
  pageTitle?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, toggleLang, theme, toggleTheme, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  const lvl = computeLevelFromXp(user?.xp ?? 0);

  const quickIndex = useMemo<QuickJumpItem[]>(() => {
    const items: QuickJumpItem[] = [
      { href: '/labs/enterprise-3pl-capstone-lab', title: 'Enterprise 3PL Control Tower (Capstone)', meta: 'LAB-CAP-01', type: 'LAB' },
      { href: '/tools', title: 'CBM, Air CW, Container, Landed Cost Calculators', meta: 'TOOLS', type: 'TOOL' },
    ];
    for (const l of STATIC_LABS) {
      if (l.slug === 'enterprise-3pl-capstone-lab') continue;
      items.push({ href: `/labs/${l.slug}`, title: l.titleVi, meta: l.code, type: 'LAB' });
    }
    for (const c of STATIC_CASES) {
      items.push({ href: `/cases/${c.slug}`, title: c.titleVi, meta: c.code, type: 'CASE' });
    }
    for (const r of STATIC_ROADMAPS) {
      items.push({ href: `/roadmaps/${r.slug}`, title: r.titleVi, meta: r.category, type: 'ROADMAP' });
    }
    for (const ls of STATIC_LESSONS) {
      items.push({ href: `/lessons/${ls.slug}`, title: ls.titleVi, meta: ls.blueprintCode || ls.courseDomain, type: 'LESSON' });
    }
    for (const ex of STATIC_EXAMS) {
      items.push({ href: `/exams/${ex.slug}`, title: ex.titleVi, meta: ex.examType, type: 'EXAM' });
    }
    return items;
  }, []);

  const filteredQuick = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return quickIndex.slice(0, 12);
    return quickIndex
      .filter(
        (x) =>
          x.title.toLowerCase().includes(q) ||
          x.meta.toLowerCase().includes(q) ||
          x.type.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [cmdQuery, quickIndex]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function handleLogout() {
    await logoutUser();
    router.push('/');
  }

  const typeBadge: Record<QuickJumpItem['type'], string> = {
    LAB: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    CASE: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    LESSON: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    ROADMAP: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
    EXAM: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    TOOL: 'bg-petrol-500/15 text-petrol-700 dark:text-petrol-300 border-petrol-500/30',
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0a1628] text-slate-200 border-r border-slate-800/80">
      {/* Brand Header */}
      <Link
        href="/"
        className="flex items-center gap-2.5 px-4 h-14 border-b border-slate-800/80 hover:bg-white/[0.03] transition shrink-0"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-petrol-600 text-white shrink-0">
          <Anchor className="h-4 w-4" />
        </div>
        <div className="leading-tight min-w-0">
          <div className="text-sm font-bold tracking-tight text-white">
            Logi<span className="text-petrol-400">Master</span>
          </div>
          <div className="font-mono text-[9px] font-medium uppercase tracking-widest text-slate-400">
            Control Tower LMS
          </div>
        </div>
      </Link>

      {/* Quick Search Trigger */}
      <div className="px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="flex w-full items-center justify-between gap-2 rounded-md border border-slate-700/80 bg-[#0f1f36] px-2.5 py-1.5 text-xs text-slate-400 hover:border-petrol-500/60 hover:text-slate-200 transition"
        >
          <span className="flex items-center gap-1.5 truncate">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span>{t('Tìm nhanh bài, Lab...', 'Quick jump...')}</span>
          </span>
          <kbd className="font-mono text-[10px] rounded border border-slate-700 bg-slate-800/80 px-1 py-0.5 text-slate-400">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.id}>
            <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-500">
              {t(group.labelVi, group.labelEn)}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href + '/')) ||
                  (item.href === '/courses' && pathname.startsWith('/lessons/'));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition',
                      active
                        ? 'bg-petrol-600/20 text-petrol-300'
                        : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-petrol-400" />
                    )}
                    <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-petrol-400' : 'text-slate-400')} />
                    <span className="truncate">{t(item.vi, item.en)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {(user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && (
          <div className="pt-2 border-t border-slate-800/80">
            <div className="px-2.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-400/90">
              {user.role === 'ADMIN' ? 'Administration' : 'Instructor'}
            </div>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition',
                pathname.startsWith('/admin')
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-amber-300/85 hover:bg-white/[0.05] hover:text-amber-200'
              )}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{t('Quản trị & CMS', 'Admin & CMS')}</span>
            </Link>
          </div>
        )}
      </nav>

      {/* Bottom Account Rail */}
      <div className="p-3 border-t border-slate-800/80 bg-[#071120] shrink-0">
        {user ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-petrol-600/30 border border-petrol-500/40 font-mono text-xs font-bold text-petrol-200 shrink-0">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-white">{user.name}</div>
                <div className="truncate font-mono text-[10px] text-petrol-300">
                  Lv.{lvl.level} · {user.xp} XP
                </div>
              </div>
            </div>
            <div className="h-1 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-petrol-400 rounded-full transition-all"
                style={{ width: `${lvl.progressPct}%` }}
              />
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-700/80 bg-[#0c1a2e] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t('Đăng xuất', 'Sign Out')}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <Link href="/login" className="btn-primary w-full py-1.5 text-xs">
              {t('Đăng nhập', 'Sign In')}
            </Link>
            <Link
              href="/register"
              className="text-center text-[11px] text-slate-400 hover:text-petrol-300 transition"
            >
              {t('Tạo tài khoản miễn phí', 'Create free account')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f7f4] dark:bg-[#060d17]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[84vw] h-full">
            <button
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-2 top-3 z-20 rounded-md p-1 text-slate-300 hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Hairline Operational Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#dce2ea] bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#0c1726]/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-md p-1.5 text-navy-800 hover:bg-[#eff2f5] lg:hidden dark:text-slate-200 dark:hover:bg-[#112035]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="hidden sm:inline-block h-2 w-2 rounded-full bg-petrol-600 shrink-0" />
              <div className="truncate text-[13px] font-semibold text-navy-900 dark:text-white">
                {pageTitle ||
                  t(
                    'LogiMaster · Trung tâm Điều hành & Đào tạo Logistics',
                    'LogiMaster · Logistics Control Tower & Academy'
                  )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex lg:hidden items-center gap-1.5 rounded-md border border-[#dce2ea] bg-[#eff2f5] px-2.5 py-1 text-xs text-slate-600 hover:border-petrol-500/50 dark:border-slate-700 dark:bg-[#112035] dark:text-slate-300"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{t('Tìm nhanh', 'Search')}</span>
              <kbd className="font-mono text-[10px] rounded border border-slate-300 bg-white px-1 dark:border-slate-600 dark:bg-[#0c1726]">
                Ctrl+K
              </kbd>
            </button>

            {user && (
              <>
                <span className="hidden sm:inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-1 font-mono text-[11px] font-semibold text-amber-800 tabular-nums dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-300">
                  <Flame className="h-3 w-3" />
                  {user.streakDays}d
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded border border-petrol-200 bg-petrol-50 px-2 py-1 font-mono text-[11px] font-semibold text-petrol-800 tabular-nums dark:border-petrol-700/40 dark:bg-petrol-900/25 dark:text-petrol-300">
                  <Zap className="h-3 w-3" />
                  {user.xp}
                </span>
              </>
            )}

            <button
              onClick={toggleLang}
              title={t('Chuyển đổi Tiếng Việt / English', 'Switch VI / EN')}
              className="inline-flex items-center gap-1 rounded-md border border-[#dce2ea] bg-white px-2 py-1 font-mono text-[11px] font-semibold text-navy-900 hover:bg-[#eff2f5] dark:border-slate-700 dark:bg-[#112035] dark:text-slate-100 transition"
            >
              <Globe className="h-3.5 w-3.5 text-petrol-600 dark:text-petrol-400" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <button
              onClick={toggleTheme}
              title={t('Chuyển giao diện Sáng / Tối', 'Toggle Light / Dark theme')}
              className="inline-flex items-center justify-center rounded-md border border-[#dce2ea] bg-white p-1.5 text-navy-800 hover:bg-[#eff2f5] dark:border-slate-700 dark:bg-[#112035] dark:text-slate-200 transition"
            >
              {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className={cn('flex-1', fullBleed ? 'p-3 sm:p-4' : 'mx-auto w-full max-w-[1400px] p-4 sm:p-6')}>
          {children}
        </main>
      </div>

      {/* Ctrl+K Command Palette */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <div className="fixed inset-0 bg-[#060d17]/60 backdrop-blur-xs" onClick={() => setCmdOpen(false)} />
          <div className="relative z-10 w-full max-w-xl rounded-lg border border-[#dce2ea] bg-white shadow-elevated overflow-hidden dark:border-slate-700 dark:bg-[#0c1726]">
            <div className="flex items-center gap-2.5 border-b border-[#dce2ea] px-4 py-3 dark:border-slate-800">
              <Search className="h-4 w-4 text-petrol-600 shrink-0" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder={t(
                  'Nhập mã Lab, Case, bài học, lộ trình hoặc chứng chỉ (VD: LAB-SEA-01, Blank Sailing)...',
                  'Search labs, cases, lessons, roadmaps...'
                )}
                className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="font-mono text-[10px] rounded border border-slate-200 px-1.5 py-0.5 text-slate-500 dark:border-slate-700"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
              {filteredQuick.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">Không tìm thấy mục phù hợp.</div>
              ) : (
                filteredQuick.map((item) => (
                  <button
                    key={item.href + item.title}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      setCmdQuery('');
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs hover:bg-[#eff2f5] dark:hover:bg-[#112035] transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={cn('status-pill font-mono text-[10px] shrink-0', typeBadge[item.type])}>
                        {item.type}
                      </span>
                      <span className="truncate font-medium text-navy-900 dark:text-slate-100">{item.title}</span>
                    </div>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400 shrink-0">
                      {item.meta}
                      <CornerDownLeft className="h-3 w-3" />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
