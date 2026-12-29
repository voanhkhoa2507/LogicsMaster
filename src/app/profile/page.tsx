import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { ProfileClient } from '@/components/profile/ProfileClient';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const roadmaps = await prisma.roadmap.findMany({
    where: { category: 'CORE' },
    orderBy: { orderIndex: 'asc' },
    select: { slug: true, titleVi: true },
  });

  return (
    <AppShell user={user} pageTitle="Hồ sơ Cá nhân & Cài đặt">
      <ProfileClient user={user} roadmaps={roadmaps} />
    </AppShell>
  );
}
