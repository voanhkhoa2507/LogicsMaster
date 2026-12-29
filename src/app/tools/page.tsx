import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { ToolsClient } from '@/components/tools/ToolsClient';

export const dynamic = 'force-dynamic';

export default async function ToolsPage() {
  const user = await getCurrentUser();
  return (
    <AppShell user={user} pageTitle="Công cụ Tính toán Nghiệp vụ Logistics">
      <ToolsClient />
    </AppShell>
  );
}
