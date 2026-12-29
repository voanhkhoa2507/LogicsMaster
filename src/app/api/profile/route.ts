import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword, requireUser, verifyPassword } from '@/lib/auth';

const updateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(400).optional(),
  careerGoal: z.string().max(120).optional(),
  preferredLang: z.enum(['vi', 'en']).optional(),
  weeklyGoalHours: z.number().int().min(1).max(60).optional(),
  selectedRoadmapSlug: z.string().optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).optional(),
});

export async function GET() {
  const auth = await requireUser();
  if (auth.error) return auth.error;
  return NextResponse.json({ user: auth.user });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireUser();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.name) data.name = parsed.data.name.trim();
  if (parsed.data.bio !== undefined) data.bio = parsed.data.bio;
  if (parsed.data.careerGoal !== undefined) data.careerGoal = parsed.data.careerGoal;
  if (parsed.data.preferredLang) data.preferredLang = parsed.data.preferredLang;
  if (parsed.data.weeklyGoalHours) data.weeklyGoalHours = parsed.data.weeklyGoalHours;
  if (parsed.data.selectedRoadmapSlug) data.selectedRoadmapSlug = parsed.data.selectedRoadmapSlug;

  if (parsed.data.newPassword) {
    const full = await prisma.user.findUnique({ where: { id: auth.user.id } });
    if (!full || !parsed.data.currentPassword) {
      return NextResponse.json({ error: 'Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.' }, { status: 400 });
    }
    const ok = await verifyPassword(parsed.data.currentPassword, full.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: 'Mật khẩu hiện tại không đúng.' }, { status: 400 });
    }
    data.passwordHash = await hashPassword(parsed.data.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: auth.user.id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      preferredLang: true,
      careerGoal: true,
      selectedRoadmapSlug: true,
      weeklyGoalHours: true,
      bio: true,
      xp: true,
      streakDays: true,
      studyMinutes: true,
    },
  });

  return NextResponse.json({ user: updated });
}
