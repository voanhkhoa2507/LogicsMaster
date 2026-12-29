import { CERTIFICATIONS_DATA } from '../../prisma/seed-data/certifications.data';
import { ROADMAPS_DATA } from '../../prisma/seed-data/roadmaps.data';
import { COURSES_DATA } from '../../prisma/seed-data/courses.data';
import { LABS_DATA } from '../../prisma/seed-data/labs.data';
import { CASES_DATA } from '../../prisma/seed-data/cases.data';
import { QUESTIONS_DATA, EXAMS_DATA } from '../../prisma/seed-data/questions-exams.data';
import { COMMUNITY_POSTS_SEED } from '../../prisma/seed-data/community.data';
import type { CmsExamOverride, CommunityPostItem } from './types';

export interface StaticCertification {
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
}

export interface StaticRoadmapStage {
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

export interface StaticRoadmap {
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
  stages: StaticRoadmapStage[];
}

export interface StaticLesson {
  id: string;
  slug: string;
  chapterId: string;
  courseId: string;
  courseSlug: string;
  courseTitleVi: string;
  courseDomain: string;
  chapterCode: string;
  chapterTitleVi: string;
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
}

export interface StaticChapter {
  id: string;
  courseId: string;
  code: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  orderIndex: number;
  lessons: StaticLesson[];
}

export interface StaticCourse {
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
  chapters: StaticChapter[];
}

export interface StaticLab {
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
}

export interface StaticCaseStudy {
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
}

export interface StaticQuestion {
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
}

export interface StaticExam {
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
  questionIds: string[];
}

// ====================== BUILD IN-MEMORY STATIC CATALOG (0 ms) ======================

export const STATIC_CERTIFICATIONS: StaticCertification[] = CERTIFICATIONS_DATA.map((c) => ({
  id: `cert_${c.slug}`,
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
})).sort((a, b) => a.orderIndex - b.orderIndex);

export const STATIC_ROADMAPS: StaticRoadmap[] = ROADMAPS_DATA.map((r) => {
  const roadmapId = `rm_${r.slug}`;
  return {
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
    stages: r.stages
      .map((s) => ({
        id: `rms_${r.slug}_${s.level}`,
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
      }))
      .sort((a, b) => a.level - b.level),
  };
}).sort((a, b) => a.orderIndex - b.orderIndex);

export const STATIC_LESSONS: StaticLesson[] = [];
export const STATIC_COURSES: StaticCourse[] = COURSES_DATA.map((c) => {
  const courseId = `crs_${c.slug}`;
  const chapters: StaticChapter[] = c.chapters.map((ch, ci) => {
    const chapterId = `ch_${c.slug}_${ch.code}`;
    const lessons: StaticLesson[] = ch.lessons.map((l, li) => {
      const lesson: StaticLesson = {
        id: `lsn_${l.slug}`,
        slug: l.slug,
        chapterId,
        courseId,
        courseSlug: c.slug,
        courseTitleVi: c.titleVi,
        courseDomain: c.domain,
        chapterCode: ch.code,
        chapterTitleVi: ch.titleVi,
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
      };
      STATIC_LESSONS.push(lesson);
      return lesson;
    });
    return {
      id: chapterId,
      courseId,
      code: ch.code,
      titleVi: ch.titleVi,
      titleEn: ch.titleEn,
      descriptionVi: ch.descriptionVi,
      orderIndex: ci,
      lessons,
    };
  });
  return {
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
    chapters,
  };
}).sort((a, b) => a.orderIndex - b.orderIndex);

export const STATIC_LABS: StaticLab[] = LABS_DATA.map((lab) => ({
  id: `lab_${lab.slug}`,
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
  relatedLessonSlug: lab.relatedLessonSlug || null,
  published: true,
  orderIndex: lab.orderIndex,
})).sort((a, b) => a.orderIndex - b.orderIndex);

export const STATIC_CASES: StaticCaseStudy[] = CASES_DATA.map((cs) => ({
  id: `case_${cs.slug}`,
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
  relatedLessonSlug: cs.relatedLessonSlug || null,
  relatedLabSlug: cs.relatedLabSlug || null,
  estimatedMinutes: cs.estimatedMinutes,
  xpReward: cs.xpReward,
  published: true,
}));

const questionIdByCode = new Map<string, string>();
export const STATIC_QUESTIONS: StaticQuestion[] = QUESTIONS_DATA.map((q) => {
  const id = `q_${q.code}`;
  questionIdByCode.set(q.code, id);
  return {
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
  };
});

export const STATIC_EXAMS: StaticExam[] = EXAMS_DATA.map((ex) => ({
  id: `ex_${ex.slug}`,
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
  questionIds: ex.questionCodes
    .map((code) => questionIdByCode.get(code))
    .filter((id): id is string => Boolean(id)),
}));

export const DEFAULT_COMMUNITY_POSTS: CommunityPostItem[] = COMMUNITY_POSTS_SEED.map((p, idx) => ({
  id: `seed_post_${idx + 1}`,
  userId: idx % 2 === 0 ? 'usr_learner_01' : 'usr_instructor_01',
  userName:
    idx % 2 === 0
      ? 'Trần Thảo Vy'
      : 'ThS. Nguyễn Minh Quân (Giảng viên FIATA)',
  userRole: idx % 2 === 0 ? 'LEARNER' : 'INSTRUCTOR',
  title: p.title,
  content: p.content,
  tag: p.tag,
  upvotes: p.upvotes,
  createdAt: new Date(Date.now() - (idx + 2) * 86400_000).toISOString(),
  updatedAt: new Date(Date.now() - (idx + 2) * 86400_000).toISOString(),
  comments: p.comments.map((c, ci) => ({
    id: `seed_cmt_${idx + 1}_${ci + 1}`,
    postId: `seed_post_${idx + 1}`,
    userId: c.authorRole === 'INSTRUCTOR' ? 'usr_instructor_01' : 'usr_learner_01',
    userName:
      c.authorRole === 'INSTRUCTOR'
        ? 'ThS. Nguyễn Minh Quân (Giảng viên FIATA)'
        : 'Trần Thảo Vy',
    userRole: c.authorRole,
    content: c.content,
    isInstructorPinned: c.pinned,
    createdAt: new Date(Date.now() - (idx + 1) * 43200_000).toISOString(),
  })),
}));

// Fast O(1) lookup maps
export const ROADMAP_BY_SLUG = new Map(STATIC_ROADMAPS.map((r) => [r.slug, r]));
export const COURSE_BY_SLUG = new Map(STATIC_COURSES.map((c) => [c.slug, c]));
export const LESSON_BY_SLUG = new Map(STATIC_LESSONS.map((l) => [l.slug, l]));
export const LESSON_BY_ID = new Map(STATIC_LESSONS.map((l) => [l.id, l]));
export const LAB_BY_SLUG = new Map(STATIC_LABS.map((l) => [l.slug, l]));
export const LAB_BY_ID = new Map(STATIC_LABS.map((l) => [l.id, l]));
export const CASE_BY_SLUG = new Map(STATIC_CASES.map((c) => [c.slug, c]));
export const CASE_BY_ID = new Map(STATIC_CASES.map((c) => [c.id, c]));
export const CERT_BY_SLUG = new Map(STATIC_CERTIFICATIONS.map((c) => [c.slug, c]));
export const QUESTION_BY_ID = new Map(STATIC_QUESTIONS.map((q) => [q.id, q]));
export const EXAM_BY_SLUG = new Map(STATIC_EXAMS.map((e) => [e.slug, e]));
export const EXAM_BY_ID = new Map(STATIC_EXAMS.map((e) => [e.id, e]));

export function applyExamOverrides(
  exams: StaticExam[],
  overrides: Record<string, CmsExamOverride>
): StaticExam[] {
  return exams.map((ex) => {
    const ov = overrides[ex.id];
    if (!ov) return ex;
    return {
      ...ex,
      timeLimitMinutes: ov.timeLimitMinutes ?? ex.timeLimitMinutes,
      passingPercent: ov.passingPercent ?? ex.passingPercent,
      maxAttempts: ov.maxAttempts ?? ex.maxAttempts,
      isPublished: ov.isPublished ?? ex.isPublished,
    };
  });
}
