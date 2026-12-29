'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, UserCheck } from 'lucide-react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { updateUserProfile } from '@/lib/client-store';
import { getClientAuth } from '@/lib/firebase-client';

export function ProfileClient({
  user,
  roadmaps,
}: {
  user: {
    name: string;
    email: string;
    role: string;
    bio: string | null;
    careerGoal: string | null;
    selectedRoadmapSlug: string | null;
    weeklyGoalHours: number;
    preferredLang: string;
  };
  roadmaps: Array<{ slug: string; titleVi: string }>;
}) {
  const { setLang } = useLanguage();
  const { user: authUser, patchProfileLocal } = useAuth();
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [careerGoal, setCareerGoal] = useState(user.careerGoal || '');
  const [roadmapSlug, setRoadmapSlug] = useState(user.selectedRoadmapSlug || 'freight-forwarding');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(user.weeklyGoalHours);
  const [preferredLang, setPreferredLang] = useState(user.preferredLang || 'vi');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!authUser) return;
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const updates = {
        name: name.trim(),
        bio,
        careerGoal,
        selectedRoadmapSlug: roadmapSlug,
        weeklyGoalHours: Number(weeklyGoalHours),
        preferredLang,
      };
      await updateUserProfile(authUser.id, updates);
      patchProfileLocal(updates);

      if (newPassword) {
        const auth = getClientAuth();
        if (auth.currentUser && auth.currentUser.email && currentPassword) {
          const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
          await reauthenticateWithCredential(auth.currentUser, cred);
          await updatePassword(auth.currentUser, newPassword);
        } else {
          throw new Error('Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.');
        }
      }

      setLang(preferredLang as 'vi' | 'en');
      setCurrentPassword('');
      setNewPassword('');
      setMsg('Đã lưu thay đổi hồ sơ & mục tiêu học tập!');
    } catch (e: unknown) {
      setErr((e as Error)?.message || 'Cập nhật thất bại.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveProfile} className="max-w-3xl space-y-5">
      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-[#1e314b]">
          <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
            <UserCheck className="h-4 w-4 text-teal-600" /> Thông tin Tài khoản &amp; Mục tiêu Học tập
          </div>
          <span className="badge bg-navy-900 text-teal-300 font-mono">{user.role}</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold">Họ và tên</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="font-semibold">Email (không đổi)</label>
            <input value={user.email} disabled className="input-field mt-1 opacity-60" />
          </div>
          <div>
            <label className="font-semibold">Lộ trình trọng tâm</label>
            <select value={roadmapSlug} onChange={(e) => setRoadmapSlug(e.target.value)} className="input-field mt-1">
              {roadmaps.map((r) => (
                <option key={r.slug} value={r.slug}>{r.titleVi}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-semibold">Mục tiêu nghề nghiệp</label>
            <input value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="font-semibold">Mục tiêu giờ học / tuần</label>
            <input type="number" min={1} max={60} value={weeklyGoalHours} onChange={(e) => setWeeklyGoalHours(Number(e.target.value) || 8)} className="input-field mt-1 font-mono" />
          </div>
          <div>
            <label className="font-semibold">Ngôn ngữ giao diện mặc định</label>
            <select value={preferredLang} onChange={(e) => setPreferredLang(e.target.value)} className="input-field mt-1">
              <option value="vi">Tiếng Việt (kèm thuật ngữ EN)</option>
              <option value="en">English (International Mode)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="font-semibold">Giới thiệu bản thân</label>
            <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="input-field mt-1" />
          </div>
        </div>
      </div>

      <div className="card-surface p-6 space-y-4">
        <div className="text-sm font-bold text-navy-900 dark:text-white">Đổi Mật khẩu (Tùy chọn)</div>
        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-semibold">Mật khẩu hiện tại</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="font-semibold">Mật khẩu mới (≥6 ký tự)</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field mt-1" />
          </div>
        </div>
      </div>

      {err && <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">{err}</div>}
      {msg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700">✓ {msg}</div>}

      <button type="submit" disabled={saving} className="btn-primary">
        <Save className="h-4 w-4" /> {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
      </button>
    </form>
  );
}
