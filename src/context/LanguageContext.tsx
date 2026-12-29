'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type UILang = 'vi' | 'en';
export type UITheme = 'light' | 'dark';

interface LanguageContextValue {
  lang: UILang;
  setLang: (l: UILang) => void;
  toggleLang: () => void;
  showBilingualTerms: boolean;
  setShowBilingualTerms: (v: boolean) => void;
  theme: UITheme;
  toggleTheme: () => void;
  t: (vi: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<UILang>('vi');
  const [showBilingualTerms, setShowBilingualTerms] = useState(true);
  const [theme, setTheme] = useState<UITheme>('light');

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('logimaster_lang') as UILang | null;
      if (savedLang === 'vi' || savedLang === 'en') setLangState(savedLang);
      const savedTheme = localStorage.getItem('logimaster_theme') as UITheme | null;
      if (savedTheme === 'dark') {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      } else {
        setTheme('light');
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (l: UILang) => {
    setLangState(l);
    try {
      localStorage.setItem('logimaster_lang', l);
    } catch {}
  };

  const toggleLang = () => setLang(lang === 'vi' ? 'en' : 'vi');

  const toggleTheme = () => {
    const next: UITheme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (next === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('logimaster_theme', next);
    } catch {}
  };

  const t = (vi: string, en: string) => (lang === 'en' ? en : vi);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        showBilingualTerms,
        setShowBilingualTerms,
        theme,
        toggleTheme,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'vi' as UILang,
      setLang: () => {},
      toggleLang: () => {},
      showBilingualTerms: true,
      setShowBilingualTerms: () => {},
      theme: 'light' as UITheme,
      toggleTheme: () => {},
      t: (vi: string) => vi,
    };
  }
  return ctx;
}
