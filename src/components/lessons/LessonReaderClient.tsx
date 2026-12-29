'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Bookmark,
  FlaskConical,
  Briefcase,
  Bot,
  Save,
  Plus,
  ExternalLink,
  Globe,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { LogisticsDiagram } from '@/components/diagrams/LogisticsDiagram';
import { useAuth } from '@/context/AuthContext';
import {
  saveLessonProgress,
  toggleLessonBookmark,
  saveLessonNote,
  submitFlashcardReview,
} from '@/lib/client-store';

interface LessonClientProps {
  lesson: {
    id: string;
    slug: string;
    titleVi: string;
    titleEn: string;
    blueprintCode: string;
    estimatedMinutes: number;
    domain: string;
    courseSlug: string;
    courseTitleVi: string;
    objectives: string[];
    foundationVi: string;
    internationalStdVi: string;
    vietnamPracticeVi: string;
    vietnamUpdatedDate: string;
    extendedInsightVi: string;
    examples: Array<{ title: string; detail: string; metric: string }>;
    workflowSteps: Array<{ step: number; title: string; detail: string }>;
    terminology: Array<{ en: string; vi: string; desc: string }>;
    diagramConfig: { type: string; title: string; caption: string };
    mindmap: { root: string; branches: Array<{ label: string; children: string[] }> };
    exercises: Array<{ prompt: string; answerHint: string; solution: string }>;
    inlineQuiz: Array<{ question: string; options: string[]; correctIdx: number; explanation: string }>;
    references: Array<{ title: string; org: string; version: string; url: string }>;
    relatedLabSlug: string | null;
    relatedCaseSlug: string | null;
    xpReward: number;
  };
  initialCompleted: boolean;
  initialBookmarked: boolean;
  initialNote: string;
  loggedIn: boolean;
}

