import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppShell } from '@/components/layout/AppShell';
import { CommunityClient } from '@/components/community/CommunityClient';

export const dynamic = 'force-dynamic';

export default async function CommunityPage() {
  const [user, posts] = await Promise.all([
    getCurrentUser(),
    prisma.communityPost.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, role: true } },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: { user: { select: { id: true, name: true, role: true } } },
        },
      },
    }),
  ]);

  const serialized = posts.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
    comments: p.comments.map((c: { createdAt: Date; [key: string]: any }) => ({ ...c, createdAt: c.createdAt.toISOString() })),
  }));

  return (
    <AppShell user={user} pageTitle="Cộng đồng Học thuật Logistics">
      <CommunityClient initialPosts={serialized} loggedIn={Boolean(user)} />
    </AppShell>
  );
}
