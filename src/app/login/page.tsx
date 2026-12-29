'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ship, Lock, Mail, ArrowRight, ShieldCheck, GraduationCap, User } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('learner@logimaster.vn');
  const [password, setPassword] = useState('Learner@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Đăng nhập thất bại.');
      } else {
        router.push(data.user.role === 'ADMIN' ? '/admin' : '/dashboard');
        router.refresh();
      }
    } catch {
      setError('Không thể kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  }

  const demoAccounts = [
    { label: 'Học viên (Learner)', email: 'learner@logimaster.vn', pass: 'Learner@123', icon: User, color: 'text-teal-600' },
    { label: 'Giảng viên (Instructor)', email: 'instructor@logimaster.vn', pass: 'Instructor@123', icon: GraduationCap, color: 'text-blue-600' },
    { label: 'Quản trị (Admin)', email: 'admin@logimaster.vn', pass: 'Admin@123', icon: ShieldCheck, color: 'text-signal-600' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-[#0e2d48] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl dark:border-[#1e314b] dark:bg-[#0b192e]">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-teal-400">
            <Ship className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold text-navy-900 dark:text-white">
              Logi<span className="text-teal-600">Master</span>
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Logistics &amp; SCM Academy</div>
          </div>
        </Link>

        <h1 className="text-xl font-bold text-center text-navy-900 dark:text-white mb-1">Đăng nhập hệ thống</h1>
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 mb-5">
          Lưu tiến độ học tập, kết quả Lab mô phỏng &amp; lịch sử thi thử
        </p>

        {/* Quick-Fill Demo Buttons */}
        <div className="mb-5 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Điền nhanh tài khoản dùng thử:
          </div>
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => {
                    setEmail(d.email);
                    setPassword(d.pass);
                    setError('');
                  }}
                  className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-[10px] font-semibold text-navy-800 hover:border-teal-500 hover:bg-teal-50/50 transition dark:border-[#233951] dark:bg-[#11233c] dark:text-slate-200"
                >
                  <Icon className={`h-4 w-4 ${d.color}`} />
                  <span className="text-center leading-tight">{d.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-700/60 dark:bg-rose-900/20 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-9"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field pl-9"
                placeholder="••••••"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            {loading ? 'Đang xác thực...' : 'Đăng nhập'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
          Chưa có tài khoản?{' '}
          <Link href="/register" className="font-semibold text-teal-600 hover:underline">
            Đăng ký miễn phí
          </Link>
        </p>
      </div>
    </div>
  );
}
