import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatCurrency(amount: number, currency: 'USD' | 'VND' = 'USD'): string {
  if (currency === 'VND') {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals === 0 ? 0 : 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function computeLevelFromXp(xp: number): {
  level: number;
  titleVi: string;
  titleEn: string;
  nextLevelXp: number;
  progressPct: number;
} {
  const tiers = [
    { min: 0, titleVi: 'Thực tập sinh Logistics', titleEn: 'Logistics Trainee' },
    { min: 200, titleVi: 'Nhân viên Chứng từ', titleEn: 'Documentation Clerk' },
    { min: 500, titleVi: 'Chuyên viên Giao nhận', titleEn: 'Freight Coordinator' },
    { min: 1000, titleVi: 'Chuyên viên Khai thác Senior', titleEn: 'Senior Operations Specialist' },
    { min: 1800, titleVi: 'Trưởng nhóm Vận hành', titleEn: 'Operations Team Lead' },
    { min: 3000, titleVi: 'Quản lý Chuỗi cung ứng', titleEn: 'Supply Chain Manager' },
    { min: 5000, titleVi: 'Giám đốc Logistics Quốc tế', titleEn: 'Global Logistics Director' },
  ];

  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (xp >= tiers[i].min) idx = i;
  }
  const current = tiers[idx];
  const next = tiers[idx + 1];
  const nextLevelXp = next ? next.min : current.min + 2000;
  const span = Math.max(1, nextLevelXp - current.min);
  const progressPct = next ? Math.min(100, Math.round(((xp - current.min) / span) * 100)) : 100;

  return {
    level: idx + 1,
    titleVi: current.titleVi,
    titleEn: current.titleEn,
    nextLevelXp,
    progressPct,
  };
}

export function formatDurationSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function formatDateVi(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function normalizeText(val: unknown): string {
  return String(val ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ');
}

export function slugify(input: string): string {
  return normalizeText(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export const DOMAIN_LABELS: Record<string, { vi: string; en: string; color: string }> = {
  'Freight Forwarding': { vi: 'Giao nhận Quốc tế', en: 'Freight Forwarding', color: '#0d9488' },
  'Import-Export': { vi: 'Xuất nhập khẩu', en: 'Import-Export', color: '#2563eb' },
  'Ocean Freight': { vi: 'Vận tải Biển', en: 'Ocean Freight', color: '#0369a1' },
  'Air Freight': { vi: 'Vận tải Hàng không', en: 'Air Freight', color: '#6366f1' },
  Customs: { vi: 'Hải quan & Thuế', en: 'Customs & Compliance', color: '#ea580c' },
  Warehouse: { vi: 'Quản lý Kho (WMS)', en: 'Warehouse (WMS)', color: '#16a34a' },
  Transportation: { vi: 'Vận tải & Phân phối', en: 'Transport & TMS', color: '#ca8a04' },
  Procurement: { vi: 'Thu mua & SRM', en: 'Procurement', color: '#9333ea' },
  'Supply Chain': { vi: 'Chuỗi cung ứng', en: 'Supply Chain', color: '#0f766e' },
  Incoterms: { vi: 'Incoterms® 2020', en: 'Incoterms® 2020', color: '#d97706' },
  Documentation: { vi: 'Chứng từ XNK', en: 'Trade Documentation', color: '#1d4ed8' },
  Insurance: { vi: 'Bảo hiểm & Rủi ro', en: 'Insurance & Risk', color: '#dc2626' },
  Sustainability: { vi: 'Logistics Xanh & Số', en: 'Green & Digital Logistics', color: '#059669' },
};
