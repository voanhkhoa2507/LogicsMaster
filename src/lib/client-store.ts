'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  deleteDoc,
  updateDoc,
  where,
  increment,
} from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { getClientAuth, getClientDb } from './firebase-client';
import {
  STATIC_COURSES,
  STATIC_EXAMS,
  STATIC_LESSONS,
  STATIC_QUESTIONS,
  LAB_BY_SLUG,
  CASE_BY_SLUG,
  EXAM_BY_SLUG,
  EXAM_BY_ID,
  LESSON_BY_SLUG,
  DEFAULT_COMMUNITY_POSTS,
  type StaticCourse,
  type StaticQuestion,
  type StaticExam,
} from './curriculum';
import { gradeLabSubmission, type LabFieldRule } from './lab-grader';
import {
  gradeCaseAttempt,
  type CaseDecisionNode,
  type CaseRubricWeight,
  type CaseRubricKeyword,
} from './case-grader';
import { gradeExamAttempt } from './exam-grader';
import { safeJsonParse, slugify } from './utils';
import type {
  UserProfile,
  UserBadge,
  LessonProgressItem,
  LessonNoteItem,
  LessonBookmarkItem,
  FlashcardReviewItem,
  LabSubmissionItem,
  CaseAttemptItem,
  ExamAttemptItem,
  CommunityPostItem,
  CommunityCommentItem,
  CmsExamOverride,
  SimulationSessionItem,
  UserRole,
} from './types';

function genId(prefix = 'lm'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object' && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function reviveDoc<T>(id: string, raw: Record<string, unknown>): T {
  const out: Record<string, unknown> = { id };
  for (const [k, v] of Object.entries(raw)) {
    if (v && typeof v === 'object' && typeof (v as { toDate?: () => Date }).toDate === 'function') {
      out[k] = (v as { toDate: () => Date }).toDate().toISOString();
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export interface UserDataBundle {
  profile: UserProfile;
  badges: UserBadge[];
  lessonProgress: LessonProgressItem[];
  lessonNotes: LessonNoteItem[];
  lessonBookmarks: LessonBookmarkItem[];
  flashcardReviews: FlashcardReviewItem[];
  labSubmissions: LabSubmissionItem[];
  caseAttempts: CaseAttemptItem[];
  examAttempts: ExamAttemptItem[];
  simulationSessions: SimulationSessionItem[];
}

export interface CmsBundle {
  extraCourses: StaticCourse[];
  extraQuestions: StaticQuestion[];
  examOverrides: Record<string, CmsExamOverride>;
}

// ====================== AUTH & USER PROFILE ======================

export async function ensureUserProfile(uid: string, email: string, displayName?: string | null): Promise<UserProfile> {
  const db = getClientDb();
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  const now = new Date().toISOString();

  if (snap.exists()) {
    const existing = reviveDoc<UserProfile>(snap.id, snap.data() as Record<string, unknown>);
    if (!existing.active) {
      throw new Error('Tài khoản đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.');
    }
    return existing;
  }

  // First-time profile creation for new Firebase Auth user
  const lower = email.toLowerCase();
  const defaultRole: UserRole =
    lower === 'admin@logimaster.vn'
      ? 'ADMIN'
      : lower === 'instructor@logimaster.vn'
        ? 'INSTRUCTOR'
        : 'LEARNER';

  const profile: UserProfile = {
    id: uid,
    name: displayName || email.split('@')[0] || 'Học viên LogiMaster',
    email: lower,
    role: defaultRole,
    active: true,
    preferredLang: 'vi',
    careerGoal: 'Freight Forwarding Specialist',
    selectedRoadmapSlug: 'freight-forwarding',
    weeklyGoalHours: 8,
    xp: defaultRole === 'ADMIN' ? 3200 : defaultRole === 'INSTRUCTOR' ? 2800 : 120,
    streakDays: 1,
    studyMinutes: 0,
    lastActiveAt: now,
    bio: null,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, profile);
  return profile;
}

export async function loginWithEmail(email: string, password: string): Promise<UserProfile> {
  const auth = getClientAuth();
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    const profile = await ensureUserProfile(cred.user.uid, cred.user.email || email, cred.user.displayName);
    const db = getClientDb();
    updateDoc(doc(db, 'users', cred.user.uid), { lastActiveAt: new Date().toISOString() }).catch(() => {});
    return profile;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      throw new Error(
        'Firebase Authentication (Email/Password) chưa được bật trên project logics-master. Hãy bật Email/Password trong Firebase Console → Authentication → Sign-in method.'
      );
    }
    throw new Error((err as Error)?.message || 'Đăng nhập thất bại.');
  }
}

export async function registerWithEmail(params: {
  name: string;
  email: string;
  password: string;
  selectedRoadmapSlug?: string;
  careerGoal?: string;
}): Promise<UserProfile> {
  const auth = getClientAuth();
  const db = getClientDb();
  const now = new Date().toISOString();

  try {
    const cred = await createUserWithEmailAndPassword(auth, params.email.trim().toLowerCase(), params.password);
    await updateFirebaseProfile(cred.user, { displayName: params.name.trim() }).catch(() => {});

    const profile: UserProfile = {
      id: cred.user.uid,
      name: params.name.trim(),
      email: params.email.trim().toLowerCase(),
      role: 'LEARNER',
      active: true,
      preferredLang: 'vi',
      careerGoal: params.careerGoal || 'Freight Forwarding – Giao nhận vận tải quốc tế',
      selectedRoadmapSlug: params.selectedRoadmapSlug || 'freight-forwarding',
      weeklyGoalHours: 8,
      xp: 50,
      streakDays: 1,
      studyMinutes: 0,
      lastActiveAt: now,
      bio: null,
      createdAt: now,
      updatedAt: now,
    };

    await setDoc(doc(db, 'users', cred.user.uid), profile);

    const welcomeBadge: UserBadge = {
      id: `bdg_${cred.user.uid}_WELCOME_VOYAGE`,
      userId: cred.user.uid,
      code: 'WELCOME_VOYAGE',
      titleVi: 'Khởi hành Chuỗi cung ứng',
      titleEn: 'Supply Chain Voyage Started',
      description: 'Hoàn tất thiết lập tài khoản & chọn lộ trình nghề nghiệp đầu tiên.',
      icon: 'Ship',
      color: '#0D9488',
      earnedAt: now,
    };
    await setDoc(doc(db, 'userBadges', welcomeBadge.id), welcomeBadge);

    return profile;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/email-already-in-use') {
      throw new Error('Email này đã được đăng ký. Vui lòng đăng nhập.');
    }
    if (code === 'auth/weak-password') {
      throw new Error('Mật khẩu cần tối thiểu 6 ký tự.');
    }
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      throw new Error(
        'Firebase Authentication (Email/Password) chưa được bật trên project logics-master. Hãy bật Email/Password trong Firebase Console → Authentication → Sign-in method.'
      );
    }
    throw new Error((err as Error)?.message || 'Đăng ký thất bại.');
  }
}

