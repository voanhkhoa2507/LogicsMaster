import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getFirestoreDb } from './firebase-admin';
import { CERTIFICATIONS_DATA } from '../../prisma/seed-data/certifications.data';
import { ROADMAPS_DATA } from '../../prisma/seed-data/roadmaps.data';
import { COURSES_DATA } from '../../prisma/seed-data/courses.data';
import { LABS_DATA } from '../../prisma/seed-data/labs.data';
import { CASES_DATA } from '../../prisma/seed-data/cases.data';
import { QUESTIONS_DATA, EXAMS_DATA } from '../../prisma/seed-data/questions-exams.data';
import { COMMUNITY_POSTS_SEED } from '../../prisma/seed-data/community.data';

// ====================== MODEL TYPES ======================

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  active: boolean;
  preferredLang: string;
  careerGoal: string | null;
  selectedRoadmapSlug: string | null;
  weeklyGoalHours: number;
  xp: number;
  streakDays: number;
  studyMinutes: number;
  lastActiveAt: Date;
  bio: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserBadgeRecord {
  id: string;
  userId: string;
  code: string;
  titleVi: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: Date;
}

export interface RoadmapRecord {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  category: string;
  icon: string;
  accentColor: string;
  descriptionVi: string;
  descriptionEn: string;
  targetRolesJson: string;
  estimatedWeeks: number;
  orderIndex: number;
  createdAt: Date;
}

export interface RoadmapStageRecord {
  id: string;
  roadmapId: string;
  level: number;
  code: string;
  nodeLabelVi: string;
  nodeLabelEn: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  requiredKnowledgeJson: string;
  targetSkillsJson: string;
  lessonSlugsJson: string;
  exercisesJson: string;
  labSlugsJson: string;
  caseSlugsJson: string;
  examSlug: string | null;
  certSlugsJson: string;
  unlockMinXp: number;
  unlockCriteriaVi: string;
  unlockCriteriaEn: string;
}

export interface CourseRecord {
  id: string;
  slug: string;
  termNumber: number;
  termTitleVi: string;
  termTitleEn: string;
  domain: string;
  titleVi: string;
  titleEn: string;
  level: string;
  summaryVi: string;
  summaryEn: string;
  estimatedHours: number;
  certTagsJson: string;
  accentColor: string;
  orderIndex: number;
  published: boolean;
  createdAt: Date;
}

export interface ChapterRecord {
  id: string;
  courseId: string;
  code: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  orderIndex: number;
}

export interface LessonRecord {
  id: string;
  slug: string;
  chapterId: string;
  titleVi: string;
  titleEn: string;
  blueprintCode: string;
  estimatedMinutes: number;
  orderIndex: number;
  published: boolean;
  objectivesJson: string;
  foundationVi: string;
  internationalStdVi: string;
  vietnamPracticeVi: string;
  vietnamUpdatedDate: string;
  extendedInsightVi: string;
  examplesJson: string;
  workflowStepsJson: string;
  terminologyJson: string;
  diagramConfigJson: string;
  mindmapJson: string;
  exercisesJson: string;
  inlineQuizJson: string;
  referencesJson: string;
  relatedLabSlug: string | null;
  relatedCaseSlug: string | null;
  xpReward: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LessonProgressRecord {
  id: string;
  userId: string;
  lessonId: string;
  status: string;
  quizScore: number | null;
  timeSpentMin: number;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface LessonNoteRecord {
  id: string;
  userId: string;
  lessonId: string;
  content: string;
  updatedAt: Date;
}

export interface LessonBookmarkRecord {
  id: string;
  userId: string;
  lessonId: string;
  createdAt: Date;
}

export interface FlashcardReviewRecord {
  id: string;
  userId: string;
  termEn: string;
  termVi: string;
  definitionVi: string;
  domain: string;
  lessonSlug: string | null;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lastResult: string;
  nextReviewAt: Date;
  updatedAt: Date;
}

export interface CertificationRecord {
  id: string;
  slug: string;
  code: string;
  titleVi: string;
  titleEn: string;
  issuer: string;
  officialUrl: string;
  eligibilityVi: string;
  examFormatVi: string;
  structureVerified: boolean;
  verificationNoteVi: string;
  durationMinutes: number | null;
  totalQuestions: number | null;
  passingCriteriaVi: string;
  modulesJson: string;
  prepRoadmapJson: string;
  referencesJson: string;
  relatedExamSlug: string | null;
  accentColor: string;
  orderIndex: number;
  createdAt: Date;
}

export interface LabRecord {
  id: string;
  slug: string;
  code: string;
  labType: string;
  domain: string;
  difficulty: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  objectivesJson: string;
  prerequisitesVi: string;
  inputDataJson: string;
  workspaceConfigJson: string;
  hintsJson: string;
  modelSolutionJson: string;
  simulationNoticeVi: string | null;
  estimatedMinutes: number;
  passScore: number;
  xpReward: number;
  relatedLessonSlug: string | null;
  published: boolean;
  orderIndex: number;
  createdAt: Date;
}

export interface LabSubmissionRecord {
  id: string;
  userId: string;
  labId: string;
  answersJson: string;
  score: number;
  maxScore: number;
  passed: boolean;
  hintsUsed: number;
  attemptNumber: number;
  feedbackJson: string;
  submittedAt: Date;
}

export interface CaseStudyRecord {
  id: string;
  slug: string;
  code: string;
  domain: string;
  level: string;
  titleVi: string;
  titleEn: string;
  contextVi: string;
  learnerRoleVi: string;
  objectivesJson: string;
  inputDataJson: string;
  problemTriggerVi: string;
  decisionNodesJson: string;
  optimalSolutionVi: string;
  takeawaysJson: string;
  rubricWeightsJson: string;
  rubricKeywordsJson: string;
  relatedLessonSlug: string | null;
  relatedLabSlug: string | null;
  estimatedMinutes: number;
  xpReward: number;
  published: boolean;
  createdAt: Date;
}

export interface CaseAttemptRecord {
  id: string;
  userId: string;
  caseStudyId: string;
  selectedChoicesJson: string;
  writtenAnalysis: string;
  autoScore: number;
  rubricBreakdownJson: string;
  instructorScore: number | null;
  instructorFeedback: string | null;
  gradedByUserId: string | null;
  submittedAt: Date;
}

export interface QuestionRecord {
  id: string;
  code: string;
  type: string;
  domain: string;
  topic: string;
  certSlug: string | null;
  moduleCode: string | null;
  difficulty: string;
  promptVi: string;
  promptEn: string;
  exhibitJson: string | null;
  optionsJson: string;
  correctAnswerJson: string;
  explanationVi: string;
  explanationEn: string;
  distractorNotesJson: string | null;
  sourceCitation: string;
  points: number;
  relatedLessonSlug: string | null;
  relatedLabSlug: string | null;
  createdAt: Date;
}

export interface ExamRecord {
  id: string;
  slug: string;
  titleVi: string;
  titleEn: string;
  examType: string;
  certSlug: string | null;
  domain: string;
  descriptionVi: string;
  disclaimerVi: string;
  structureVerified: boolean;
  timeLimitMinutes: number;
  passingPercent: number;
  maxAttempts: number;
  shuffleQuestions: boolean;
  isPublished: boolean;
  xpReward: number;
  createdAt: Date;
}

export interface ExamQuestionRecord {
  id: string;
  examId: string;
  questionId: string;
  orderIndex: number;
  pointsOverride: number | null;
}

export interface ExamAttemptRecord {
  id: string;
  userId: string;
  examId: string | null;
  customTitle: string | null;
  mode: string;
  status: string;
  questionIdsJson: string;
  answersJson: string;
  flaggedIdsJson: string;
  totalPoints: number;
  earnedPoints: number;
  scorePercent: number;
  passed: boolean;
  timeLimitMinutes: number;
  startedAt: Date;
  expiresAt: Date;
  submittedAt: Date | null;
  timeSpentSeconds: number;
  topicBreakdownJson: string;
  questionResultsJson: string;
  wrongQuestionIdsJson: string;
}

export interface CommunityPostRecord {
  id: string;
  userId: string;
  title: string;
  content: string;
  tag: string;
  upvotes: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunityCommentRecord {
  id: string;
  postId: string;
  userId: string;
  content: string;
  isInstructorPinned: boolean;
  createdAt: Date;
}

// ====================== STORAGE ENGINE ======================

const COLLECTIONS = [
  'users',
  'userBadges',
  'roadmaps',
  'roadmapStages',
  'courses',
  'chapters',
  'lessons',
  'lessonProgress',
  'lessonNotes',
  'lessonBookmarks',
  'flashcardReviews',
  'certifications',
  'labs',
  'labSubmissions',
  'caseStudies',
  'caseAttempts',
  'questions',
  'exams',
  'examQuestions',
  'examAttempts',
  'communityPosts',
  'communityComments',
] as const;

type CollectionName = (typeof COLLECTIONS)[number];

const STATIC_COLLECTIONS = new Set<CollectionName>([
  'roadmaps',
  'roadmapStages',
  'courses',
  'chapters',
  'lessons',
  'certifications',
  'labs',
  'caseStudies',
  'questions',
  'exams',
  'examQuestions',
]);

const DATE_FIELDS = new Set([
  'createdAt',
  'updatedAt',
  'lastActiveAt',
  'earnedAt',
  'completedAt',
  'nextReviewAt',
  'submittedAt',
  'startedAt',
  'expiresAt',
]);

const LOCAL_STORE_PATH = path.join(process.cwd(), '.firebase', 'local-dev-store.json');

const globalState = globalThis as unknown as {
  __lmCache?: Map<CollectionName, { docs: Map<string, Record<string, unknown>>; loadedAt: number }>;
  __lmSeedPromise?: Promise<void> | null;
  __lmSeeded?: boolean;
  __lmLocalStore?: Record<string, Record<string, Record<string, unknown>>> | null;
};

function getCache() {
  if (!globalState.__lmCache) globalState.__lmCache = new Map();
  return globalState.__lmCache;
}

function genId(): string {
  return 'lm_' + crypto.randomBytes(10).toString('hex');
}

function reviveValue(key: string, val: unknown): unknown {
  if (val === null || val === undefined) return val;
  if (val instanceof Date) return val;
  if (typeof val === 'object' && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate();
  }
  if (DATE_FIELDS.has(key) && typeof val === 'string') {
    const d = new Date(val);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return val;
}

function hydrateDoc<T>(raw: Record<string, unknown>, id: string): T {
  const out: Record<string, unknown> = { id };
  for (const [k, v] of Object.entries(raw)) {
    out[k] = reviveValue(k, v);
  }
  return out as T;
}

function serializeForStorage(doc: Record<string, unknown>, mode: 'firestore' | 'json'): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc)) {
    if (v === undefined) continue;
    if (mode === 'json' && v instanceof Date) {
      out[k] = v.toISOString();
    } else {
      out[k] = v;
    }
  }
  return out;
}

function readLocalStore(): Record<string, Record<string, Record<string, unknown>>> {
  if (globalState.__lmLocalStore) return globalState.__lmLocalStore;
  try {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, 'utf8'));
      globalState.__lmLocalStore = parsed;
      return parsed;
    }
  } catch {
    // start fresh
  }
  const fresh: Record<string, Record<string, Record<string, unknown>>> = {};
  for (const c of COLLECTIONS) fresh[c] = {};
  fresh._meta = {};
  globalState.__lmLocalStore = fresh;
  return fresh;
}

