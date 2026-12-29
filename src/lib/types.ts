export type UserRole = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN';

export interface UserProfile {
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
  lastActiveAt: string;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserBadge {
  id: string;
  userId: string;
  code: string;
  titleVi: string;
  titleEn: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
}

export interface LessonProgressItem {
  id: string;
  userId: string;
  lessonId: string;
  status: string;
  quizScore: number | null;
  timeSpentMin: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface LessonNoteItem {
  id: string;
  userId: string;
  lessonId: string;
  content: string;
  updatedAt: string;
}

export interface LessonBookmarkItem {
  id: string;
  userId: string;
  lessonId: string;
  createdAt: string;
}

export interface FlashcardReviewItem {
  id: string;
  userId: string;
  lessonId: string;
  termKey: string;
  termEn: string;
  termVi: string;
  definition: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
}

export interface LabSubmissionItem {
  id: string;
  userId: string;
  labId: string;
  answersJson: string;
  score: number;
  passed: boolean;
  hintsUsed: number;
  attemptNumber: number;
  feedbackJson: string;
  submittedAt: string;
}

export interface CaseAttemptItem {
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
  submittedAt: string;
}

export interface ExamAttemptItem {
  id: string;
  userId: string;
  examId: string | null;
  examSlug?: string | null;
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
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  timeSpentSeconds: number;
  topicBreakdownJson: string;
  questionResultsJson: string;
  wrongQuestionIdsJson: string;
}

export interface CommunityCommentItem {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userRole: string;
  content: string;
  isInstructorPinned: boolean;
  createdAt: string;
}

export interface CommunityPostItem {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  title: string;
  content: string;
  tag: string;
  upvotes: number;
  createdAt: string;
  updatedAt: string;
  comments?: CommunityCommentItem[];
}

export interface CmsExamOverride {
  examId: string;
  timeLimitMinutes?: number;
  passingPercent?: number;
  maxAttempts?: number;
  isPublished?: boolean;
}

export interface SimulationSessionItem {
  id: string;
  userId: string;
  scenarioId: string;
  scenarioType: 'LAB' | 'CASE';
  currentNodeId: string;
  completedNodeIds: string[];
  activeIncidentId: string | null;
  activeBranchTag: string | null;
  resolvedDecisions: Record<string, string>;
  metricsJson: string;
  eventLogJson: string;
  capstoneStateJson?: string | null;
  updatedAt: string;
}

export interface Competency8D {
  knowledge: number;
  documentation: number;
  calculation: number;
  operations: number;
  communication: number;
  decisionMaking: number;
  riskManagement: number;
  supplyChainThinking: number;
}
