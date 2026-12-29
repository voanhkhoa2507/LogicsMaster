'use client';

import React from 'react';
import Link from 'next/link';
import { Ship, Globe, Sun, Moon, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function PublicNavbar({ loggedIn }: { loggedIn: boolean }) {
  const { lang, toggleLang, theme, toggleTheme, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-[#1e314b] dark:bg-[#0b192e]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-teal-400 shadow-sm dark:bg-teal-600/20 dark:border dark:border-teal-400/40">
            <Ship className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-navy-900 dark:text-white">
              Logi<span className="text-teal-600 dark:text-teal-400">Master</span>
            </span>
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Logistics &amp; Supply Chain Academy
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200">
          <Link href="/roadmaps" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Lộ trình', 'Roadmaps')}
          </Link>
          <Link href="/courses" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Giáo trình', 'Courses')}
          </Link>
          <Link href="/labs" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Kho Lab', 'Labs')}
          </Link>
          <Link href="/certifications" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Chứng chỉ FIATA', 'Certifications')}
          </Link>
          <Link href="/exams" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Thi thử', 'Exam Center')}
          </Link>
          <Link href="/tools" className="hover:text-teal-600 dark:hover:text-teal-400 transition">
            {t('Công cụ tính', 'Calculators')}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-100 dark:border-[#233951] dark:bg-[#11233c] dark:text-slate-100"
          >
            <Globe className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            {lang.toUpperCase()}
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-navy-700 hover:bg-slate-100 dark:border-[#233951] dark:bg-[#11233c] dark:text-slate-200"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-amber-400" />}
          </button>

          {loggedIn ? (
            <Link href="/dashboard" className="btn-primary py-2">
              {t('Vào Dashboard', 'Open Dashboard')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline-flex btn-secondary py-2">
                {t('Đăng nhập', 'Sign In')}
              </Link>
              <Link href="/register" className="btn-primary py-2">
                {t('Học ngay', 'Start Free')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