export async function logoutUser(): Promise<void> {
  const auth = getClientAuth();
  await signOut(auth);
}

// ====================== LOAD USER BUNDLE (CACHED BY INDEXEDDB) ======================

export async function loadUserDataBundle(uid: string, email: string, displayName?: string | null): Promise<UserDataBundle> {
  const db = getClientDb();
  const profile = await ensureUserProfile(uid, email, displayName);

  const fetchByUser = async <T,>(colName: string): Promise<T[]> => {
    try {
      const q = query(collection(db, colName), where('userId', '==', uid));
      const snap = await getDocs(q);
      return snap.docs.map((d) => reviveDoc<T>(d.id, d.data() as Record<string, unknown>));
    } catch {
      return [];
    }
  };

  const [
    badges,
    lessonProgress,
    lessonNotes,
    lessonBookmarks,
    flashcardReviews,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
  ] = await Promise.all([
    fetchByUser<UserBadge>('userBadges'),
    fetchByUser<LessonProgressItem>('lessonProgress'),
    fetchByUser<LessonNoteItem>('lessonNotes'),
    fetchByUser<LessonBookmarkItem>('lessonBookmarks'),
    fetchByUser<FlashcardReviewItem>('flashcardReviews'),
    fetchByUser<LabSubmissionItem>('labSubmissions'),
    fetchByUser<CaseAttemptItem>('caseAttempts'),
    fetchByUser<ExamAttemptItem>('examAttempts'),
    fetchByUser<SimulationSessionItem>('simulationSessions'),
  ]);

  labSubmissions.sort((a, b) => toIso(b.submittedAt).localeCompare(toIso(a.submittedAt)));
  caseAttempts.sort((a, b) => toIso(b.submittedAt).localeCompare(toIso(a.submittedAt)));
  examAttempts.sort((a, b) => toIso(b.startedAt).localeCompare(toIso(a.startedAt)));
  badges.sort((a, b) => toIso(b.earnedAt).localeCompare(toIso(a.earnedAt)));
  simulationSessions.sort((a, b) => toIso(b.updatedAt).localeCompare(toIso(a.updatedAt)));

  return {
    profile,
    badges,
    lessonProgress,
    lessonNotes,
    lessonBookmarks,
    flashcardReviews,
    labSubmissions,
    caseAttempts,
    examAttempts,
    simulationSessions,
  };
}

export async function loadCmsBundle(): Promise<CmsBundle> {
  const db = getClientDb();
  try {
    const [coursesSnap, questionsSnap, overridesSnap] = await Promise.all([
      getDocs(collection(db, 'cmsCourses')),
      getDocs(collection(db, 'cmsQuestions')),
      getDocs(collection(db, 'cmsExamOverrides')),
    ]);
    const extraCourses = coursesSnap.docs.map((d) =>
      reviveDoc<StaticCourse>(d.id, d.data() as Record<string, unknown>)
    );
    const extraQuestions = questionsSnap.docs.map((d) =>
      reviveDoc<StaticQuestion>(d.id, d.data() as Record<string, unknown>)
    );
    const examOverrides: Record<string, CmsExamOverride> = {};
    for (const d of overridesSnap.docs) {
      const ov = d.data() as CmsExamOverride;
      examOverrides[d.id] = { ...ov, examId: d.id };
    }
    return { extraCourses, extraQuestions, examOverrides };
  } catch {
    return { extraCourses: [], extraQuestions: [], examOverrides: {} };
  }
}

