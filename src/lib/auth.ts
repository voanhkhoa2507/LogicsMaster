import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from './db';

export const SESSION_COOKIE_NAME = 'logimaster_token';
export type UserRole = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN';

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'logimaster-enterprise-academy-secret-key-2026';
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  name: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.userId !== 'string' || typeof payload.email !== 'string') {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      role: (payload.role as UserRole) || 'LEARNER',
      name: String(payload.name || ''),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(res: NextResponse, payload: SessionPayload) {
  const token = await signSessionToken(payload);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.VERCEL === '1' || process.env.FORCE_SECURE_COOKIES === 'true',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  preferredLang: string;
  careerGoal: string | null;
  selectedRoadmapSlug: string | null;
  weeklyGoalHours: number;
  xp: number;
  streakDays: number;
  studyMinutes: number;
  bio: string | null;
  lastActiveAt: Date;
  createdAt: Date;
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
      preferredLang: true,
      careerGoal: true,
      selectedRoadmapSlug: true,
      weeklyGoalHours: true,
      xp: true,
      streakDays: true,
      studyMinutes: true,
      bio: true,
      lastActiveAt: true,
      createdAt: true,
    },
  });

  if (!user || !user.active) return null;
  return { ...user, role: user.role as UserRole };
}

export async function requireUser(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'Vui lòng đăng nhập để thực hiện thao tác này.', code: 'UNAUTHORIZED' },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireInstructorOrAdmin(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const auth = await requireUser();
  if (auth.error) return auth;
  if (auth.user.role !== 'INSTRUCTOR' && auth.user.role !== 'ADMIN') {
    return {
      error: NextResponse.json(
        { error: 'Bạn không có quyền truy cập khu vực Giảng viên/Quản trị.', code: 'FORBIDDEN' },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export async function requireAdmin(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const auth = await requireUser();
  if (auth.error) return auth;
  if (auth.user.role !== 'ADMIN') {
    return {
      error: NextResponse.json(
        { error: 'Chức năng này chỉ dành cho Quản trị viên (ADMIN).', code: 'FORBIDDEN' },
        { status: 403 }
      ),
    };
  }
  return auth;
}

export async function awardXpAndBadges(userId: string, xpGain: number, studyMinutesGain = 0) {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      xp: { increment: xpGain },
      studyMinutes: { increment: studyMinutesGain },
      lastActiveAt: new Date(),
    },
  });

  const [lessonCount, labPassCount, caseCount, examPassCount] = await Promise.all([
    prisma.lessonProgress.count({ where: { userId, status: 'COMPLETED' } }),
    prisma.labSubmission.count({ where: { userId, passed: true } }),
    prisma.caseAttempt.count({ where: { userId } }),
    prisma.examAttempt.count({ where: { userId, passed: true } }),
  ]);

  const candidates: Array<{
    cond: boolean;
    code: string;
    titleVi: string;
    titleEn: string;
    description: string;
    icon: string;
    color: string;
  }> = [
    {
      cond: lessonCount >= 1,
      code: 'FIRST_LESSON',
      titleVi: 'Bước Khởi Đầu',
      titleEn: 'First Step',
      description: 'Hoàn thành bài học đầu tiên trong hệ sinh thái LogiMaster.',
      icon: 'BookOpen',
      color: 'teal',
    },
    {
      cond: lessonCount >= 5,
      code: 'SCHOLAR_5',
      titleVi: 'Nền Tảng Vững Chắc',
      titleEn: 'Solid Foundation',
      description: 'Hoàn thành ít nhất 5 bài học chuyên ngành chuẩn quốc tế.',
      icon: 'GraduationCap',
      color: 'blue',
    },
    {
      cond: labPassCount >= 1,
      code: 'FIRST_LAB',
      titleVi: 'Thực Chiến Nghiệp Vụ',
      titleEn: 'Lab Operator',
      description: 'Vượt qua bài Lab thực hành mô phỏng Logistics đầu tiên.',
      icon: 'FlaskConical',
      color: 'orange',
    },
    {
      cond: labPassCount >= 3,
      code: 'LAB_PRO_3',
      titleVi: 'Chuyên Gia Điều Hành',
      titleEn: 'Operations Specialist',
      description: 'Hoàn thành đạt chuẩn ít nhất 3 phòng Lab mô phỏng khác nhau.',
      icon: 'Container',
      color: 'teal',
    },
    {
      cond: caseCount >= 1,
      code: 'CASE_SOLVER',
      titleVi: 'Nhà Xử Lý Tình Huống',
      titleEn: 'Problem Solver',
      description: 'Giải quyết thành công Case Study thực tế đầu tiên.',
      icon: 'Briefcase',
      color: 'indigo',
    },
    {
      cond: examPassCount >= 1,
      code: 'EXAM_PASS',
      titleVi: 'Sẵn Sàng Thi Chứng Chỉ',
      titleEn: 'Exam Ready',
      description: 'Vượt qua bài kiểm tra / thi thử đạt chuẩn đầu tiên.',
      icon: 'Award',
      color: 'amber',
    },
    {
      cond: updated.xp >= 1000,
      code: 'XP_1000',
      titleVi: 'Kiện Tướng Logistics',
      titleEn: 'Logistics Achiever',
      description: 'Đạt mốc 1.000 XP tích lũy từ học tập và thực hành.',
      icon: 'Trophy',
      color: 'amber',
    },
  ];

  for (const b of candidates) {
    if (b.cond) {
      await prisma.userBadge.upsert({
        where: { userId_code: { userId, code: b.code } },
        create: {
          userId,
          code: b.code,
          titleVi: b.titleVi,
          titleEn: b.titleEn,
          description: b.description,
          icon: b.icon,
          color: b.color,
        },
        update: {},
      });
    }
  }

  return updated;
}
