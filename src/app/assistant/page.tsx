'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { AIAssistantClient } from '@/components/ai/AIAssistantClient';
import { useAuth } from '@/context/AuthContext';

function AssistantInner() {
  const { navUser } = useAuth();
  const params = useSearchParams();
  const q = params.get('q') || undefined;

  return (
    <AppShell user={navUser} pageTitle="Trợ lý AI Logistics & Roleplay Mentor (LogiAI)">
      <AIAssistantClient initialQuery={q} />
    </AppShell>
  );
}

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Đang tải LogiAI...</div>}>
      <AssistantInner />
    </Suspense>
  );
}
