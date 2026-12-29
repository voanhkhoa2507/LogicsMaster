'use client';

import React, { useState } from 'react';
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
  Ship,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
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

const MENU_ITEMS = [
  { href: '/dashboard', vi: 'Dashboard', en: 'Dashboard', icon: LayoutDashboard },
  { href: '/roadmaps', vi: 'Lộ trình Nghề nghiệp', en: 'Learning Roadmaps', icon: Map },
  { href: '/courses', vi: 'Giáo trình & Học tập', en: 'Courses', icon: BookOpen },
  { href: '/certifications', vi: 'Trung tâm Chứng chỉ', en: 'Certification Center', icon: Award },
  { href: '/labs', vi: 'Phòng Lab Thực hành', en: 'Practice Labs', icon: FlaskConical },
  { href: '/cases', vi: 'Thư viện Case Study', en: 'Case Studies', icon: Briefcase },
  { href: '/exams', vi: 'Trung tâm Thi thử', en: 'Exam Center', icon: ClipboardCheck },
  { href: '/tools', vi: 'Công cụ Tính toán', en: 'Tools & Calculators', icon: Calculator },
  { href: '/analytics', vi: 'Phân tích Năng lực', en: 'Learning Analytics', icon: BarChart3 },
  { href: '/community', vi: 'Cộng đồng Học thuật', en: 'Community', icon: MessageSquare },
  { href: '/assistant', vi: 'Trợ lý AI Logistics', en: 'AI Assistant', icon: Bot },
  { href: '/profile', vi: 'Hồ sơ & Cài đặt', en: 'Profile & Settings', icon: Settings },
];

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

  const lvl = computeLevelFromXp(user?.xp ?? 0);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200 border-r border-navy-800">
      {/* Brand Header */}
      <Link
        href="/"
        className="flex items-center gap-3 px-5 py-4 border-b border-navy-800 hover:bg-navy-800/40 transition"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/20 border border-teal-400/40 text-teal-300">
          <Ship className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-base font-bold tracking-tight text-white">
            Logi<span className="text-teal-400">Master</span>
          </div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Supply Chain Academy
          </div>
        </div>
      </Link>

      {/* Primary 12 Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {MENU_ITEMS.map((item) => {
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
                'flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition',
                active
                  ? 'bg-teal-600/20 text-teal-300 border border-teal-500/30'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white border border-transparent'
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-teal-400' : 'text-slate-400')} />
              <span className="truncate">{t(item.vi, item.en)}</span>
              {active && <ChevronRight className="ml-auto h-3.5 w-3.5 text-teal-400" />}
            </Link>
          );
        })}

        {(user?.role === 'ADMIN' || user?.role === 'INSTRUCTOR') && (
          <div className="mt-4 pt-3 border-t border-navy-800">
            <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-signal-400">
              {user.role === 'ADMIN' ? 'Administration' : 'Instructor Portal'}
            </div>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition',
                pathname.startsWith('/admin')
                  ? 'bg-signal-600/20 text-signal-300 border border-signal-500/30'
                  : 'text-signal-300/90 hover:bg-navy-800 hover:text-signal-200 border border-transparent'
              )}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{t('Quản trị & CMS', 'Admin & CMS')}</span>
            </Link>
          </div>
        )}
      </nav>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-navy-800 bg-navy-950/60">
        {user ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white shrink-0">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-white">{user.name}</div>
                <div className="truncate text-[10px] text-teal-400">
                  Lv.{lvl.level} · {lang === 'en' ? lvl.titleEn : lvl.titleVi}
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-navy-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-teal-300 rounded-full transition-all"
                style={{ width: `${lvl.progressPct}%` }}
              />
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-navy-700 hover:text-white transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t('Đăng xuất', 'Sign Out')}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link href="/login" className="btn-primary w-full py-2 text-xs">
              {t('Đăng nhập', 'Sign In')}
            </Link>
            <Link
              href="/register"
              className="text-center text-xs text-slate-300 hover:text-teal-300 transition"
            >
              {t('Tạo tài khoản miễn phí', 'Create free account')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f5f7fc] dark:bg-[#040d1c]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full">
            <button
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-2 top-3 z-20 rounded-md p-1 text-slate-300 hover:bg-navy-800"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur dark:border-[#1e314b] dark:bg-[#0b192e]/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-navy-700 hover:bg-slate-100 lg:hidden dark:text-slate-200 dark:hover:bg-navy-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate text-sm font-semibold text-navy-900 dark:text-white">
              {pageTitle ||
                t(
                  'LogiMaster · Học viện Logistics & Chuỗi cung ứng',
                  'LogiMaster · Logistics & Supply Chain Academy'
                )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-signal-50 border border-signal-200 px-2.5 py-1 text-xs font-semibold text-signal-700 dark:bg-signal-700/20 dark:border-signal-500/40 dark:text-signal-300">
                  <Flame className="h-3.5 w-3.5" />
                  {user.streakDays}d
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:border-teal-500/40 dark:text-teal-300">
                  <Zap className="h-3.5 w-3.5" />
                  {user.xp} XP
                </span>
              </>
            )}

            <button
              onClick={toggleLang}
              title={t('Chuyển đổi Tiếng Việt / English', 'Switch VI / EN')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-100 dark:border-[#233951] dark:bg-[#11233c] dark:text-slate-100 transition"
            >
              <Globe className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <button
              onClick={toggleTheme}
              title={t('Chuyển giao diện Sáng / Tối', 'Toggle Light / Dark theme')}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-navy-700 hover:bg-slate-100 dark:border-[#233951] dark:bg-[#11233c] dark:text-slate-200 transition"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-amber-400" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className={cn('flex-1', fullBleed ? 'p-3 sm:p-4' : 'mx-auto w-full max-w-[1380px] p-4 sm:p-6')}>
          {children}
        </main>
      </div>
    </div>
  );
}
