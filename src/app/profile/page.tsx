'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { ProfileClient } from '@/components/profile/ProfileClient';
import { useAuth } from '@/context/AuthContext';
import { STATIC_ROADMAPS } from '@/lib/curriculum';

export default function ProfilePage() {
  const router = useRouter();
  const { loading, user, navUser } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <AppShell user={navUser} pageTitle="Hồ sơ Cá nhân & Cài đặt">
        <div className="card-surface p-8 text-center text-sm text-slate-500">Đang tải hồ sơ...</div>
      </AppShell>
    );
  }

  return (
    <AppShell user={navUser} pageTitle="Hồ sơ Cá nhân & Cài đặt">
      <div className="space-y-4">
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Hồ sơ &amp; Cài đặt Tài khoản</h1>
        <ProfileClient
          user={user}
          roadmaps={STATIC_ROADMAPS.map((r) => ({ slug: r.slug, titleVi: r.titleVi }))}
        />
      </div>
    </AppShell>
  );
}
