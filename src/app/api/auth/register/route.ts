import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { hashPassword, setSessionCookie } from '@/lib/auth';

const registerSchema = z.object({
  name: z.string().min(2, 'Vui lòng nhập họ tên tối thiểu 2 ký tự'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  careerGoal: z.string().optional(),
  selectedRoadmapSlug: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Dữ liệu đăng ký không hợp lệ' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: 'Email này đã được đăng ký. Vui lòng đăng nhập.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        role: 'LEARNER',
        careerGoal: parsed.data.careerGoal || 'Freight Forwarding Specialist',
        selectedRoadmapSlug: parsed.data.selectedRoadmapSlug || 'freight-forwarding',
        xp: 20,
        streakDays: 1,
      },
    });

    // Seed starter flashcards so new user has immediate Spaced Repetition queue
    const starterCards = [
      {
        termEn: 'Incoterms® 2020 – FCA vs FOB',
        termVi: 'Giao cho người chuyên chở vs Giao lên tàu',
        definitionVi: 'Với hàng đóng container, ICC khuyến nghị dùng FCA thay FOB vì rủi ro chuyển ngay khi bàn giao tại bãi CY.',
        domain: 'Incoterms',
        lessonSlug: 'incoterms-2020-mastery',
      },
      {
        termEn: 'Chargeable Weight (Air)',
        termVi: 'Trọng lượng tính cước hàng không',
        definitionVi: 'CW = max(Gross Weight kg, (L×W×H cm) / 6,000) chuẩn IATA.',
        domain: 'Air Freight',
        lessonSlug: 'air-cargo-awb-pricing',
      },
    ];
    for (const fc of starterCards) {
      await prisma.flashcardReview.create({
        data: { userId: user.id, ...fc, nextReviewAt: new Date() },
      });
    }

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        xp: user.xp,
        streakDays: user.streakDays,
        selectedRoadmapSlug: user.selectedRoadmapSlug,
      },
    });
    await setSessionCookie(res, {
      userId: user.id,
      email: user.email,
      role: 'LEARNER',
      name: user.name,
    });
    return res;
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Lỗi máy chủ khi đăng ký tài khoản.' }, { status: 500 });
  }
}
