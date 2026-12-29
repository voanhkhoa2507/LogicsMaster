'use client';

import React from 'react';
import Link from 'next/link';
import { Anchor, Globe, Sun, Moon, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function PublicNavbar({ loggedIn }: { loggedIn: boolean }) {
  const { lang, toggleLang, theme, toggleTheme, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-[#dce2ea] bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#0a1628]/95">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-petrol-600 text-white">
            <Anchor className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <span className="text-base font-extrabold tracking-tight text-navy-900 dark:text-white">
              Logi<span className="text-petrol-600 dark:text-petrol-400">Master</span>
            </span>
            <p className="font-mono text-[9px] font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Control Tower Academy
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-[13px] font-medium text-slate-700 dark:text-slate-200">
          <Link href="/roadmaps" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Lộ trình', 'Roadmaps')}
          </Link>
          <Link href="/courses" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Giáo trình', 'Courses')}
          </Link>
          <Link href="/labs" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Lab Mô phỏng', 'Sim Labs')}
          </Link>
          <Link href="/cases" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Case Study', 'Cases')}
          </Link>
          <Link href="/certifications" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Chứng chỉ FIATA', 'Certifications')}
          </Link>
          <Link href="/exams" className="hover:text-petrol-600 dark:hover:text-petrol-400 transition">
            {t('Thi thử', 'Exams')}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1 rounded-md border border-[#dce2ea] bg-white px-2 py-1 font-mono text-[11px] font-semibold text-navy-900 hover:bg-[#eff2f5] dark:border-slate-700 dark:bg-[#112035] dark:text-slate-100"
          >
            <Globe className="h-3.5 w-3.5 text-petrol-600 dark:text-petrol-400" />
            {lang.toUpperCase()}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-md border border-[#dce2ea] bg-white p-1.5 text-navy-800 hover:bg-[#eff2f5] dark:border-slate-700 dark:bg-[#112035] dark:text-slate-200"
          >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
          </button>

          {loggedIn ? (
            <Link href="/dashboard" className="btn-primary py-1.5 text-xs">
              {t('Control Tower', 'Control Tower')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex btn-secondary py-1.5 text-xs">
                {t('Đăng nhập', 'Sign In')}
              </Link>
              <Link href="/register" className="btn-primary py-1.5 text-xs">
                {t('Học ngay', 'Start Free')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
