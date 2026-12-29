'use client';

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ToolsClient } from '@/components/tools/ToolsClient';
import { useAuth } from '@/context/AuthContext';

export default function ToolsPage() {
  const { navUser } = useAuth();
  return (
    <AppShell user={navUser} pageTitle="Bộ 6 Công cụ Tính toán Nghiệp vụ Logistics">
      <ToolsClient />
    </AppShell>
  );
}
