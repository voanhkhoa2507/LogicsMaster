import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireInstructorOrAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireInstructorOrAdmin();
  if (auth.error) return auth.error;

  const users = await prisma.user.findMany({
    orderBy: { xp: 'desc' },
    include: {
      lessonProgress: { where: { status: 'COMPLETED' } },
      labSubmissions: { where: { passed: true } },
      caseAttempts: true,
      examAttempts: { where: { status: 'SUBMITTED' } },
    },
  });

  const escapeCsv = (val: string | number) => {
    const s = String(val ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };

  const headers = [
    'HoTen',
    'Email',
    'VaiTro',
    'Roadmap',
    'XP',
    'GioHoc',
    'BaiHocHoanThanh',
    'LabDat',
    'CaseDaGiai',
    'SoLanThi',
    'DiemThiTB(%)',
  ];

  const rows = users.map((u) => {
    const avgExam =
      u.examAttempts.length > 0
        ? Math.round(
            u.examAttempts.reduce((s: number, a: { scorePercent: number }) => s + a.scorePercent, 0) / u.examAttempts.length
          )
        : 0;
    const uniqueLabs = new Set(u.labSubmissions.map((l: { labId: string }) => l.labId)).size;
    return [
      escapeCsv(u.name),
      escapeCsv(u.email),
      escapeCsv(u.role),
      escapeCsv(u.selectedRoadmapSlug || ''),
      u.xp,
      (u.studyMinutes / 60).toFixed(1),
      u.lessonProgress.length,
      uniqueLabs,
      u.caseAttempts.length,
      u.examAttempts.length,
      avgExam,
    ].join(',');
  });

  // Add UTF-8 BOM for Microsoft Excel compatibility with Vietnamese diacritics
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="logimaster-learner-report.csv"',
    },
  });
}
