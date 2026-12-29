import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireInstructorOrAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';

export async function GET() {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const courses = await prisma.course.findMany({
    orderBy: { orderIndex: 'asc' },
    include: { chapters: { include: { lessons: true } } },
  });
  return NextResponse.json({ courses });
}

const createCourseSchema = z.object({
  titleVi: z.string().min(4),
  titleEn: z.string().min(4).optional(),
  domain: z.string().min(2),
  termNumber: z.number().int().min(1).max(3).default(1),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  summaryVi: z.string().min(10),
  estimatedHours: z.number().int().min(1).max(100).default(4),
});

export async function POST(req: NextRequest) {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  const parsed = createCourseSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  const slug = `${slugify(parsed.data.titleVi)}-${Date.now().toString(36)}`;
  const termMap: Record<number, { vi: string; en: string }> = {
    1: { vi: 'Kỳ 1 · Nền tảng Thương mại & Giao nhận Quốc tế', en: 'Term 1 · Trade & Forwarding Foundations' },
    2: { vi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm', en: 'Term 2 · Transport Ops, Customs & Insurance' },
    3: { vi: 'Kỳ 3 · Kho bãi (WMS), Hoạch định SCM & Logistics Số', en: 'Term 3 · WMS, SCM Planning & Digital ESG' },
  };

  const course = await prisma.course.create({
    data: {
      slug,
      termNumber: parsed.data.termNumber,
      termTitleVi: termMap[parsed.data.termNumber].vi,
      termTitleEn: termMap[parsed.data.termNumber].en,
      domain: parsed.data.domain,
      titleVi: parsed.data.titleVi,
      titleEn: parsed.data.titleEn || parsed.data.titleVi,
      level: parsed.data.level,
      summaryVi: parsed.data.summaryVi,
      summaryEn: parsed.data.summaryVi,
      estimatedHours: parsed.data.estimatedHours,
      chapters: {
        create: {
          code: 'CH-01',
          titleVi: 'Chương 1: Tổng quan & Nền tảng',
          titleEn: 'Chapter 1: Overview',
          descriptionVi: 'Chương học mở đầu được tạo qua CMS.',
          orderIndex: 0,
        },
      },
    },
    include: { chapters: { include: { lessons: true } } },
  });
  return NextResponse.json({ ok: true, course }, { status: 201 });
}
