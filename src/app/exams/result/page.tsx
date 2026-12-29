'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  XCircle,
  FlaskConical,
  BookOpen,
  Bot,
  ArrowLeft,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ScoreBarChart } from '@/components/charts/AnalyticsCharts';
import { useAuth } from '@/context/AuthContext';
import { fetchExamAttemptById } from '@/lib/client-store';
import { EXAM_BY_ID } from '@/lib/curriculum';
import { formatDurationSeconds, safeJsonParse } from '@/lib/utils';
import type { GradedQuestionResult, TopicStat } from '@/lib/exam-grader';
import type { ExamAttemptItem } from '@/lib/types';

function ExamResultInner() {
  const router = useRouter();
  const params = useSearchParams();
  const attemptId = params.get('id') || '';
  const { loading, user, navUser, examAttempts } = useAuth();
  const [attempt, setAttempt] = useState<ExamAttemptItem | null>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!attemptId) {
      router.replace('/exams');
      return;
    }
    const found = examAttempts.find((a) => a.id === attemptId);
    if (found) {
      setAttempt(found);
      setFetching(false);
      return;
    }
    fetchExamAttemptById(attemptId)
      .then((res) => setAttempt(res))
      .finally(() => setFetching(false));
  }, [attemptId, examAttempts, loading, router, user]);

  if (loading || fetching) {
    return (
      <AppShell user={navUser} pageTitle="Báo cáo Kết quả & Phân tích Đề thi">
        <div className="card-surface p-8 text-center text-sm text-slate-500">Đang tải báo cáo kết quả...</div>
      </AppShell>
    );
  }

  if (!attempt) {
    return (
      <AppShell user={navUser} pageTitle="Không tìm thấy kết quả thi">
        <div className="card-surface p-6 text-center text-sm">
          Không tìm thấy kết quả thi. <Link href="/exams" className="text-teal-600 underline">Quay lại</Link>
        </div>
      </AppShell>
    );
  }

  if (attempt.status === 'IN_PROGRESS') {
    router.replace(`/exams/take?id=${encodeURIComponent(attempt.id)}`);
    return null;
  }

  const exam = attempt.examId ? EXAM_BY_ID.get(attempt.examId) : null;
  const topicBreakdown = safeJsonParse<TopicStat[]>(attempt.topicBreakdownJson, []);
  const questionResults = safeJsonParse<GradedQuestionResult[]>(attempt.questionResultsJson, []);
  const correctCount = questionResults.filter((q) => q.isCorrect).length;
  const wrongCount = questionResults.length - correctCount;

  const recommendedLabs = topicBreakdown
    .filter((t) => t.wrongCount > 0 && t.relatedLabSlug)
    .sort((a, b) => b.wrongCount - a.wrongCount);

  return (
    <AppShell user={navUser} pageTitle="Báo cáo Kết quả & Phân tích Đề thi">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/exams" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Quay lại Trung tâm Thi thử
          </Link>
          {exam && (
            <Link href={`/exams/${exam.slug}`} className="btn-secondary py-1.5 text-xs">
              <RotateCcw className="h-3.5 w-3.5" /> Làm lại đề này
            </Link>
          )}
        </div>

        <div
          className={`rounded-2xl p-6 text-white shadow-elevated ${
            attempt.passed
              ? 'bg-gradient-to-r from-emerald-700 via-teal-700 to-navy-900'
              : 'bg-gradient-to-r from-rose-700 via-navy-900 to-navy-950'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold mb-2">
                {attempt.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {attempt.passed ? 'ĐẠT YÊU CẦU (PASSED)' : 'CHƯA ĐẠT (NEEDS REVIEW)'}
              </div>
              <h1 className="text-2xl font-extrabold">{exam?.titleVi || attempt.customTitle || 'Bài luyện tập'}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-white/85 mt-2 font-mono">
                <span>Điểm: {attempt.earnedPoints} / {attempt.totalPoints}</span>
                <span>Đúng: {correctCount}/{questionResults.length} câu</span>
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Thời gian: {formatDurationSeconds(attempt.timeSpentSeconds)}</span>
              </div>
            </div>
            <div className="text-center rounded-xl bg-white/15 px-6 py-4 min-w-[140px]">
              <div className="text-[11px] uppercase tracking-wider opacity-85">Tỷ lệ chính xác</div>
              <div className="font-mono text-4xl font-extrabold">{attempt.scorePercent}%</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">Điểm theo Từng Chủ đề (Topic Mastery)</h2>
            <ScoreBarChart
              data={topicBreakdown.map((t) => ({
                label: `${t.topic} (${t.earned}/${t.max}đ)`,
                value: t.pct,
                target: exam?.passingPercent ?? 70,
              }))}
            />
          </div>

          <div className="lg:col-span-5 card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">
              Lab &amp; Bài học Nên Thực hành Ngay ({recommendedLabs.length})
            </h2>
            {recommendedLabs.length === 0 ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Tuyệt vời! Không có lỗ hổng lớn cần thực hành lại ở các lab liên kết.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recommendedLabs.map((rl) => (
                  <div key={rl.topic} className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs dark:bg-amber-900/20 dark:border-amber-700/40 space-y-1.5">
                    <div className="font-bold text-navy-900 dark:text-white">
                      {rl.topic} <span className="text-rose-600">({rl.wrongCount} câu sai)</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rl.relatedLabSlug && (
                        <Link href={`/labs/${rl.relatedLabSlug}`} className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-300">
                          <FlaskConical className="h-3.5 w-3.5" /> Mở Lab thực hành
                        </Link>
                      )}
                      {rl.relatedLessonSlug && (
                        <Link href={`/lessons/${rl.relatedLessonSlug}`} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline dark:text-blue-300">
                          <BookOpen className="h-3.5 w-3.5" /> Ôn lý thuyết
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">
            Xem lại Chi tiết ({correctCount} Đúng · {wrongCount} Sai/Thiếu)
          </h2>
          {questionResults.map((qr, idx) => (
            <div
              key={qr.questionId}
              className={`card-surface p-5 border-l-4 space-y-2.5 ${
                qr.isCorrect ? 'border-l-emerald-500' : qr.isPartial ? 'border-l-amber-500' : 'border-l-rose-500'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-slate-500">Câu {idx + 1} · {qr.code}</span>
                  <span className="badge bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300">{qr.topic}</span>
                </div>
                <span className={`badge font-mono ${qr.isCorrect ? 'bg-emerald-100 text-emerald-800' : qr.isPartial ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                  {qr.earnedPoints}/{qr.maxPoints}đ
                </span>
              </div>

              <div className="text-sm font-bold text-navy-900 dark:text-white">{qr.promptVi}</div>

              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded bg-slate-50 p-2.5 dark:bg-[#11233c]">
                  <span className="text-slate-500">Câu trả lời của bạn: </span>
                  <span className="font-mono font-bold">{JSON.stringify(qr.userAnswer ?? 'Chưa trả lời')}</span>
                </div>
                <div className="rounded bg-emerald-50 p-2.5 dark:bg-emerald-900/20">
                  <span className="text-emerald-700 dark:text-emerald-300">Đáp án chuẩn: </span>
                  <span className="font-mono font-bold text-emerald-900 dark:text-emerald-200">{JSON.stringify(qr.correctAnswer)}</span>
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-[#081529] dark:text-slate-200">
                <strong>Giải thích:</strong> {qr.explanationVi}
                {qr.sourceCitation && (
                  <div className="text-[10px] text-slate-500 mt-1 font-mono">Nguồn: {qr.sourceCitation}</div>
                )}
              </div>

              {qr.distractorNotes && Object.keys(qr.distractorNotes).length > 0 && (
                <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-0.5 pl-2 border-l-2 border-slate-200 dark:border-navy-700">
                  <div className="font-semibold text-navy-800 dark:text-slate-200">Vì sao các phương án khác chưa đúng:</div>
                  {Object.entries(qr.distractorNotes).map(([k, msg]) => (
                    <div key={k}><strong className="font-mono">{k}:</strong> {msg}</div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {qr.relatedLessonSlug && (
                  <Link href={`/lessons/${qr.relatedLessonSlug}`} className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
                    <BookOpen className="h-3.5 w-3.5" /> Ôn bài học
                  </Link>
                )}
                {qr.relatedLabSlug && (
                  <Link href={`/labs/${qr.relatedLabSlug}`} className="inline-flex items-center gap-1 font-semibold text-teal-600 hover:underline">
                    <FlaskConical className="h-3.5 w-3.5" /> Thực hành Lab
                  </Link>
                )}
                {!qr.isCorrect && (
                  <Link href={`/assistant?q=${encodeURIComponent(`Giải thích giúp tôi câu hỏi: ${qr.promptVi}`)}`} className="inline-flex items-center gap-1 font-semibold text-signal-600 hover:underline">
                    <Bot className="h-3.5 w-3.5" /> Hỏi LogiAI
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export default function ExamResultPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Đang tải...</div>}>
      <ExamResultInner />
    </Suspense>
  );
}