async function awardUserXp(uid: string, xpDelta: number, minutesDelta = 0) {
  if (!xpDelta && !minutesDelta) return;
  const db = getClientDb();
  await updateDoc(doc(db, 'users', uid), {
    xp: increment(xpDelta),
    studyMinutes: increment(minutesDelta),
    lastActiveAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

async function grantBadgeIfMissing(
  uid: string,
  badge: Omit<UserBadge, 'id' | 'userId' | 'earnedAt'>
): Promise<UserBadge | null> {
  const db = getClientDb();
  const id = `bdg_${uid}_${badge.code}`;
  const ref = doc(db, 'userBadges', id);
  const existing = await getDoc(ref);
  if (existing.exists()) return null;
  const created: UserBadge = {
    id,
    userId: uid,
    ...badge,
    earnedAt: new Date().toISOString(),
  };
  await setDoc(ref, created);
  return created;
}

// ====================== ROADMAP & PROFILE ======================

export async function selectUserRoadmap(uid: string, roadmapSlug: string): Promise<void> {
  const db = getClientDb();
  await updateDoc(doc(db, 'users', uid), {
    selectedRoadmapSlug: roadmapSlug,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<UserProfile, 'name' | 'careerGoal' | 'weeklyGoalHours' | 'preferredLang' | 'bio' | 'selectedRoadmapSlug'>>
): Promise<void> {
  const db = getClientDb();
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

// ====================== LESSONS, NOTES, BOOKMARKS, FLASHCARDS ======================

export async function saveLessonProgress(
  uid: string,
  lessonSlug: string,
  payload: { status: 'IN_PROGRESS' | 'COMPLETED'; quizScore?: number; timeSpentMin?: number },
  existingProgress?: LessonProgressItem | null
): Promise<{ item: LessonProgressItem; xpAwarded: number; newBadge: UserBadge | null }> {
  const lesson = LESSON_BY_SLUG.get(lessonSlug);
  if (!lesson) throw new Error('Không tìm thấy bài học.');
  const db = getClientDb();
  const id = `lp_${uid}_${lesson.id}`;
  const now = new Date().toISOString();
  const wasCompleted = existingProgress?.status === 'COMPLETED';
  const isNowCompleted = payload.status === 'COMPLETED';

  const item: LessonProgressItem = {
    id,
    userId: uid,
    lessonId: lesson.id,
    status: payload.status,
    quizScore: payload.quizScore ?? existingProgress?.quizScore ?? null,
    timeSpentMin: (existingProgress?.timeSpentMin || 0) + (payload.timeSpentMin || 5),
    completedAt: isNowCompleted ? existingProgress?.completedAt || now : existingProgress?.completedAt || null,
    updatedAt: now,
  };

  await setDoc(doc(db, 'lessonProgress', id), item);

  let xpAwarded = 0;
  let newBadge: UserBadge | null = null;
  if (isNowCompleted && !wasCompleted) {
    xpAwarded = lesson.xpReward || 50;
    await awardUserXp(uid, xpAwarded, payload.timeSpentMin || lesson.estimatedMinutes);
    newBadge = await grantBadgeIfMissing(uid, {
      code: 'FIRST_LESSON_DONE',
      titleVi: 'Hoàn thành Bài học Đầu tiên',
      titleEn: 'First Lesson Completed',
      description: 'Hoàn thành bài học chuẩn quốc tế 10 phần đầu tiên trên LogiMaster.',
      icon: 'BookOpen',
      color: '#0D9488',
    });
  } else if (payload.timeSpentMin) {
    await awardUserXp(uid, 0, payload.timeSpentMin);
  }

  return { item, xpAwarded, newBadge };
}

export async function toggleLessonBookmark(
  uid: string,
  lessonSlug: string,
  currentlyBookmarked: boolean
): Promise<{ bookmarked: boolean; item?: LessonBookmarkItem }> {
  const lesson = LESSON_BY_SLUG.get(lessonSlug);
  if (!lesson) throw new Error('Không tìm thấy bài học.');
  const db = getClientDb();
  const id = `lb_${uid}_${lesson.id}`;

  if (currentlyBookmarked) {
    await deleteDoc(doc(db, 'lessonBookmarks', id));
    return { bookmarked: false };
  }

  const item: LessonBookmarkItem = {
    id,
    userId: uid,
    lessonId: lesson.id,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'lessonBookmarks', id), item);
  return { bookmarked: true, item };
}

export async function saveLessonNote(uid: string, lessonSlug: string, content: string): Promise<LessonNoteItem> {
  const lesson = LESSON_BY_SLUG.get(lessonSlug);
  if (!lesson) throw new Error('Không tìm thấy bài học.');
  const db = getClientDb();
  const id = `ln_${uid}_${lesson.id}`;
  const item: LessonNoteItem = {
    id,
    userId: uid,
    lessonId: lesson.id,
    content,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'lessonNotes', id), item);
  return item;
}

export async function submitFlashcardReview(
  uid: string,
  payload: {
    lessonId: string;
    termKey: string;
    termEn: string;
    termVi: string;
    definition: string;
    quality: number; // 0-5 SM-2
  },
  existing?: FlashcardReviewItem | null
): Promise<FlashcardReviewItem> {
  const db = getClientDb();
  const safeKey = slugify(payload.termKey).slice(0, 48);
  const id = `fc_${uid}_${payload.lessonId}_${safeKey}`;

  let ef = existing?.easeFactor ?? 2.5;
  let reps = existing?.repetitions ?? 0;
  let interval = existing?.intervalDays ?? 1;

  if (payload.quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 6;
    else interval = Math.round(interval * ef);
    reps += 1;
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - payload.quality) * (0.08 + (5 - payload.quality) * 0.02)));

  const now = new Date();
  const nextReview = new Date(now.getTime() + interval * 86400_000);

  const item: FlashcardReviewItem = {
    id,
    userId: uid,
    lessonId: payload.lessonId,
    termKey: payload.termKey,
    termEn: payload.termEn,
    termVi: payload.termVi,
    definition: payload.definition,
    easeFactor: Number(ef.toFixed(2)),
    intervalDays: interval,
    repetitions: reps,
    nextReviewAt: nextReview.toISOString(),
    lastReviewedAt: now.toISOString(),
  };

  await setDoc(doc(db, 'flashcardReviews', id), item);
  await awardUserXp(uid, 5, 1);
  return item;
}

// ====================== LABS & CASE STUDIES ======================

export async function submitLabAttempt(
  uid: string,
  labSlug: string,
  payload: { answers: Record<string, unknown>; hintsUsed: number },
  priorSubmissions: LabSubmissionItem[]
): Promise<{
  submission: LabSubmissionItem;
  grade: ReturnType<typeof gradeLabSubmission>;
  xpAwarded: number;
  newBadge: UserBadge | null;
}> {
  const lab = LAB_BY_SLUG.get(labSlug);
  if (!lab) throw new Error('Không tìm thấy bài Lab.');

  const rules = safeJsonParse<LabFieldRule[]>(lab.workspaceConfigJson, []);
  const grade = gradeLabSubmission(rules, payload.answers, lab.passScore);

  const prevForLab = priorSubmissions.filter((s) => s.labId === lab.id);
  const alreadyPassed = prevForLab.some((s) => s.passed);
  const now = new Date().toISOString();

  const submission: LabSubmissionItem = {
    id: genId('lsub'),
    userId: uid,
    labId: lab.id,
    answersJson: JSON.stringify(payload.answers),
    score: grade.score,
    passed: grade.passed,
    hintsUsed: payload.hintsUsed,
    attemptNumber: prevForLab.length + 1,
    feedbackJson: JSON.stringify(grade),
    submittedAt: now,
  };

  const db = getClientDb();
  await setDoc(doc(db, 'labSubmissions', submission.id), submission);

  let xpAwarded = 0;
  let newBadge: UserBadge | null = null;
  if (grade.passed && !alreadyPassed) {
    xpAwarded = lab.xpReward || 120;
    await awardUserXp(uid, xpAwarded, lab.estimatedMinutes);
    newBadge = await grantBadgeIfMissing(uid, {
      code: 'FIRST_LAB_PASS',
      titleVi: 'Chuyên viên Thực hành Lab',
      titleEn: 'Practical Lab Operator',
      description: 'Vượt qua bài thực hành nghiệp vụ mô phỏng đầu tiên trên LogiMaster.',
      icon: 'FlaskConical',
      color: '#F97316',
    });
  } else {
    await awardUserXp(uid, 10, 5);
    xpAwarded = 10;
  }

  return { submission, grade, xpAwarded, newBadge };
}

export async function submitCaseAttempt(
  uid: string,
  caseSlug: string,
  payload: { selectedChoices: Record<string, string>; writtenAnalysis: string },
  priorAttempts: CaseAttemptItem[]
): Promise<{
  attempt: CaseAttemptItem;
  grade: ReturnType<typeof gradeCaseAttempt>;
  xpAwarded: number;
}> {
  const cs = CASE_BY_SLUG.get(caseSlug);
  if (!cs) throw new Error('Không tìm thấy Case Study.');

  const nodes = safeJsonParse<CaseDecisionNode[]>(cs.decisionNodesJson, []);
  const weights = safeJsonParse<CaseRubricWeight[]>(cs.rubricWeightsJson, []);
  const keywords = safeJsonParse<CaseRubricKeyword[]>(cs.rubricKeywordsJson, []);

  const grade = gradeCaseAttempt(nodes, weights, keywords, payload.selectedChoices, payload.writtenAnalysis);
  const alreadySolved = priorAttempts.some((a) => a.caseStudyId === cs.id && a.autoScore >= 70);

  const attempt: CaseAttemptItem = {
    id: genId('catt'),
    userId: uid,
    caseStudyId: cs.id,
    selectedChoicesJson: JSON.stringify(payload.selectedChoices),
    writtenAnalysis: payload.writtenAnalysis,
    autoScore: grade.autoScore,
    rubricBreakdownJson: JSON.stringify(grade),
    instructorScore: null,
    instructorFeedback: null,
    gradedByUserId: null,
    submittedAt: new Date().toISOString(),
  };

  const db = getClientDb();
  await setDoc(doc(db, 'caseAttempts', attempt.id), attempt);

  const xpAwarded = grade.autoScore >= 70 && !alreadySolved ? cs.xpReward || 100 : 15;
  await awardUserXp(uid, xpAwarded, cs.estimatedMinutes);

  return { attempt, grade, xpAwarded };
}

// ====================== EXAMS & SIMULATION RUNNER ======================

export async function startExamAttempt(
  uid: string,
  examSlug: string,
  mode: 'SIMULATION' | 'PRACTICE',
  examOverrides: Record<string, CmsExamOverride>,
  priorAttempts: ExamAttemptItem[]
): Promise<ExamAttemptItem> {
  const baseExam = EXAM_BY_SLUG.get(examSlug);
  if (!baseExam) throw new Error('Không tìm thấy đề thi.');

  const ov = examOverrides[baseExam.id];
  const timeLimitMinutes = ov?.timeLimitMinutes ?? baseExam.timeLimitMinutes;
  const maxAttempts = ov?.maxAttempts ?? baseExam.maxAttempts;

  const existingInProgress = priorAttempts.find(
    (a) =>
      a.examId === baseExam.id &&
      a.mode === mode &&
      a.status === 'IN_PROGRESS' &&
      new Date(a.expiresAt).getTime() > Date.now()
  );
  if (existingInProgress) return existingInProgress;

  const completedCount = priorAttempts.filter(
    (a) => a.examId === baseExam.id && a.status !== 'IN_PROGRESS'
  ).length;
  if (completedCount >= maxAttempts) {
    throw new Error(`Bạn đã sử dụng hết ${maxAttempts} lượt làm đề thi này.`);
  }

  let qIds = [...baseExam.questionIds];
  if (baseExam.shuffleQuestions) {
    qIds = qIds.sort(() => Math.random() - 0.5);
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + timeLimitMinutes * 60_000);

  const attempt: ExamAttemptItem = {
    id: genId('eatt'),
    userId: uid,
    examId: baseExam.id,
    examSlug: baseExam.slug,
    customTitle: null,
    mode,
    status: 'IN_PROGRESS',
    questionIdsJson: JSON.stringify(qIds),
    answersJson: '{}',
    flaggedIdsJson: '[]',
    totalPoints: 0,
    earnedPoints: 0,
    scorePercent: 0,
    passed: false,
    timeLimitMinutes,
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    submittedAt: null,
    timeSpentSeconds: 0,
    topicBreakdownJson: '[]',
    questionResultsJson: '[]',
    wrongQuestionIdsJson: '[]',
  };

  const db = getClientDb();
  await setDoc(doc(db, 'examAttempts', attempt.id), attempt);
  return attempt;
}

export async function startCustomPracticeExam(
  uid: string,
  params: {
    domain: string;
    difficulty: string;
    count: number;
    timeLimitMinutes: number;
    mode: 'PRACTICE' | 'SIMULATION';
    allQuestions: StaticQuestion[];
  }
): Promise<ExamAttemptItem> {
  let pool = params.allQuestions;
  if (params.domain && params.domain !== 'ALL') {
    pool = pool.filter((q) => q.domain === params.domain);
  }
  if (params.difficulty && params.difficulty !== 'ALL') {
    pool = pool.filter((q) => q.difficulty === params.difficulty);
  }
  if (pool.length === 0) {
    throw new Error('Không tìm thấy câu hỏi phù hợp bộ lọc này.');
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(params.count, pool.length));
  const now = new Date();
  const expiresAt = new Date(now.getTime() + params.timeLimitMinutes * 60_000);

  const attempt: ExamAttemptItem = {
    id: genId('eatt'),
    userId: uid,
    examId: null,
    examSlug: null,
    customTitle: `Luyện tập tùy chọn: ${params.domain === 'ALL' ? 'Tổng hợp' : params.domain} (${shuffled.length} câu)`,
    mode: params.mode,
    status: 'IN_PROGRESS',
    questionIdsJson: JSON.stringify(shuffled.map((q) => q.id)),
    answersJson: '{}',
    flaggedIdsJson: '[]',
    totalPoints: 0,
    earnedPoints: 0,
    scorePercent: 0,
    passed: false,
    timeLimitMinutes: params.timeLimitMinutes,
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    submittedAt: null,
    timeSpentSeconds: 0,
    topicBreakdownJson: '[]',
    questionResultsJson: '[]',
    wrongQuestionIdsJson: '[]',
  };

  const db = getClientDb();
  await setDoc(doc(db, 'examAttempts', attempt.id), attempt);
  return attempt;
}

export async function saveExamAttemptProgress(
  attemptId: string,
  payload: { answers: Record<string, unknown>; flaggedIds: string[]; timeSpentSeconds: number }
): Promise<void> {
  const db = getClientDb();
  await updateDoc(doc(db, 'examAttempts', attemptId), {
    answersJson: JSON.stringify(payload.answers),
    flaggedIdsJson: JSON.stringify(payload.flaggedIds),
    timeSpentSeconds: payload.timeSpentSeconds,
  });
}

export async function submitExamAttempt(
  uid: string,
  attempt: ExamAttemptItem,
  payload: {
    answers: Record<string, unknown>;
    flaggedIds: string[];
    timeSpentSeconds: number;
    autoExpired?: boolean;
  },
  allQuestions: StaticQuestion[],
  examOverrides: Record<string, CmsExamOverride>
): Promise<{ updated: ExamAttemptItem; xpAwarded: number }> {
  const qMap = new Map(allQuestions.map((q) => [q.id, q]));
  const qIds = safeJsonParse<string[]>(attempt.questionIdsJson, []);
  const questions = qIds.map((id) => qMap.get(id)).filter((q): q is StaticQuestion => Boolean(q));

  const graded = gradeExamAttempt(questions, payload.answers);
  const exam = attempt.examId ? EXAM_BY_ID.get(attempt.examId) : null;
  const passingPercent =
    (attempt.examId ? examOverrides[attempt.examId]?.passingPercent : undefined) ??
    exam?.passingPercent ??
    70;
  const passed = graded.scorePercent >= passingPercent;

  const updated: ExamAttemptItem = {
    ...attempt,
    status: payload.autoExpired ? 'AUTO_EXPIRED' : 'SUBMITTED',
    answersJson: JSON.stringify(payload.answers),
    flaggedIdsJson: JSON.stringify(payload.flaggedIds),
    totalPoints: graded.totalPoints,
    earnedPoints: graded.earnedPoints,
    scorePercent: graded.scorePercent,
    passed,
    submittedAt: new Date().toISOString(),
    timeSpentSeconds: payload.timeSpentSeconds,
    topicBreakdownJson: JSON.stringify(graded.topicBreakdown),
    questionResultsJson: JSON.stringify(graded.questionResults),
    wrongQuestionIdsJson: JSON.stringify(graded.wrongQuestionIds),
  };

  const db = getClientDb();
  await setDoc(doc(db, 'examAttempts', attempt.id), updated);

  const xpAwarded = passed ? exam?.xpReward || 120 : 25;
  await awardUserXp(uid, xpAwarded, Math.max(1, Math.round(payload.timeSpentSeconds / 60)));

  if (passed) {
    await grantBadgeIfMissing(uid, {
      code: 'EXAM_PASSER',
      titleVi: 'Vượt qua Kỳ thi Chuẩn',
      titleEn: 'Certification Exam Passer',
      description: 'Đạt ngưỡng điểm đỗ trong bài kiểm tra trên LogiMaster Exam Center.',
      icon: 'Award',
      color: '#2563EB',
    });
  }

  return { updated, xpAwarded };
}

export async function fetchExamAttemptById(attemptId: string): Promise<ExamAttemptItem | null> {
  const db = getClientDb();
  const snap = await getDoc(doc(db, 'examAttempts', attemptId));
  if (!snap.exists()) return null;
  return reviveDoc<ExamAttemptItem>(snap.id, snap.data() as Record<string, unknown>);
}

// ====================== COMMUNITY ======================

export async function loadCommunityPosts(): Promise<CommunityPostItem[]> {
  const db = getClientDb();
  try {
    const [postsSnap, commentsSnap] = await Promise.all([
      getDocs(collection(db, 'communityPosts')),
      getDocs(collection(db, 'communityComments')),
    ]);
    const commentsByPost = new Map<string, CommunityCommentItem[]>();
    for (const d of commentsSnap.docs) {
      const c = reviveDoc<CommunityCommentItem>(d.id, d.data() as Record<string, unknown>);
      const list = commentsByPost.get(c.postId) || [];
      list.push(c);
      commentsByPost.set(c.postId, list);
    }

    const dbPosts: CommunityPostItem[] = postsSnap.docs.map((d) => {
      const p = reviveDoc<CommunityPostItem>(d.id, d.data() as Record<string, unknown>);
      const cmts = (commentsByPost.get(p.id) || []).sort((a, b) =>
        toIso(a.createdAt).localeCompare(toIso(b.createdAt))
      );
      return {
        ...p,
        userName: p.userName || 'Thành viên LogiMaster',
        userRole: p.userRole || 'LEARNER',
        comments: cmts,
      };
    });

    const existingIds = new Set(dbPosts.map((p) => p.id));
    const merged = [
      ...dbPosts,
      ...DEFAULT_COMMUNITY_POSTS.filter((p) => !existingIds.has(p.id)).map((p) => ({
        ...p,
        comments: [
          ...(p.comments || []),
          ...(commentsByPost.get(p.id) || []),
        ],
      })),
    ];

    merged.sort((a, b) => toIso(b.createdAt).localeCompare(toIso(a.createdAt)));
    return merged;
  } catch {
    return DEFAULT_COMMUNITY_POSTS;
  }
}

export async function createCommunityPost(
  user: UserProfile,
  payload: { title: string; content: string; tag: string }
): Promise<CommunityPostItem> {
  const db = getClientDb();
  const now = new Date().toISOString();
  const post: CommunityPostItem = {
    id: genId('post'),
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    title: payload.title.trim(),
    content: payload.content.trim(),
    tag: payload.tag,
    upvotes: 1,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(doc(db, 'communityPosts', post.id), post);
  return { ...post, comments: [] };
}

export async function upvoteCommunityPost(post: CommunityPostItem): Promise<number> {
  const db = getClientDb();
  const ref = doc(db, 'communityPosts', post.id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { upvotes: increment(1) });
    return (Number(snap.data().upvotes) || 0) + 1;
  }
  const next = (post.upvotes || 0) + 1;
  await setDoc(ref, { ...post, comments: undefined, upvotes: next });
  return next;
}

export async function addCommunityComment(
  user: UserProfile,
  postId: string,
  content: string
): Promise<CommunityCommentItem> {
  const db = getClientDb();
  const item: CommunityCommentItem = {
    id: genId('cmt'),
    postId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    content: content.trim(),
    isInstructorPinned: user.role === 'INSTRUCTOR' || user.role === 'ADMIN',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'communityComments', item.id), item);
  return item;
}

// ====================== ADMIN & INSTRUCTOR CMS ======================

export async function loadAdminBundle() {
  const db = getClientDb();
  const [usersSnap, caseSnap, progressSnap, labSnap, examSnap] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'caseAttempts')),
    getDocs(collection(db, 'lessonProgress')),
    getDocs(collection(db, 'labSubmissions')),
    getDocs(collection(db, 'examAttempts')),
  ]);

  const users = usersSnap.docs
    .map((d) => reviveDoc<UserProfile>(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => toIso(b.createdAt).localeCompare(toIso(a.createdAt)));
  const caseAttempts = caseSnap.docs
    .map((d) => reviveDoc<CaseAttemptItem>(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => toIso(b.submittedAt).localeCompare(toIso(a.submittedAt)));
  const progress = progressSnap.docs.map((d) =>
    reviveDoc<LessonProgressItem>(d.id, d.data() as Record<string, unknown>)
  );
  const labSubmissions = labSnap.docs.map((d) =>
    reviveDoc<LabSubmissionItem>(d.id, d.data() as Record<string, unknown>)
  );
  const examAttempts = examSnap.docs.map((d) =>
    reviveDoc<ExamAttemptItem>(d.id, d.data() as Record<string, unknown>)
  );

  return { users, caseAttempts, progress, labSubmissions, examAttempts };
}

export async function adminUpdateUser(userId: string, data: { role?: UserRole; active?: boolean }) {
  const db = getClientDb();
  await updateDoc(doc(db, 'users', userId), { ...data, updatedAt: new Date().toISOString() });
}

export async function adminUpdateExam(
  examId: string,
  data: { timeLimitMinutes?: number; passingPercent?: number; maxAttempts?: number; isPublished?: boolean }
): Promise<CmsExamOverride> {
  const db = getClientDb();
  const ref = doc(db, 'cmsExamOverrides', examId);
  const existing = (await getDoc(ref)).data() as CmsExamOverride | undefined;
  const merged: CmsExamOverride = { ...existing, ...data, examId };
  await setDoc(ref, merged);
  return merged;
}

export async function adminCreateCourse(payload: {
  titleVi: string;
  domain: string;
  termNumber: number;
  level: string;
  summaryVi: string;
  estimatedHours: number;
}): Promise<StaticCourse> {
  const db = getClientDb();
  const slug = `${slugify(payload.titleVi)}-${Date.now().toString(36)}`;
  const id = `crs_${slug}`;
  const termMap: Record<number, { vi: string; en: string }> = {
    1: { vi: 'Kỳ 1 · Nền tảng Thương mại & Giao nhận Quốc tế', en: 'Term 1 · Trade & Forwarding Foundations' },
    2: { vi: 'Kỳ 2 · Khai thác Vận tải, Hải quan & Bảo hiểm', en: 'Term 2 · Transport Ops, Customs & Insurance' },
    3: { vi: 'Kỳ 3 · Kho bãi (WMS), Hoạch định SCM & Logistics Số', en: 'Term 3 · WMS, SCM Planning & Digital ESG' },
  };
  const course: StaticCourse = {
    id,
    slug,
    termNumber: payload.termNumber,
    termTitleVi: termMap[payload.termNumber]?.vi || termMap[1].vi,
    termTitleEn: termMap[payload.termNumber]?.en || termMap[1].en,
    domain: payload.domain,
    titleVi: payload.titleVi,
    titleEn: payload.titleVi,
    level: payload.level,
    summaryVi: payload.summaryVi,
    summaryEn: payload.summaryVi,
    estimatedHours: payload.estimatedHours,
    certTagsJson: '[]',
    accentColor: '#0D9488',
    orderIndex: STATIC_COURSES.length + 1,
    published: true,
    chapters: [
      {
        id: `ch_${slug}_01`,
        courseId: id,
        code: 'CH-01',
        titleVi: 'Chương 1: Tổng quan & Nền tảng',
        titleEn: 'Chapter 1: Overview',
        descriptionVi: 'Chương học mở đầu được tạo qua CMS.',
        orderIndex: 0,
        lessons: [],
      },
    ],
  };
  await setDoc(doc(db, 'cmsCourses', id), course);
  return course;
}

export async function adminCreateQuestion(payload: {
  type: string;
  domain: string;
  topic: string;
  difficulty: string;
  promptVi: string;
  options?: Array<{ id: string; text: string }>;
  correctAnswer: unknown;
  explanationVi: string;
  sourceCitation?: string;
  points: number;
}): Promise<StaticQuestion> {
  const db = getClientDb();
  const code = `Q-CMS-${Date.now().toString(36).toUpperCase()}`;
  const id = `q_${code}`;
  const question: StaticQuestion = {
    id,
    code,
    type: payload.type,
    domain: payload.domain,
    topic: payload.topic,
    certSlug: null,
    moduleCode: null,
    difficulty: payload.difficulty,
    promptVi: payload.promptVi,
    promptEn: payload.promptVi,
    exhibitJson: null,
    optionsJson: JSON.stringify(payload.options ?? []),
    correctAnswerJson: JSON.stringify(payload.correctAnswer),
    explanationVi: payload.explanationVi,
    explanationEn: payload.explanationVi,
    distractorNotesJson: null,
    sourceCitation: payload.sourceCitation || 'LogiMaster CMS',
    points: payload.points,
    relatedLessonSlug: null,
    relatedLabSlug: null,
  };
  await setDoc(doc(db, 'cmsQuestions', id), question);
  return question;
}

export async function adminGradeCaseAttempt(
  attemptId: string,
  graderUid: string,
  payload: { instructorScore: number; instructorFeedback: string }
): Promise<void> {
  const db = getClientDb();
  await updateDoc(doc(db, 'caseAttempts', attemptId), {
    instructorScore: payload.instructorScore,
    instructorFeedback: payload.instructorFeedback,
    gradedByUserId: graderUid,
  });
}

export function downloadAdminLearnersCsv(
  users: UserProfile[],
  progress: LessonProgressItem[],
  labSubmissions: LabSubmissionItem[],
  examAttempts: ExamAttemptItem[]
) {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Name',
    'Email',
    'Role',
    'Status',
    'Selected Roadmap',
    'XP',
    'Streak (Days)',
    'Study Minutes',
    'Lessons Completed',
    'Labs Passed',
    'Exams Taken',
    'Avg Exam Score (%)',
  ];

  const rows = users.map((u) => {
    const lessonsDone = progress.filter((p) => p.userId === u.id && p.status === 'COMPLETED').length;
    const labsPassed = new Set(
      labSubmissions.filter((l) => l.userId === u.id && l.passed).map((l) => l.labId)
    ).size;
    const exams = examAttempts.filter((e) => e.userId === u.id && e.status !== 'IN_PROGRESS');
    const avgScore = exams.length
      ? Math.round(exams.reduce((s, e) => s + e.scorePercent, 0) / exams.length)
      : 0;
    return [
      u.name,
      u.email,
      u.role,
      u.active ? 'Active' : 'Suspended',
      u.selectedRoadmapSlug || '-',
      u.xp,
      u.streakDays,
      u.studyMinutes,
      lessonsDone,
      labsPassed,
      exams.length,
      avgScore,
    ]
      .map(esc)
      .join(',');
  });

  const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `logimaster-learners-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ====================== SIMULATION SESSIONS PERSISTENCE ======================

export async function saveSimulationSession(
  uid: string | null,
  session: SimulationSessionItem
): Promise<void> {
  // Always persist instantaneously to localStorage for offline/guest resilience
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(`lm_sim_${session.scenarioId}`, JSON.stringify(session));
    } catch {
      // ignore quota errors
    }
  }
  if (!uid) return;
  const db = getClientDb();
  await setDoc(doc(db, 'simulationSessions', session.id), {
    ...session,
    userId: uid,
    updatedAt: new Date().toISOString(),
  });
}

export function readLocalSimulationSession(scenarioId: string): SimulationSessionItem | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`lm_sim_${scenarioId}`);
    return raw ? (JSON.parse(raw) as SimulationSessionItem) : null;
  } catch {
    return null;
  }
}

export { STATIC_COURSES, STATIC_EXAMS, STATIC_LESSONS, STATIC_QUESTIONS };
