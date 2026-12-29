'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ship, ArrowRight } from 'lucide-react';

const CAREER_GOALS = [
  { slug: 'freight-forwarding', label: 'Freight Forwarding – Giao nhận vận tải quốc tế' },
  { slug: 'import-export', label: 'Import-Export – Xuất nhập khẩu & Hải quan' },
  { slug: 'ocean-freight', label: 'Shipping & Ocean Freight – Vận tải biển' },
  { slug: 'air-freight', label: 'Air Freight – Vận tải hàng không' },
  { slug: 'warehouse-management', label: 'Warehouse Management – Quản lý kho & WMS' },
  { slug: 'transportation-distribution', label: 'Transportation & Distribution – Vận tải & TMS' },
  { slug: 'procurement-purchasing', label: 'Procurement & Purchasing – Thu mua & SRM' },
  { slug: 'supply-chain-planning', label: 'Supply Chain Planning – Hoạch định Chuỗi cung ứng' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roadmapSlug, setRoadmapSlug] = useState('freight-forwarding');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          selectedRoadmapSlug: roadmapSlug,
          careerGoal: CAREER_GOALS.find((g) => g.slug === roadmapSlug)?.label,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Đăng ký thất bại.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Không thể kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d48] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-[#1e314b] dark:bg-[#0b192e]">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-teal-400">
            <Ship className="h-5 w-5" />
          </div>
          <div className="text-xl font-extrabold text-navy-900 dark:text-white">
            Logi<span className="text-teal-600">Master</span>
          </div>
        </Link>

        <h1 className="text-xl font-bold text-center text-navy-900 dark:text-white mb-1">Tạo tài khoản Học viên</h1>
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-5">
          Chọn mục tiêu nghề nghiệp để hệ thống cá nhân hóa lộ trình học tập
        </p>

        <form onSubmit={onSubmit} className="space-y-3.5">
          {error && (
            <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">Họ và tên</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Nguyễn Văn An"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              placeholder="an.nguyen@email.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">Mật khẩu (≥6 ký tự)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">
              Mục tiêu nghề nghiệp ban đầu
            </label>
            <select
              value={roadmapSlug}
              onChange={(e) => setRoadmapSlug(e.target.value)}
              className="input-field"
            >
              {CAREER_GOALS.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
            {loading ? 'Đang khởi tạo...' : 'Đăng ký & Bắt đầu học'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
          Đã có tài khoản?{' '}
          <Link href="/login" className="font-semibold text-teal-600 hover:underline">
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