export function LessonReaderClient({
  lesson,
  initialCompleted,
  initialBookmarked,
  initialNote,
  loggedIn,
}: LessonClientProps) {
  const router = useRouter();
  const {
    user,
    lessonProgress,
    flashcardReviews,
    upsertProgressLocal,
    toggleBookmarkLocal,
    upsertNoteLocal,
    upsertFlashcardLocal,
  } = useAuth();
  const [completed, setCompleted] = useState(initialCompleted);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [note, setNote] = useState(initialNote);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');
  const [savingComplete, setSavingComplete] = useState(false);
  const [xpBanner, setXpBanner] = useState('');
  const [revealedEx, setRevealedEx] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [addedCards, setAddedCards] = useState<Record<string, boolean>>({});
  const [sideTab, setSideTab] = useState<'TERMS' | 'NOTES' | 'MINDMAP'>('TERMS');

  async function toggleComplete() {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setSavingComplete(true);
    try {
      const score = computeInlineQuizScore();
      const existing = lessonProgress.find((p) => p.lessonId === lesson.id) || null;
      const res = await saveLessonProgress(
        user.id,
        lesson.slug,
        { status: 'COMPLETED', quizScore: score },
        existing
      );
      upsertProgressLocal(res.item, res.xpAwarded, res.newBadge);
      setCompleted(true);
      if (res.xpAwarded > 0) {
        setXpBanner(`Chúc mừng! Bạn nhận được +${res.xpAwarded} XP.`);
      }
    } finally {
      setSavingComplete(false);
    }
  }

  async function toggleBookmark() {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    const res = await toggleLessonBookmark(user.id, lesson.slug, bookmarked);
    toggleBookmarkLocal(lesson.id, res.bookmarked, res.item);
    setBookmarked(res.bookmarked);
  }

  async function saveNote() {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setNoteSavedMsg('Đang lưu...');
    try {
      const item = await saveLessonNote(user.id, lesson.slug, note);
      upsertNoteLocal(item);
      setNoteSavedMsg('✓ Đã lưu ghi chú vào tài khoản!');
    } catch {
      setNoteSavedMsg('Lỗi khi lưu ghi chú.');
    }
  }

  async function addFlashcard(term: { en: string; vi: string; desc: string }) {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    const existing = flashcardReviews.find((f) => f.termEn === term.en && f.lessonId === lesson.id) || null;
    const item = await submitFlashcardReview(
      user.id,
      {
        lessonId: lesson.id,
        termKey: term.en,
        termEn: term.en,
        termVi: term.vi,
        definition: term.desc,
        quality: 3,
      },
      existing
    );
    upsertFlashcardLocal(item);
    setAddedCards((prev) => ({ ...prev, [term.en]: true }));
  }

  function computeInlineQuizScore(): number | undefined {
    if (lesson.inlineQuiz.length === 0) return undefined;
    const correct = lesson.inlineQuiz.filter((q, idx) => quizAnswers[idx] === q.correctIdx).length;
    return Math.round((correct / lesson.inlineQuiz.length) * 100);
  }

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="card-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Link href={`/courses/${lesson.courseSlug}`} className="text-xs font-semibold text-teal-600 hover:underline">
              {lesson.courseTitleVi}
            </Link>
            <span className="text-slate-300">/</span>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
              {lesson.blueprintCode || lesson.domain}
            </span>
            <span className="text-xs text-slate-500">⏱ {lesson.estimatedMinutes} phút đọc</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 dark:text-white">
            {lesson.titleVi}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{lesson.titleEn}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link href={`/assistant?q=${encodeURIComponent(`Giải thích ngắn gọn bài ${lesson.titleVi}`)}`} className="btn-secondary py-2 text-xs">
            <Bot className="h-4 w-4 text-teal-600" /> Hỏi LogiAI
          </Link>
          <button
            onClick={toggleBookmark}
            className={`btn-secondary py-2 text-xs ${bookmarked ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200' : ''}`}
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
            {bookmarked ? 'Đã đánh dấu' : 'Đánh dấu'}
          </button>
          <button
            onClick={toggleComplete}
            disabled={savingComplete}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              completed
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-teal-600 text-white hover:bg-teal-700'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {completed ? 'Đã hoàn thành ✓' : `Đánh dấu hoàn thành (+${lesson.xpReward} XP)`}
          </button>
        </div>
      </div>

      {xpBanner && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200">
          🎉 {xpBanner}
        </div>
      )}

      {/* Split-Pane Layout */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: 10 Structured Pedagogical Sections */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Learning Objectives */}
          <section className="card-surface p-5 border-l-4 border-l-teal-500">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white mb-2.5 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-600" /> 1. Mục tiêu học tập
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
              {lesson.objectives.map((o) => (
                <li key={o} className="flex items-start gap-2">
                  <span className="text-teal-600 font-bold">✓</span>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 2. Foundation Knowledge */}
          <section className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-navy-700 dark:text-teal-400" /> 2. Kiến thức nền tảng
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{lesson.foundationVi}</p>
          </section>

          {/* 3. Detailed Explanation — 3 Distinct Color-Coded Callouts */}
          <section className="card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">
              3. Giải thích chi tiết (Phân tách Chuẩn Quốc tế · Thực tiễn VN · Mở rộng)
            </h2>

            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-700/40 dark:bg-blue-900/15">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800 dark:text-blue-300 mb-1.5">
                <Globe className="h-3.5 w-3.5" /> CHUẨN QUỐC TẾ (International Standard)
              </div>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{lesson.internationalStdVi}</p>
            </div>

            <div className="rounded-xl border border-signal-200 bg-signal-50/70 p-4 dark:border-signal-700/40 dark:bg-signal-900/15">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="flex items-center gap-1.5 text-xs font-bold text-signal-800 dark:text-signal-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> ÁP DỤNG TẠI VIỆT NAM &amp; PHÁP LÝ
                </span>
                <span className="font-mono text-[10px] font-semibold rounded bg-white/80 px-2 py-0.5 text-signal-800 dark:bg-navy-900 dark:text-signal-300">
                  Cập nhật: {lesson.vietnamUpdatedDate}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{lesson.vietnamPracticeVi}</p>
            </div>

            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-700/40 dark:bg-teal-900/15">
              <div className="text-xs font-bold text-teal-800 dark:text-teal-300 mb-1.5">
                KIẾN THỨC MỞ RỘNG &amp; KINH NGHIỆM THỰC TẾ
              </div>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{lesson.extendedInsightVi}</p>
            </div>
          </section>

          {/* 4. Visual Diagram */}
          <section className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">4. Sơ đồ &amp; Biểu đồ Minh họa</h2>
            <LogisticsDiagram
              type={lesson.diagramConfig.type || 'SHIPMENT_FLOW'}
              title={lesson.diagramConfig.title || lesson.titleVi}
              caption={lesson.diagramConfig.caption || ''}
            />
          </section>

          {/* 5. Practical Examples */}
          <section className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">5. Ví dụ Doanh nghiệp Thực tế</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {lesson.examples.map((ex) => (
                <div key={ex.title} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-[#233951] dark:bg-[#11233c]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-navy-900 dark:text-white">{ex.title}</span>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-teal-600 text-white shrink-0">
                      {ex.metric}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{ex.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Workflow */}
          <section className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">6. Quy trình Tác nghiệp Chuẩn (SOP)</h2>
            <div className="space-y-2.5">
              {lesson.workflowSteps.map((w) => (
                <div key={w.step} className="flex gap-3 items-start rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-teal-300 font-mono text-xs font-bold">
                    {w.step}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-navy-900 dark:text-white">{w.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{w.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 7. Applied Exercises */}
          <section className="card-surface p-5 space-y-3">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">7. Bài tập Vận dụng</h2>
            {lesson.exercises.map((ex, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-4 dark:border-[#233951] space-y-2">
                <p className="text-sm font-medium text-navy-900 dark:text-white">{ex.prompt}</p>
                <p className="text-xs text-slate-500 italic">Gợi ý: {ex.answerHint}</p>
                <button
                  onClick={() => setRevealedEx((p) => ({ ...p, [i]: !p[i] }))}
                  className="text-xs font-semibold text-teal-600 hover:underline"
                >
                  {revealedEx[i] ? 'Ẩn lời giải mẫu' : 'Xem lời giải mẫu →'}
                </button>
                {revealedEx[i] && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 dark:bg-emerald-900/20 dark:border-emerald-700/40 dark:text-emerald-200">
                    <strong>Đáp án chuẩn:</strong> {ex.solution}
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* 8. Inline Micro-Quiz */}
          <section className="card-surface p-5 space-y-4">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">8. Kiểm tra Nhanh Cuối bài</h2>
            {lesson.inlineQuiz.map((q, idx) => (
              <div key={idx} className="space-y-2">
                <div className="text-sm font-semibold text-navy-900 dark:text-white">
                  Câu {idx + 1}: {q.question}
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => {
                    const selected = quizAnswers[idx] === oi;
                    const isCorrect = quizSubmitted && oi === q.correctIdx;
                    const isWrong = quizSubmitted && selected && oi !== q.correctIdx;
                    return (
                      <button
                        key={oi}
                        onClick={() => {
                          if (!quizSubmitted) setQuizAnswers((p) => ({ ...p, [idx]: oi }));
                        }}
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                          isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200'
                            : isWrong
                              ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-900/30 dark:text-rose-200'
                              : selected
                                ? 'border-teal-600 bg-teal-50 text-teal-900 dark:bg-teal-900/30 dark:text-teal-200'
                                : 'border-slate-200 hover:border-teal-400 dark:border-[#233951]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#11233c] rounded p-2.5">
                    <strong>Giải thích:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
            <button onClick={() => setQuizSubmitted(true)} className="btn-navy py-2 text-xs">
              Kiểm tra đáp án
            </button>
          </section>

          {/* 9. References */}
          <section className="card-surface p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-navy-900 dark:text-white">9. Tài liệu Tham khảo Chính thống</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-[#1e314b]">
                    <th className="py-2 pr-3">Tài liệu</th>
                    <th className="py-2 pr-3">Tổ chức</th>
                    <th className="py-2 pr-3">Phiên bản / Hiệu lực</th>
                    <th className="py-2">Nguồn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e314b]">
                  {lesson.references.map((ref) => (
                    <tr key={ref.title}>
                      <td className="py-2 pr-3 font-medium text-navy-900 dark:text-white">{ref.title}</td>
                      <td className="py-2 pr-3 text-slate-600 dark:text-slate-300">{ref.org}</td>
                      <td className="py-2 pr-3 font-mono text-[11px] text-slate-500">{ref.version}</td>
                      <td className="py-2">
                        <a href={ref.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-teal-600 hover:underline font-semibold">
                          Mở <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* RIGHT STICKY WORKSPACE: Linked Lab, Bilingual Terms, Mindmap, Personal Notes */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* Action Bridge Card (Theory -> Live Lab) */}
          {(lesson.relatedLabSlug || lesson.relatedCaseSlug) && (
            <div className="rounded-xl bg-gradient-to-br from-navy-900 to-teal-900 p-4 text-white shadow-elevated space-y-3">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-300">
                Thực hành trực tiếp trên Engine thật
              </div>
              <p className="text-xs text-slate-200">
                Áp dụng ngay kiến thức bài học vào môi trường mô phỏng tương tác có chấm điểm tự động.
              </p>
              <div className="flex flex-col gap-2">
                {lesson.relatedLabSlug && (
                  <Link href={`/labs/${lesson.relatedLabSlug}`} className="btn-primary py-2 text-xs w-full">
                    <FlaskConical className="h-4 w-4" /> Mở Phòng Lab Liên kết
                  </Link>
                )}
                {lesson.relatedCaseSlug && (
                  <Link
                    href={`/cases/${lesson.relatedCaseSlug}`}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                  >
                    <Briefcase className="h-4 w-4" /> Xử lý Case Study Thực tế
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Side Tabs: Terminology | Mindmap | Personal Notes */}
          <div className="card-surface overflow-hidden">
            <div className="grid grid-cols-3 border-b border-slate-200 dark:border-[#1e314b] text-xs font-semibold">
              {[
                { id: 'TERMS', label: 'Thuật ngữ' },
                { id: 'MINDMAP', label: 'Mindmap' },
                { id: 'NOTES', label: 'Ghi chú' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSideTab(t.id as 'TERMS' | 'MINDMAP' | 'NOTES')}
                  className={`py-2.5 border-b-2 transition ${
                    sideTab === t.id
                      ? 'border-teal-600 text-teal-700 bg-teal-50/40 dark:text-teal-300 dark:bg-teal-900/15'
                      : 'border-transparent text-slate-500 hover:text-navy-900 dark:text-slate-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4">
              {sideTab === 'TERMS' && (
                <div className="space-y-3">
                  {lesson.terminology.map((term) => (
                    <div key={term.en} className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-[#233951] dark:bg-[#11233c]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">{term.en}</div>
                          <div className="text-xs font-semibold text-navy-900 dark:text-white">{term.vi}</div>
                        </div>
                        <button
                          onClick={() => addFlashcard(term)}
                          disabled={addedCards[term.en]}
                          className="shrink-0 inline-flex items-center gap-0.5 rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-navy-700 hover:border-teal-500 disabled:text-emerald-600 dark:bg-navy-900 dark:border-navy-700 dark:text-slate-200"
                        >
                          {addedCards[term.en] ? '✓ Đã thêm' : (<><Plus className="h-3 w-3" /> Flashcard</>)}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{term.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {sideTab === 'MINDMAP' && (
                <div className="space-y-3">
                  <div className="rounded-lg bg-navy-900 text-teal-300 text-center py-2 text-xs font-bold">
                    {lesson.mindmap.root}
                  </div>
                  <div className="space-y-2">
                    {lesson.mindmap.branches.map((b) => (
                      <div key={b.label} className="rounded-lg border border-slate-200 p-2.5 dark:border-[#233951]">
                        <div className="text-xs font-bold text-navy-900 dark:text-white mb-1">{b.label}</div>
                        <div className="flex flex-wrap gap-1">
                          {b.children.map((ch) => (
                            <span key={ch} className="rounded bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] text-teal-800 dark:bg-teal-900/30 dark:border-teal-700/50 dark:text-teal-200">
                              {ch}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sideTab === 'NOTES' && (
                <div className="space-y-2.5">
                  <textarea
                    rows={8}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chú cá nhân cho bài học này (lưu trực tiếp vào tài khoản)..."
                    className="input-field resize-none text-xs"
                  />
                  <button onClick={saveNote} className="btn-primary w-full py-2 text-xs">
                    <Save className="h-3.5 w-3.5" /> Lưu ghi chú cá nhân
                  </button>
                  {noteSavedMsg && (
                    <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      {noteSavedMsg}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
