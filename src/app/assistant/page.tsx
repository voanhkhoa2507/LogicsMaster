import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { AIAssistantClient } from '@/components/ai/AIAssistantClient';

export const dynamic = 'force-dynamic';

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const sp = await searchParams;

  return (
    <AppShell user={user} pageTitle="Trợ lý AI Logistics & Roleplay Mentor">
      <AIAssistantClient initialQuery={sp.q} />
    </AppShell>
  );
}