function writeLocalStore(store: Record<string, Record<string, Record<string, unknown>>>) {
  globalState.__lmLocalStore = store;
  try {
    fs.mkdirSync(path.dirname(LOCAL_STORE_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist local dev store:', err);
  }
}

function assertDbOrFallback(): { mode: 'firestore'; fsDb: FirebaseFirestore.Firestore } | { mode: 'local' } {
  const fsDb = getFirestoreDb();
  if (fsDb) return { mode: 'firestore', fsDb };
  if (process.env.VERCEL === '1') {
    throw new Error(
      'Firebase Firestore chưa được cấu hình trên Vercel! Vui lòng thêm biến môi trường FIREBASE_SERVICE_ACCOUNT_BASE64 (hoặc FIREBASE_SERVICE_ACCOUNT_JSON) và JWT_SECRET trong Vercel Project Settings -> Environment Variables rồi Redeploy.'
    );
  }
  return { mode: 'local' };
}

async function getCollectionDocs(name: CollectionName): Promise<Map<string, Record<string, unknown>>> {
  await ensureSeeded();
  return loadCollectionRaw(name);
}

async function loadCollectionRaw(name: CollectionName): Promise<Map<string, Record<string, unknown>>> {
  const backend = assertDbOrFallback();
  if (backend.mode === 'local') {
    const store = readLocalStore();
    const bucket = store[name] || {};
    const map = new Map<string, Record<string, unknown>>();
    for (const [id, raw] of Object.entries(bucket)) {
      map.set(id, hydrateDoc<Record<string, unknown>>(raw, id));
    }
    return map;
  }

  const cache = getCache();
  const ttl = STATIC_COLLECTIONS.has(name) ? 180_000 : 25_000;
  const cached = cache.get(name);
  if (cached && Date.now() - cached.loadedAt < ttl) {
    return cached.docs;
  }

  const snap = await backend.fsDb.collection(name).get();
  const docs = new Map<string, Record<string, unknown>>();
  for (const docSnap of snap.docs) {
    docs.set(docSnap.id, hydrateDoc<Record<string, unknown>>(docSnap.data(), docSnap.id));
  }
  cache.set(name, { docs, loadedAt: Date.now() });
  return docs;
}

async function setDoc(name: CollectionName, id: string, data: Record<string, unknown>) {
  const backend = assertDbOrFallback();
  const withId = { ...data, id };
  if (backend.mode === 'local') {
    const store = readLocalStore();
    if (!store[name]) store[name] = {};
    store[name][id] = serializeForStorage(withId, 'json');
    writeLocalStore(store);
    return;
  }

  await backend.fsDb.collection(name).doc(id).set(serializeForStorage(withId, 'firestore'));
  const cached = getCache().get(name);
  if (cached) {
    cached.docs.set(id, hydrateDoc(withId, id));
  }
}

async function deleteDocById(name: CollectionName, id: string) {
  const backend = assertDbOrFallback();
  if (backend.mode === 'local') {
    const store = readLocalStore();
    if (store[name]) {
      delete store[name][id];
      writeLocalStore(store);
    }
    return;
  }

  await backend.fsDb.collection(name).doc(id).delete();
  const cached = getCache().get(name);
  if (cached) cached.docs.delete(id);
}

// ====================== AUTO-SEED ENGINE ======================

export async function runFullSeed(force = false): Promise<{ backend: string; counts: Record<string, number> }> {
  const backend = assertDbOrFallback();
  const markerId = 'seed_v1';

  if (!force) {
    if (backend.mode === 'firestore') {
      const marker = await backend.fsDb.collection('_meta').doc(markerId).get();
      if (marker.exists) return { backend: 'firestore', counts: {} };
    } else {
      const store = readLocalStore();
      if (store._meta?.[markerId]) return { backend: 'local', counts: {} };
    }
  }

  const now = new Date();
  const writes: Array<{ col: CollectionName; id: string; data: Record<string, unknown> }> = [];

  // Existing users preserve IDs on force re-seed
  const existingUsers =
    backend.mode === 'firestore'
      ? await backend.fsDb.collection('users').get()
      : null;
  const userIdByEmail = new Map<string, string>();
  if (existingUsers) {
    for (const d of existingUsers.docs) {
      const em = String(d.data().email || '');
      if (em) userIdByEmail.set(em, d.id);
    }
  } else {
    const store = readLocalStore();
    for (const [id, raw] of Object.entries(store.users || {})) {
      const em = String(raw.email || '');
      if (em) userIdByEmail.set(em, id);
    }
  }

  const adminId = userIdByEmail.get('admin@logimaster.vn') || 'usr_admin_01';
  const instructorId = userIdByEmail.get('instructor@logimaster.vn') || 'usr_instructor_01';
  const learnerId = userIdByEmail.get('learner@logimaster.vn') || 'usr_learner_01';

  const seedUser = async (
    id: string,
    email: string,
    plainPass: string,
    extra: Partial<UserRecord>
  ) => {
    if (userIdByEmail.has(email) && !force) return;
    const passwordHash = await bcrypt.hash(plainPass, 10);
    writes.push({
      col: 'users',
      id,
      data: {
        id,
        email,
        passwordHash,
        active: true,
        preferredLang: 'vi',
        weeklyGoalHours: 8,
        lastActiveAt: now,
        createdAt: now,
        updatedAt: now,
        ...extra,
      },
    });
  };

  await seedUser(adminId, 'admin@logimaster.vn', 'Admin@123', {
    name: 'Quản trị viên Hệ thống',
    role: 'ADMIN',
    xp: 3200,
    streakDays: 21,
    studyMinutes: 2400,
    careerGoal: 'Supply Chain Manager',
    selectedRoadmapSlug: 'supply-chain-planning',
    bio: 'Quản trị nội dung, ngân hàng đề thi và hệ thống LogiMaster Academy.',
  });
  await seedUser(instructorId, 'instructor@logimaster.vn', 'Instructor@123', {
    name: 'ThS. Nguyễn Minh Quân (Giảng viên FIATA)',
    role: 'INSTRUCTOR',
    xp: 2800,
    streakDays: 14,
    studyMinutes: 1900,
    careerGoal: 'Freight Forwarding Expert',
    selectedRoadmapSlug: 'freight-forwarding',
    bio: 'Giảng viên đào tạo Giao nhận Quốc tế, Hải quan và Quản trị Chuỗi cung ứng (12+ năm kinh nghiệm thực tế).',
  });
  await seedUser(learnerId, 'learner@logimaster.vn', 'Learner@123', {
    name: 'Trần Thảo Vy',
    role: 'LEARNER',
    xp: 480,
    streakDays: 6,
    studyMinutes: 465,
    weeklyGoalHours: 8,
    careerGoal: 'Freight Forwarding Specialist',
    selectedRoadmapSlug: 'freight-forwarding',
    bio: 'Sinh viên năm cuối ngành Logistics & Quản lý Chuỗi cung ứng – mục tiêu chinh phục FIATA Diploma.',
  });

  // Certifications
  for (const c of CERTIFICATIONS_DATA) {
    const id = `cert_${c.slug}`;
    writes.push({
      col: 'certifications',
      id,
      data: {
        id,
        slug: c.slug,
        code: c.code,
        titleVi: c.titleVi,
        titleEn: c.titleEn,
        issuer: c.issuer,
        officialUrl: c.officialUrl,
        eligibilityVi: c.eligibilityVi,
        examFormatVi: c.examFormatVi,
        structureVerified: c.structureVerified,
        verificationNoteVi: c.verificationNoteVi,
        durationMinutes: c.durationMinutes,
        totalQuestions: c.totalQuestions,
        passingCriteriaVi: c.passingCriteriaVi,
        modulesJson: JSON.stringify(c.modules),
        prepRoadmapJson: JSON.stringify(c.prepRoadmap),
        referencesJson: JSON.stringify(c.references),
        relatedExamSlug: c.relatedExamSlug,
        accentColor: c.accentColor,
        orderIndex: c.orderIndex,
        createdAt: now,
      },
    });
  }

  // Roadmaps & Stages
  for (const r of ROADMAPS_DATA) {
    const roadmapId = `rm_${r.slug}`;
    writes.push({
      col: 'roadmaps',
      id: roadmapId,
      data: {
        id: roadmapId,
        slug: r.slug,
        titleVi: r.titleVi,
        titleEn: r.titleEn,
        category: r.category,
        icon: r.icon,
        accentColor: r.accentColor,
        descriptionVi: r.descriptionVi,
        descriptionEn: r.descriptionEn,
        targetRolesJson: JSON.stringify(r.targetRoles),
        estimatedWeeks: r.estimatedWeeks,
        orderIndex: r.orderIndex,
        createdAt: now,
      },
    });
    for (const s of r.stages) {
      const stageId = `rms_${r.slug}_${s.level}`;
      writes.push({
        col: 'roadmapStages',
        id: stageId,
        data: {
          id: stageId,
          roadmapId,
          level: s.level,
          code: s.code,
          nodeLabelVi: s.nodeLabelVi,
          nodeLabelEn: s.nodeLabelEn,
          titleVi: s.titleVi,
          titleEn: s.titleEn,
          descriptionVi: s.descriptionVi,
          descriptionEn: s.descriptionEn,
          requiredKnowledgeJson: JSON.stringify(s.requiredKnowledge),
          targetSkillsJson: JSON.stringify(s.targetSkills),
          lessonSlugsJson: JSON.stringify(s.lessonSlugs),
          exercisesJson: JSON.stringify(s.exercises),
          labSlugsJson: JSON.stringify(s.labSlugs),
          caseSlugsJson: JSON.stringify(s.caseSlugs),
          examSlug: s.examSlug,
          certSlugsJson: JSON.stringify(s.certSlugs),
          unlockMinXp: s.unlockMinXp,
          unlockCriteriaVi: s.unlockCriteriaVi,
          unlockCriteriaEn: s.unlockCriteriaEn,
        },
      });
    }
  }

  // Courses, Chapters & Lessons
  const lessonIdBySlug = new Map<string, string>();
  for (const c of COURSES_DATA) {
    const courseId = `crs_${c.slug}`;
    writes.push({
      col: 'courses',
      id: courseId,
      data: {
        id: courseId,
        slug: c.slug,
        termNumber: c.termNumber,
        termTitleVi: c.termTitleVi,
        termTitleEn: c.termTitleEn,
        domain: c.domain,
        titleVi: c.titleVi,
        titleEn: c.titleEn,
        level: c.level,
        summaryVi: c.summaryVi,
        summaryEn: c.summaryEn,
        estimatedHours: c.estimatedHours,
        certTagsJson: JSON.stringify(c.certTags),
        accentColor: c.accentColor,
        orderIndex: c.orderIndex,
        published: true,
        createdAt: now,
      },
    });
    for (let ci = 0; ci < c.chapters.length; ci++) {
      const ch = c.chapters[ci];
      const chapterId = `ch_${c.slug}_${ch.code}`;
      writes.push({
        col: 'chapters',
        id: chapterId,
        data: {
          id: chapterId,
          courseId,
          code: ch.code,
          titleVi: ch.titleVi,
          titleEn: ch.titleEn,
          descriptionVi: ch.descriptionVi,
          orderIndex: ci,
        },
      });
      for (let li = 0; li < ch.lessons.length; li++) {
        const l = ch.lessons[li];
        const lessonId = `lsn_${l.slug}`;
        lessonIdBySlug.set(l.slug, lessonId);
        writes.push({
          col: 'lessons',
          id: lessonId,
          data: {
            id: lessonId,
            slug: l.slug,
            chapterId,
            titleVi: l.titleVi,
            titleEn: l.titleEn,
            blueprintCode: l.blueprintCode,
            estimatedMinutes: l.estimatedMinutes,
            orderIndex: li,
            published: true,
            objectivesJson: JSON.stringify(l.objectives),
            foundationVi: l.foundationVi,
            internationalStdVi: l.internationalStdVi,
            vietnamPracticeVi: l.vietnamPracticeVi,
            vietnamUpdatedDate: l.vietnamUpdatedDate,
            extendedInsightVi: l.extendedInsightVi,
            examplesJson: JSON.stringify(l.examples),
            workflowStepsJson: JSON.stringify(l.workflowSteps),
            terminologyJson: JSON.stringify(l.terminology),
            diagramConfigJson: JSON.stringify(l.diagramConfig),
            mindmapJson: JSON.stringify(l.mindmap),
            exercisesJson: JSON.stringify(l.exercises),
            inlineQuizJson: JSON.stringify(l.inlineQuiz),
            referencesJson: JSON.stringify(l.references),
            relatedLabSlug: l.relatedLabSlug || null,
            relatedCaseSlug: l.relatedCaseSlug || null,
            xpReward: l.xpReward,
            createdAt: now,
            updatedAt: now,
          },
        });
      }
    }
  }

  // Labs
  for (const lab of LABS_DATA) {
    const id = `lab_${lab.slug}`;
    writes.push({
      col: 'labs',
      id,
      data: {
        id,
        slug: lab.slug,
        code: lab.code,
        labType: lab.labType,
        domain: lab.domain,
        difficulty: lab.difficulty,
        titleVi: lab.titleVi,
        titleEn: lab.titleEn,
        summaryVi: lab.summaryVi,
        summaryEn: lab.summaryEn,
        objectivesJson: JSON.stringify(lab.objectives),
        prerequisitesVi: lab.prerequisitesVi,
        inputDataJson: JSON.stringify(lab.inputData),
        workspaceConfigJson: JSON.stringify(lab.fields),
        hintsJson: JSON.stringify(lab.hints),
        modelSolutionJson: JSON.stringify(lab.modelSolution),
        simulationNoticeVi: lab.simulationNoticeVi || null,
        estimatedMinutes: lab.estimatedMinutes,
        passScore: lab.passScore,
        xpReward: lab.xpReward,
        relatedLessonSlug: lab.relatedLessonSlug,
        published: true,
        orderIndex: lab.orderIndex,
        createdAt: now,
      },
    });
  }

  // Case Studies
  for (const cs of CASES_DATA) {
    const id = `case_${cs.slug}`;
    writes.push({
      col: 'caseStudies',
      id,
      data: {
        id,
        slug: cs.slug,
        code: cs.code,
        domain: cs.domain,
        level: cs.level,
        titleVi: cs.titleVi,
        titleEn: cs.titleEn,
        contextVi: cs.contextVi,
        learnerRoleVi: cs.learnerRoleVi,
        objectivesJson: JSON.stringify(cs.objectives),
        inputDataJson: JSON.stringify(cs.inputData),
        problemTriggerVi: cs.problemTriggerVi,
        decisionNodesJson: JSON.stringify(cs.decisionNodes),
        optimalSolutionVi: cs.optimalSolutionVi,
        takeawaysJson: JSON.stringify(cs.takeaways),
        rubricWeightsJson: JSON.stringify(cs.rubricWeights),
        rubricKeywordsJson: JSON.stringify(cs.rubricKeywords),
        relatedLessonSlug: cs.relatedLessonSlug,
        relatedLabSlug: cs.relatedLabSlug,
        estimatedMinutes: cs.estimatedMinutes,
        xpReward: cs.xpReward,
        published: true,
        createdAt: now,
      },
    });
  }

  // Questions & Exams
  const qIdByCode = new Map<string, string>();
  for (const q of QUESTIONS_DATA) {
    const id = `q_${q.code}`;
    qIdByCode.set(q.code, id);
    writes.push({
      col: 'questions',
      id,
      data: {
        id,
        code: q.code,
        type: q.type,
        domain: q.domain,
        topic: q.topic,
        certSlug: q.certSlug || null,
        moduleCode: q.moduleCode || null,
        difficulty: q.difficulty,
        promptVi: q.promptVi,
        promptEn: q.promptEn,
        exhibitJson: q.exhibit ? JSON.stringify(q.exhibit) : null,
        optionsJson: JSON.stringify(q.options ?? []),
        correctAnswerJson: JSON.stringify(q.correctAnswer),
        explanationVi: q.explanationVi,
        explanationEn: q.explanationEn,
        distractorNotesJson: q.distractorNotes ? JSON.stringify(q.distractorNotes) : null,
        sourceCitation: q.sourceCitation,
        points: q.points,
        relatedLessonSlug: q.relatedLessonSlug || null,
        relatedLabSlug: q.relatedLabSlug || null,
        createdAt: now,
      },
    });
  }

  for (const ex of EXAMS_DATA) {
    const examId = `ex_${ex.slug}`;
    writes.push({
      col: 'exams',
      id: examId,
      data: {
        id: examId,
        slug: ex.slug,
        titleVi: ex.titleVi,
        titleEn: ex.titleEn,
        examType: ex.examType,
        certSlug: ex.certSlug || null,
        domain: ex.domain,
        descriptionVi: ex.descriptionVi,
        disclaimerVi: ex.disclaimerVi,
        structureVerified: ex.structureVerified,
        timeLimitMinutes: ex.timeLimitMinutes,
        passingPercent: ex.passingPercent,
        maxAttempts: ex.maxAttempts,
        shuffleQuestions: true,
        isPublished: true,
        xpReward: ex.xpReward,
        createdAt: now,
      },
    });
    for (let i = 0; i < ex.questionCodes.length; i++) {
      const qId = qIdByCode.get(ex.questionCodes[i]);
      if (qId) {
        const eqId = `eq_${ex.slug}_${i}`;
        writes.push({
          col: 'examQuestions',
          id: eqId,
          data: { id: eqId, examId, questionId: qId, orderIndex: i, pointsOverride: null },
        });
      }
    }
  }

  // Demo Learner Sample Progress, Badges, Flashcards, Lab Submission & Community Posts
  const firstLessonId = lessonIdBySlug.get('incoterms-2020-mastery');
  const secondLessonId = lessonIdBySlug.get('international-sales-contract-lc');
  const thirdLessonId = lessonIdBySlug.get('ocean-freight-fcl-lcl-bl');

  if (firstLessonId) {
    writes.push({
      col: 'lessonProgress',
      id: `lp_${learnerId}_${firstLessonId}`,
      data: {
        id: `lp_${learnerId}_${firstLessonId}`,
        userId: learnerId,
        lessonId: firstLessonId,
        status: 'COMPLETED',
        quizScore: 100,
        timeSpentMin: 28,
        completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        updatedAt: now,
      },
    });
    writes.push({
      col: 'lessonNotes',
      id: `ln_${learnerId}_${firstLessonId}`,
      data: {
        id: `ln_${learnerId}_${firstLessonId}`,
        userId: learnerId,
        lessonId: firstLessonId,
        content: 'Nhớ bẫy thi kinh điển: CIP mặc định ICC (A), CIF mặc định ICC (C). Hàng container nên dùng FCA thay FOB.',
        updatedAt: now,
      },
    });
    writes.push({
      col: 'lessonBookmarks',
      id: `lb_${learnerId}_${firstLessonId}`,
      data: {
        id: `lb_${learnerId}_${firstLessonId}`,
        userId: learnerId,
        lessonId: firstLessonId,
        createdAt: now,
      },
    });
  }
  if (secondLessonId) {
    writes.push({
      col: 'lessonProgress',
      id: `lp_${learnerId}_${secondLessonId}`,
      data: {
        id: `lp_${learnerId}_${secondLessonId}`,
        userId: learnerId,
        lessonId: secondLessonId,
        status: 'COMPLETED',
        quizScore: 85,
        timeSpentMin: 25,
        completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        updatedAt: now,
      },
    });
  }
  if (thirdLessonId) {
    writes.push({
      col: 'lessonProgress',
      id: `lp_${learnerId}_${thirdLessonId}`,
      data: {
        id: `lp_${learnerId}_${thirdLessonId}`,
        userId: learnerId,
        lessonId: thirdLessonId,
        status: 'IN_PROGRESS',
        quizScore: null,
        timeSpentMin: 12,
        completedAt: null,
        updatedAt: now,
      },
    });
  }

  for (const b of [
    { code: 'FIRST_LESSON', titleVi: 'Bước Khởi Đầu', titleEn: 'First Step', description: 'Hoàn thành bài học đầu tiên.', icon: 'BookOpen', color: 'teal' },
    { code: 'FIRST_LAB', titleVi: 'Thực Chiến Nghiệp Vụ', titleEn: 'Lab Operator', description: 'Hoàn thành bài Lab thực hành đầu tiên.', icon: 'FlaskConical', color: 'orange' },
  ]) {
    const id = `ub_${learnerId}_${b.code}`;
    writes.push({
      col: 'userBadges',
      id,
      data: { id, userId: learnerId, ...b, earnedAt: now },
    });
  }

  writes.push({
    col: 'labSubmissions',
    id: `lsub_seed_quo_01`,
    data: {
      id: 'lsub_seed_quo_01',
      userId: learnerId,
      labId: 'lab_freight-quotation-lab',
      answersJson: JSON.stringify({ lcl_cbm: 14.4, lcl_gw_mt: 2.64, lcl_rt: 14.4, lcl_total_quote: 424.2, air_vw: 120, air_base_freight: 372 }),
      score: 85,
      maxScore: 100,
      passed: true,
      hintsUsed: 1,
      attemptNumber: 1,
      feedbackJson: JSON.stringify({ summaryVi: 'Đạt yêu cầu! Bạn hoàn thành xuất sắc 5/6 chỉ tiêu tính cước.' }),
      submittedAt: now,
    },
  });

  const seedCards = [
    { termEn: 'SOLAS VGM', termVi: 'Khối lượng toàn bộ xác nhận của container', definitionVi: 'VGM = Gross Weight hàng + bao bì/chèn lót + Tare Weight container (bắt buộc trước khi xếp tàu).', domain: 'Ocean Freight', lessonSlug: 'maritime-containers-iso6346' },
    { termEn: 'Demurrage (DEM)', termVi: 'Phí lưu container tại cảng', definitionVi: 'Phí hãng tàu thu khi giữ container quá Free Time bên trong bãi cảng.', domain: 'Ocean Freight', lessonSlug: 'ocean-freight-fcl-lcl-bl' },
    { termEn: 'Detention (DET)', termVi: 'Phí lưu vỏ container ngoài cảng', definitionVi: 'Phí hãng tàu thu khi khách giữ container quá Free Time ngoài cảng (tại kho).', domain: 'Ocean Freight', lessonSlug: 'ocean-freight-fcl-lcl-bl' },
    { termEn: 'FEFO', termVi: 'Hết hạn trước xuất trước', definitionVi: 'First Expired, First Out — ưu tiên xuất lô có hạn sử dụng gần nhất.', domain: 'Warehouse', lessonSlug: 'warehouse-wms-fifo-fefo' },
    { termEn: 'EOQ', termVi: 'Lượng đặt hàng kinh tế', definitionVi: '√[(2 × D × S) / H] — tối thiểu hóa tổng chi phí đặt hàng + lưu kho.', domain: 'Supply Chain', lessonSlug: 'demand-planning-eoq-mrp' },
    { termEn: 'Incoterms® CIP vs CIF', termVi: 'Bảo hiểm CIP và CIF (2020)', definitionVi: 'CIP yêu cầu bảo hiểm tối thiểu ICC (A); CIF giữ nguyên ICC (C).', domain: 'Incoterms', lessonSlug: 'incoterms-2020-mastery' },
  ];
  for (let i = 0; i < seedCards.length; i++) {
    const fc = seedCards[i];
    const id = `fc_${learnerId}_${i}`;
    writes.push({
      col: 'flashcardReviews',
      id,
      data: {
        id,
        userId: learnerId,
        ...fc,
        easeFactor: 2.5,
        intervalDays: 1,
        repetitions: 0,
        lastResult: 'NEW',
        nextReviewAt: new Date(Date.now() - 3600 * 1000),
        updatedAt: now,
      },
    });
  }

  for (let pi = 0; pi < COMMUNITY_POSTS_SEED.length; pi++) {
    const p = COMMUNITY_POSTS_SEED[pi];
    const postId = `post_seed_${pi + 1}`;
    writes.push({
      col: 'communityPosts',
      id: postId,
      data: {
        id: postId,
        userId: learnerId,
        title: p.title,
        content: p.content,
        tag: p.tag,
        upvotes: p.upvotes,
        createdAt: new Date(Date.now() - (pi + 1) * 3600 * 1000),
        updatedAt: now,
      },
    });
    for (let ci = 0; ci < p.comments.length; ci++) {
      const cm = p.comments[ci];
      const cmId = `cm_seed_${pi + 1}_${ci + 1}`;
      writes.push({
        col: 'communityComments',
        id: cmId,
        data: {
          id: cmId,
          postId,
          userId: cm.authorRole === 'INSTRUCTOR' ? instructorId : adminId,
          content: cm.content,
          isInstructorPinned: cm.pinned,
          createdAt: now,
        },
      });
    }
  }

  // Commit in chunked batches (<= 400 ops/batch for Firestore 500-op limit)
  const counts: Record<string, number> = {};
  for (const w of writes) counts[w.col] = (counts[w.col] || 0) + 1;

  if (backend.mode === 'firestore') {
    const CHUNK = 400;
    for (let i = 0; i < writes.length; i += CHUNK) {
      const batch = backend.fsDb.batch();
      const slice = writes.slice(i, i + CHUNK);
      for (const w of slice) {
        const ref = backend.fsDb.collection(w.col).doc(w.id);
        batch.set(ref, serializeForStorage(w.data, 'firestore'), { merge: true });
      }
      await batch.commit();
    }
    await backend.fsDb.collection('_meta').doc(markerId).set({ seededAt: now, totalDocs: writes.length });
    getCache().clear();
    return { backend: 'firestore', counts };
  }

  const store = readLocalStore();
  for (const w of writes) {
    if (!store[w.col]) store[w.col] = {};
    store[w.col][w.id] = serializeForStorage(w.data, 'json');
  }
  store._meta = { ...(store._meta || {}), [markerId]: { seededAt: now.toISOString(), totalDocs: writes.length } };
  writeLocalStore(store);
  return { backend: 'local', counts };
}

async function ensureSeeded() {
  if (globalState.__lmSeeded) return;
  if (!globalState.__lmSeedPromise) {
    globalState.__lmSeedPromise = runFullSeed(false)
      .then(() => {
        globalState.__lmSeeded = true;
      })
      .catch((err) => {
        globalState.__lmSeedPromise = null;
        throw err;
      });
  }
  await globalState.__lmSeedPromise;
}

// ====================== QUERY HELPERS ======================

type WhereInput = Record<string, unknown> | undefined;
type OrderByInput = Record<string, 'asc' | 'desc'> | Array<Record<string, 'asc' | 'desc'>> | undefined;

function matchWhere(doc: Record<string, unknown>, where: WhereInput): boolean {
  if (!where) return true;
  for (const [k, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    // Handle Prisma compound unique key objects
    if (
      k === 'userId_code' ||
      k === 'roadmapId_level' ||
      k === 'courseId_code' ||
      k === 'userId_lessonId' ||
      k === 'userId_termEn' ||
      k === 'examId_questionId'
    ) {
      if (!matchWhere(doc, cond as Record<string, unknown>)) return false;
      continue;
    }

    const val = doc[k];
    if (cond !== null && typeof cond === 'object' && !(cond instanceof Date) && !Array.isArray(cond)) {
      const ops = cond as { gt?: unknown; lte?: unknown; gte?: unknown; lt?: unknown; in?: unknown[]; startsWith?: string };
      if (ops.gt !== undefined) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = ops.gt instanceof Date ? ops.gt.getTime() : Number(ops.gt);
        if (!(a > b)) return false;
      }
      if (ops.gte !== undefined) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = ops.gte instanceof Date ? ops.gte.getTime() : Number(ops.gte);
        if (!(a >= b)) return false;
      }
      if (ops.lt !== undefined) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = ops.lt instanceof Date ? ops.lt.getTime() : Number(ops.lt);
        if (!(a < b)) return false;
      }
      if (ops.lte !== undefined) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = ops.lte instanceof Date ? ops.lte.getTime() : Number(ops.lte);
        if (!(a <= b)) return false;
      }
      if (ops.in !== undefined) {
        if (!ops.in.includes(val)) return false;
      }
      if (ops.startsWith !== undefined) {
        if (typeof val !== 'string' || !val.startsWith(ops.startsWith)) return false;
      }
      continue;
    }

    if (val !== cond) return false;
  }
  return true;
}

function compareValues(a: unknown, b: unknown): number {
  const va = a instanceof Date ? a.getTime() : a ?? '';
  const vb = b instanceof Date ? b.getTime() : b ?? '';
  if (va < vb) return -1;
  if (va > vb) return 1;
  return 0;
}

function sortDocs<T extends Record<string, unknown>>(docs: T[], orderBy: OrderByInput): T[] {
  if (!orderBy) return docs;
  const rules = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...docs].sort((a, b) => {
    for (const rule of rules) {
      for (const [k, dir] of Object.entries(rule)) {
        const cmp = compareValues(a[k], b[k]);
        if (cmp !== 0) return dir === 'desc' ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function applySelect<T extends Record<string, unknown>>(doc: T, select?: Record<string, unknown>): T {
  if (!select) return doc;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = doc[k];
  }
  return out as T;
}

function applyUpdateData(existing: Record<string, unknown>, data: Record<string, unknown>, touchUpdatedAt: boolean) {
  const next = { ...existing };
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v !== null && typeof v === 'object' && !(v instanceof Date) && 'increment' in v) {
      const inc = Number((v as { increment: number }).increment || 0);
      next[k] = Number(existing[k] || 0) + inc;
    } else {
      next[k] = reviveValue(k, v);
    }
  }
  if (touchUpdatedAt) next.updatedAt = new Date();
  return next;
}

// ====================== RELATION RESOLVER ======================

async function hydrateRelations(
  col: CollectionName,
  doc: Record<string, unknown>,
  include?: Record<string, unknown>,
  select?: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const copy = { ...doc };
  const includeCount =
    (include?._count as { select?: Record<string, boolean> } | undefined)?.select ||
    (select?._count as { select?: Record<string, boolean> } | undefined)?.select;

  if (col === 'userBadges' || col === 'certifications' || col === 'roadmapStages' || col === 'labs' || col === 'caseStudies' || col === 'questions' || col === 'flashcardReviews' || col === 'lessonNotes' || col === 'lessonBookmarks') {
    return select ? applySelect(copy, select) : copy;
  }

  if (col === 'users' && (include || includeCount)) {
    if (include?.lessonProgress) {
      const cfg = include.lessonProgress as { where?: WhereInput };
      const all = Array.from((await getCollectionDocs('lessonProgress')).values()).filter((d) => d.userId === doc.id);
      copy.lessonProgress = all.filter((d) => matchWhere(d, cfg?.where));
    }
    if (include?.labSubmissions) {
      const cfg = include.labSubmissions as { where?: WhereInput };
      const all = Array.from((await getCollectionDocs('labSubmissions')).values()).filter((d) => d.userId === doc.id);
      copy.labSubmissions = all.filter((d) => matchWhere(d, cfg?.where));
    }
    if (include?.caseAttempts) {
      const all = Array.from((await getCollectionDocs('caseAttempts')).values()).filter((d) => d.userId === doc.id);
      copy.caseAttempts = all;
    }
    if (include?.examAttempts) {
      const cfg = include.examAttempts as { where?: WhereInput };
      const all = Array.from((await getCollectionDocs('examAttempts')).values()).filter((d) => d.userId === doc.id);
      copy.examAttempts = all.filter((d) => matchWhere(d, cfg?.where));
    }
    if (includeCount) {
      const counts: Record<string, number> = {};
      if (includeCount.lessonProgress) counts.lessonProgress = Array.from((await getCollectionDocs('lessonProgress')).values()).filter((d) => d.userId === doc.id).length;
      if (includeCount.labSubmissions) counts.labSubmissions = Array.from((await getCollectionDocs('labSubmissions')).values()).filter((d) => d.userId === doc.id).length;
      if (includeCount.caseAttempts) counts.caseAttempts = Array.from((await getCollectionDocs('caseAttempts')).values()).filter((d) => d.userId === doc.id).length;
      if (includeCount.examAttempts) counts.examAttempts = Array.from((await getCollectionDocs('examAttempts')).values()).filter((d) => d.userId === doc.id).length;
      copy._count = counts;
    }
  }

  if (col === 'roadmaps') {
    if (include?.stages) {
      const cfg = include.stages as { orderBy?: OrderByInput };
      let stages = Array.from((await getCollectionDocs('roadmapStages')).values()).filter((s) => s.roadmapId === doc.id);
      stages = sortDocs(stages, cfg?.orderBy || { level: 'asc' });
      copy.stages = stages;
    }
    if (includeCount?.stages) {
      const cnt = Array.from((await getCollectionDocs('roadmapStages')).values()).filter((s) => s.roadmapId === doc.id).length;
      copy._count = { stages: cnt };
    }
  }

  if (col === 'courses' && include?.chapters) {
    const chCfg = include.chapters as { orderBy?: OrderByInput; include?: Record<string, unknown> };
    let chapters = Array.from((await getCollectionDocs('chapters')).values()).filter((ch) => ch.courseId === doc.id);
    chapters = sortDocs(chapters, chCfg?.orderBy || { orderIndex: 'asc' });
    if (chCfg?.include?.lessons) {
      const lCfg = chCfg.include.lessons as { orderBy?: OrderByInput; select?: Record<string, unknown> };
      const allLessons = Array.from((await getCollectionDocs('lessons')).values());
      chapters = chapters.map((ch) => {
        let ls = allLessons.filter((l) => l.chapterId === ch.id);
        ls = sortDocs(ls, lCfg?.orderBy || { orderIndex: 'asc' });
        if (lCfg?.select) ls = ls.map((l) => applySelect(l, lCfg.select));
        return { ...ch, lessons: ls };
      });
    }
    copy.chapters = chapters;
  }

  if (col === 'lessons' && include?.chapter) {
    const chCfg = include.chapter as { include?: Record<string, unknown> };
    const ch = (await getCollectionDocs('chapters')).get(String(doc.chapterId));
    if (ch) {
      const chCopy = { ...ch };
      if (chCfg?.include?.course) {
        chCopy.course = (await getCollectionDocs('courses')).get(String(ch.courseId)) || null;
      }
      copy.chapter = chCopy;
    }
  }

  if (col === 'lessonProgress' && include?.lesson) {
    const lCfg = include.lesson as { include?: Record<string, unknown> };
    const l = (await getCollectionDocs('lessons')).get(String(doc.lessonId));
    if (l) {
      copy.lesson = lCfg?.include ? await hydrateRelations('lessons', l, lCfg.include) : l;
    }
  }

  if (col === 'labSubmissions' && include?.lab) {
    copy.lab = (await getCollectionDocs('labs')).get(String(doc.labId)) || null;
  }

  if (col === 'caseAttempts') {
    if (include?.caseStudy) {
      const cs = (await getCollectionDocs('caseStudies')).get(String(doc.caseStudyId)) || null;
      const csCfg = include.caseStudy as { select?: Record<string, unknown> };
      copy.caseStudy = cs && csCfg?.select ? applySelect(cs, csCfg.select) : cs;
    }
    if (include?.user) {
      const u = (await getCollectionDocs('users')).get(String(doc.userId)) || null;
      const uCfg = include.user as { select?: Record<string, unknown> };
      copy.user = u && uCfg?.select ? applySelect(u, uCfg.select) : u;
    }
  }

  if (col === 'exams') {
    if (include?.questions) {
      const qCfg = include.questions as { orderBy?: OrderByInput; include?: Record<string, unknown> };
      let eqs = Array.from((await getCollectionDocs('examQuestions')).values()).filter((eq) => eq.examId === doc.id);
      eqs = sortDocs(eqs, qCfg?.orderBy || { orderIndex: 'asc' });
      if (qCfg?.include?.question) {
        const qMap = await getCollectionDocs('questions');
        eqs = eqs.map((eq) => ({ ...eq, question: qMap.get(String(eq.questionId)) || null })).filter((eq) => eq.question);
      }
      copy.questions = eqs;
    }
    if (includeCount) {
      const counts: Record<string, number> = {};
      if (includeCount.questions) counts.questions = Array.from((await getCollectionDocs('examQuestions')).values()).filter((eq) => eq.examId === doc.id).length;
      if (includeCount.attempts) counts.attempts = Array.from((await getCollectionDocs('examAttempts')).values()).filter((ea) => ea.examId === doc.id).length;
      copy._count = counts;
    }
  }

  if (col === 'examAttempts' && include?.exam) {
    copy.exam = doc.examId ? (await getCollectionDocs('exams')).get(String(doc.examId)) || null : null;
  }

  if (col === 'communityPosts' && include) {
    const userMap = await getCollectionDocs('users');
    if (include.user) {
      const u = userMap.get(String(doc.userId)) || null;
      const uCfg = include.user as { select?: Record<string, unknown> };
      copy.user = u && uCfg?.select ? applySelect(u, uCfg.select) : u;
    }
    if (include.comments) {
      const cCfg = include.comments as { orderBy?: OrderByInput; include?: Record<string, unknown> };
      let cms = Array.from((await getCollectionDocs('communityComments')).values()).filter((c) => c.postId === doc.id);
      cms = sortDocs(cms, cCfg?.orderBy || { createdAt: 'asc' });
      if (cCfg?.include?.user) {
        const cuCfg = cCfg.include.user as { select?: Record<string, unknown> };
        cms = cms.map((c) => {
          const cu = userMap.get(String(c.userId)) || null;
          return { ...c, user: cu && cuCfg?.select ? applySelect(cu, cuCfg.select) : cu };
        });
      }
      copy.comments = cms;
    }
  }

  if (col === 'communityComments' && include?.user) {
    const u = (await getCollectionDocs('users')).get(String(doc.userId)) || null;
    const uCfg = include.user as { select?: Record<string, unknown> };
    copy.user = u && uCfg?.select ? applySelect(u, uCfg.select) : u;
  }

  if (select) {
    const selected = applySelect(copy, select);
    if (includeCount && copy._count) selected._count = copy._count;
    return selected;
  }

  return copy;
}

function makeDelegate(col: CollectionName, defaults: () => Record<string, unknown>, touchUpdatedAt = false) {
  return {
    async count(args?: { where?: WhereInput }): Promise<number> {
      const docs = await getCollectionDocs(col);
      return Array.from(docs.values()).filter((d) => matchWhere(d, args?.where)).length;
    },

    async findMany(args?: {
      where?: WhereInput;
      orderBy?: OrderByInput;
      take?: number;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any[]> {
      const docs = await getCollectionDocs(col);
      let list = Array.from(docs.values()).filter((d) => matchWhere(d, args?.where));
      list = sortDocs(list, args?.orderBy);
      if (typeof args?.take === 'number') list = list.slice(0, args.take);
      return Promise.all(list.map((d) => hydrateRelations(col, d, args?.include, args?.select)));
    },

    async findFirst(args?: {
      where?: WhereInput;
      orderBy?: OrderByInput;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any | null> {
      const list = await this.findMany({ ...args, take: 1 });
      return list[0] ?? null;
    },

    async findUnique(args: {
      where: WhereInput;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any | null> {
      const docs = await getCollectionDocs(col);
      if (args.where && typeof args.where.id === 'string' && Object.keys(args.where).length === 1) {
        const direct = docs.get(args.where.id);
        if (!direct) return null;
        return hydrateRelations(col, direct, args.include, args.select);
      }
      const found = Array.from(docs.values()).find((d) => matchWhere(d, args.where));
      if (!found) return null;
      return hydrateRelations(col, found, args.include, args.select);
    },

    async create(args: {
      data: Record<string, unknown>;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any> {
      await ensureSeeded();
      const id = typeof args.data.id === 'string' ? args.data.id : genId();
      const baseData = { ...args.data };
      const nestedChapters =
        col === 'courses' && baseData.chapters && typeof baseData.chapters === 'object' && 'create' in baseData.chapters
          ? (baseData.chapters as { create: Record<string, unknown> }).create
          : null;
      if (nestedChapters) delete baseData.chapters;

      const doc: Record<string, unknown> = { ...defaults(), ...baseData, id };
      for (const [k, v] of Object.entries(doc)) {
        doc[k] = reviveValue(k, v);
      }
      await setDoc(col, id, doc);

      if (nestedChapters) {
        const chId = genId();
        await setDoc('chapters', chId, {
          id: chId,
          courseId: id,
          orderIndex: 0,
          ...nestedChapters,
        });
      }

      return hydrateRelations(col, doc, args.include, args.select);
    },

    async update(args: {
      where: WhereInput;
      data: Record<string, unknown>;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any> {
      const existing = await this.findUnique({ where: args.where });
      if (!existing) throw new Error(`Record not found in ${col}`);
      const next = applyUpdateData(existing, args.data, touchUpdatedAt);
      await setDoc(col, String(existing.id), next);
      return hydrateRelations(col, next, args.include, args.select);
    },

    async upsert(args: {
      where: WhereInput;
      create: Record<string, unknown>;
      update: Record<string, unknown>;
      include?: Record<string, unknown>;
      select?: Record<string, unknown>;
    }): Promise<any> {
      const existing = await this.findUnique({ where: args.where });
      if (existing) {
        const next = applyUpdateData(existing, args.update, touchUpdatedAt);
        await setDoc(col, String(existing.id), next);
        return hydrateRelations(col, next, args.include, args.select);
      }
      return this.create({ data: args.create, include: args.include, select: args.select });
    },

    async delete(args: { where: WhereInput }): Promise<any> {
      const existing = await this.findUnique({ where: args.where });
      if (!existing) throw new Error(`Record not found in ${col}`);
      await deleteDocById(col, String(existing.id));
      return existing;
    },

    async deleteMany(args?: { where?: WhereInput }): Promise<{ count: number }> {
      const list = await this.findMany({ where: args?.where });
      for (const item of list) {
        await deleteDocById(col, String(item.id));
      }
      return { count: list.length };
    },
  };
}

// Drop-in typed `prisma` export backed by Firebase Cloud Firestore (with local JSON dev fallback)
export const prisma = {
  user: makeDelegate(
    'users',
    () => ({
      role: 'LEARNER',
      active: true,
      preferredLang: 'vi',
      careerGoal: null,
      selectedRoadmapSlug: null,
      weeklyGoalHours: 8,
      xp: 0,
      streakDays: 1,
      studyMinutes: 0,
      lastActiveAt: new Date(),
      bio: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    true
  ),
  userBadge: makeDelegate('userBadges', () => ({ color: 'teal', earnedAt: new Date() })),
  roadmap: makeDelegate('roadmaps', () => ({ category: 'CORE', accentColor: 'teal', targetRolesJson: '[]', estimatedWeeks: 16, orderIndex: 0, createdAt: new Date() })),
  roadmapStage: makeDelegate('roadmapStages', () => ({
    requiredKnowledgeJson: '[]',
    targetSkillsJson: '[]',
    lessonSlugsJson: '[]',
    exercisesJson: '[]',
    labSlugsJson: '[]',
    caseSlugsJson: '[]',
    examSlug: null,
    certSlugsJson: '[]',
    unlockMinXp: 0,
  })),
  course: makeDelegate('courses', () => ({
    termNumber: 1,
    level: 'BEGINNER',
    estimatedHours: 6,
    certTagsJson: '[]',
    accentColor: 'navy',
    orderIndex: 0,
    published: true,
    createdAt: new Date(),
  })),
  chapter: makeDelegate('chapters', () => ({ orderIndex: 0 })),
  lesson: makeDelegate(
    'lessons',
    () => ({
      blueprintCode: '',
      estimatedMinutes: 20,
      orderIndex: 0,
      published: true,
      objectivesJson: '[]',
      vietnamUpdatedDate: '2025-03-01',
      examplesJson: '[]',
      workflowStepsJson: '[]',
      terminologyJson: '[]',
      diagramConfigJson: '{}',
      mindmapJson: '{}',
      exercisesJson: '[]',
      inlineQuizJson: '[]',
      referencesJson: '[]',
      relatedLabSlug: null,
      relatedCaseSlug: null,
      xpReward: 40,
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
    true
  ),
  lessonProgress: makeDelegate(
    'lessonProgress',
    () => ({ status: 'IN_PROGRESS', quizScore: null, timeSpentMin: 15, completedAt: null, updatedAt: new Date() }),
    true
  ),
  lessonNote: makeDelegate('lessonNotes', () => ({ content: '', updatedAt: new Date() }), true),
  lessonBookmark: makeDelegate('lessonBookmarks', () => ({ createdAt: new Date() })),
  flashcardReview: makeDelegate(
    'flashcardReviews',
    () => ({
      lessonSlug: null,
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      lastResult: 'NEW',
      nextReviewAt: new Date(),
      updatedAt: new Date(),
    }),
    true
  ),
  certification: makeDelegate('certifications', () => ({
    structureVerified: true,
    durationMinutes: null,
    totalQuestions: null,
    modulesJson: '[]',
    prepRoadmapJson: '[]',
    referencesJson: '[]',
    relatedExamSlug: null,
    accentColor: 'navy',
    orderIndex: 0,
    createdAt: new Date(),
  })),
  lab: makeDelegate('labs', () => ({
    difficulty: 'INTERMEDIATE',
    objectivesJson: '[]',
    inputDataJson: '{}',
    workspaceConfigJson: '{}',
    hintsJson: '[]',
    modelSolutionJson: '{}',
    simulationNoticeVi: null,
    estimatedMinutes: 25,
    passScore: 70,
    xpReward: 100,
    relatedLessonSlug: null,
    published: true,
    orderIndex: 0,
    createdAt: new Date(),
  })),
  labSubmission: makeDelegate('labSubmissions', () => ({
    maxScore: 100,
    hintsUsed: 0,
    attemptNumber: 1,
    submittedAt: new Date(),
  })),
  caseStudy: makeDelegate('caseStudies', () => ({
    level: 'INTERMEDIATE',
    objectivesJson: '[]',
    inputDataJson: '{}',
    decisionNodesJson: '[]',
    takeawaysJson: '[]',
    rubricWeightsJson: '[]',
    rubricKeywordsJson: '[]',
    relatedLessonSlug: null,
    relatedLabSlug: null,
    estimatedMinutes: 20,
    xpReward: 90,
    published: true,
    createdAt: new Date(),
  })),
  caseAttempt: makeDelegate('caseAttempts', () => ({
    instructorScore: null,
    instructorFeedback: null,
    gradedByUserId: null,
    submittedAt: new Date(),
  })),
  question: makeDelegate('questions', () => ({
    certSlug: null,
    moduleCode: null,
    difficulty: 'INTERMEDIATE',
    exhibitJson: null,
    optionsJson: '[]',
    distractorNotesJson: null,
    sourceCitation: '',
    points: 10,
    relatedLessonSlug: null,
    relatedLabSlug: null,
    createdAt: new Date(),
  })),
  exam: makeDelegate('exams', () => ({
    certSlug: null,
    structureVerified: false,
    timeLimitMinutes: 30,
    passingPercent: 70,
    maxAttempts: 10,
    shuffleQuestions: true,
    isPublished: true,
    xpReward: 120,
    createdAt: new Date(),
  })),
  examQuestion: makeDelegate('examQuestions', () => ({ orderIndex: 0, pointsOverride: null })),
  examAttempt: makeDelegate('examAttempts', () => ({
    examId: null,
    customTitle: null,
    mode: 'SIMULATION',
    status: 'IN_PROGRESS',
    answersJson: '{}',
    flaggedIdsJson: '[]',
    totalPoints: 0,
    earnedPoints: 0,
    scorePercent: 0,
    passed: false,
    timeLimitMinutes: 30,
    startedAt: new Date(),
    expiresAt: new Date(),
    submittedAt: null,
    timeSpentSeconds: 0,
    topicBreakdownJson: '[]',
    questionResultsJson: '[]',
    wrongQuestionIdsJson: '[]',
  })),
  communityPost: makeDelegate(
    'communityPosts',
    () => ({ tag: 'Freight Forwarding', upvotes: 0, createdAt: new Date(), updatedAt: new Date() }),
    true
  ),
  communityComment: makeDelegate('communityComments', () => ({ isInstructorPinned: false, createdAt: new Date() })),
};
