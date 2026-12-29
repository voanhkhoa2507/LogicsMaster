'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock,
  Flag,
  ChevronLeft,
  ChevronRight,
  Send,
  Globe,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Lock,
} from 'lucide-react';
import { formatDurationSeconds, safeJsonParse } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import {
  fetchExamAttemptById,
  saveExamAttemptProgress,
  submitExamAttempt,
} from '@/lib/client-store';
import { EXAM_BY_ID } from '@/lib/curriculum';
import type { ExamAttemptItem } from '@/lib/types';

interface ExamQuestionDTO {
  id: string;
  code: string;
  type: string;
  domain: string;
  topic: string;
  difficulty: string;
  promptVi: string;
  promptEn: string;
  exhibit: { title: string; rows: Array<{ label: string; value: string }> } | null;
  options: unknown;
  points: number;
}

export function ExamRunnerClient({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const { user, examAttempts, allQuestions, examOverrides, upsertExamAttemptLocal } = useAuth();
  const [loading, setLoading] = useState(true);
  const [attemptObj, setAttemptObj] = useState<ExamAttemptItem | null>(null);
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState('SIMULATION');
  const [questions, setQuestions] = useState<ExamQuestionDTO[]>([]);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [qLang, setQLang] = useState<'vi' | 'en'>('vi');
  const [expiresAtMs, setExpiresAtMs] = useState<number>(Date.now() + 30 * 60 * 1000);
  const [secondsLeft, setSecondsLeft] = useState(1800);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState('Đã đồng bộ');
  const [paletteFilter, setPaletteFilter] = useState<'ALL' | 'UNANSWERED' | 'FLAGGED'>('ALL');
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSubmittedRef = useRef(false);

  const storageKey = `logimaster_exam_${attemptId}`;

  useEffect(() => {
    async function load() {
      let att: ExamAttemptItem | null =
        examAttempts.find((a) => a.id === attemptId) || null;
      if (!att) {
        att = await fetchExamAttemptById(attemptId);
      }
      if (!att) {
        router.push('/exams');
        return;
      }
      if (att.status !== 'IN_PROGRESS') {
        router.replace(`/exams/result?id=${encodeURIComponent(attemptId)}`);
        return;
      }

      setAttemptObj(att);
      const exam = att.examId ? EXAM_BY_ID.get(att.examId) : null;
      setTitle(exam?.titleVi || att.customTitle || 'Bài thi LogiMaster');
      setMode(att.mode);

      const qMap = new Map(allQuestions.map((x) => [x.id, x]));
      const qIds = safeJsonParse<string[]>(att.questionIdsJson, []);
      const loadedQuestions: ExamQuestionDTO[] = qIds
        .map((id) => qMap.get(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .map((item) => ({
          id: item.id,
          code: item.code,
          type: item.type,
          domain: item.domain,
          topic: item.topic,
          difficulty: item.difficulty,
          promptVi: item.promptVi,
          promptEn: item.promptEn,
          exhibit: item.exhibitJson
            ? safeJsonParse<{ title: string; rows: Array<{ label: string; value: string }> } | null>(
                item.exhibitJson,
                null
              )
            : null,
          options: safeJsonParse<unknown>(item.optionsJson, []),
          points: item.points,
        }));
      setQuestions(loadedQuestions);

      let mergedAnswers = safeJsonParse<Record<string, unknown>>(att.answersJson, {});
      let mergedFlags = safeJsonParse<string[]>(att.flaggedIdsJson, []);
      try {
        const cached = localStorage.getItem(storageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          mergedAnswers = { ...mergedAnswers, ...(parsed.answers || {}) };
          if (Array.isArray(parsed.flaggedIds) && parsed.flaggedIds.length > mergedFlags.length) {
            mergedFlags = parsed.flaggedIds;
          }
        }
      } catch {}

      for (const item of loadedQuestions) {
        if (
          item.type === 'PROCESS_SEQUENCING' &&
          !Array.isArray(mergedAnswers[item.id]) &&
          Array.isArray(item.options)
        ) {
          mergedAnswers[item.id] = [...item.options];
        }
      }

      setAnswers(mergedAnswers);
      setFlaggedIds(mergedFlags);
      const exp = new Date(att.expiresAt).getTime();
      setExpiresAtMs(exp);
      setSecondsLeft(Math.max(0, Math.floor((exp - Date.now()) / 1000)));
      setLoading(false);
    }
    load();
  }, [attemptId, router, storageKey, allQuestions, examAttempts]);

  const handleSubmit = useCallback(
    async (isAuto = false) => {
      if (submitting || autoSubmittedRef.current || !attemptObj || !user) return;
      if (!isAuto) {
        const answeredCount = questions.filter((item) => {
          const v = answers[item.id];
          return v !== undefined && v !== null && v !== '' && (!Array.isArray(v) || v.length > 0);
        }).length;
        const ok = window.confirm(
          `Bạn đã trả lời ${answeredCount}/${questions.length} câu. Xác nhận nộp bài thi ngay bây giờ?`
        );
        if (!ok) return;
      }
      autoSubmittedRef.current = true;
      setSubmitting(true);
      try {
        const spent = Math.max(
          1,
          Math.floor((Date.now() - new Date(attemptObj.startedAt).getTime()) / 1000)
        );
        const { updated, xpAwarded } = await submitExamAttempt(
          user.id,
          attemptObj,
          { answers, flaggedIds, timeSpentSeconds: spent, autoExpired: isAuto },
          allQuestions,
          examOverrides
        );
        upsertExamAttemptLocal(updated, xpAwarded);
        try {
          localStorage.removeItem(storageKey);
        } catch {}
        router.replace(`/exams/result?id=${encodeURIComponent(attemptId)}`);
      } catch {
        autoSubmittedRef.current = false;
        setSubmitting(false);
      }
    },
    [
      answers,
      attemptId,
      attemptObj,
      allQuestions,
      examOverrides,
      flaggedIds,
      questions,
      router,
      storageKey,
      submitting,
      upsertExamAttemptLocal,
      user,
    ]
  );

  // Live countdown anchored to expiresAt
  useEffect(() => {
    if (loading) return;
    const iv = setInterval(() => {
      const rem = Math.max(0, Math.floor((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0 && !autoSubmittedRef.current) {
        handleSubmit(true);
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [expiresAtMs, handleSubmit, loading]);

  function scheduleSave(nextAnswers: Record<string, unknown>, nextFlags: string[]) {
    setSavedNotice('Đang lưu...');
    try {
      localStorage.setItem(storageKey, JSON.stringify({ answers: nextAnswers, flaggedIds: nextFlags }));
    } catch {}
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        const spent = attemptObj
          ? Math.max(0, Math.floor((Date.now() - new Date(attemptObj.startedAt).getTime()) / 1000))
          : 0;
        await saveExamAttemptProgress(attemptId, {
          answers: nextAnswers,
          flaggedIds: nextFlags,
          timeSpentSeconds: spent,
        });
        setSavedNotice('✓ Đã tự động lưu');
      } catch {
        setSavedNotice('Lưu cục bộ');
      }
    }, 600);
  }

  function updateAnswer(qId: string, value: unknown) {
    const next = { ...answers, [qId]: value };
    setAnswers(next);
    scheduleSave(next, flaggedIds);
  }

  function toggleFlag(qId: string) {
    const next = flaggedIds.includes(qId)
      ? flaggedIds.filter((x) => x !== qId)
      : [...flaggedIds, qId];
    setFlaggedIds(next);
    scheduleSave(answers, next);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7fc] dark:bg-[#040d1c] text-sm font-semibold">
        Đang chuẩn bị phòng thi mô phỏng...
      </div>
    );
  }

  const q = questions[currentIdx];
  const isAnswered = (id: string) => {
    const v = answers[id];
    if (v === undefined || v === null || v === '') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === 'object') return Object.keys(v as Record<string, unknown>).length > 0;
    return true;
  };
  const answeredTotal = questions.filter((x) => isAnswered(x.id)).length;
  const urgent = secondsLeft <= 300;
  const critical = secondsLeft <= 60;

  return (
    <div className="min-h-screen bg-[#f5f7fc] dark:bg-[#040d1c] flex flex-col">
      {/* Focused Distraction-Free Top Exam Bar */}
      <header className="sticky top-0 z-40 bg-navy-950 text-white border-b border-navy-800 px-4 py-3">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {mode === 'SIMULATION' && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-600/90 px-2 py-0.5 text-[10px] font-bold">
                  <Lock className="h-3 w-3" /> THI THẬT · AI KHÓA
                </span>
              )}
              <span className="text-sm font-bold truncate">{title}</span>
            </div>
            <div className="text-[11px] text-slate-400">
              Câu {currentIdx + 1}/{questions.length} · Đã trả lời {answeredTotal}/{questions.length} · {savedNotice}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setQLang(qLang === 'vi' ? 'en' : 'vi')}
              className="inline-flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-900 px-2.5 py-1.5 text-xs font-semibold hover:bg-navy-800"
            >
              <Globe className="h-3.5 w-3.5 text-teal-400" /> {qLang.toUpperCase()}
            </button>
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-extrabold ${
                critical
                  ? 'bg-rose-600 text-white animate-pulse'
                  : urgent
                    ? 'bg-amber-500 text-navy-950'
                    : 'bg-teal-600/20 text-teal-300 border border-teal-500/40'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatDurationSeconds(secondsLeft)}
            </div>
            <button onClick={() => handleSubmit(false)} disabled={submitting} className="btn-primary py-1.5 px-4 text-xs">
              <Send className="h-3.5 w-3.5" /> {submitting ? 'Đang nộp...' : 'Nộp bài'}
            </button>
          </div>
        </div>
      </header>

      {urgent && (
        <div className="bg-amber-50 border-b border-amber-300 px-4 py-2 text-center text-xs font-bold text-amber-900 flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          Sắp hết giờ làm bài! Hệ thống sẽ tự động nộp bài khi đồng hồ đếm về 00:00.
        </div>
      )}

      {/* Body Grid */}
      <div className="mx-auto w-full max-w-7xl flex-1 grid lg:grid-cols-12 gap-5 p-4 sm:p-6 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 card-surface p-6 space-y-5">
          {q && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1e314b]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                    Câu {currentIdx + 1}
                  </span>
                  <span className="badge bg-slate-100 text-slate-700 dark:bg-navy-800 dark:text-slate-300">{q.topic}</span>
                  <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">{q.type}</span>
                  <span className="font-mono text-xs text-slate-500">{q.points} điểm</span>
                </div>
                <button
                  onClick={() => toggleFlag(q.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                    flaggedIds.includes(q.id)
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-slate-200 text-slate-600 dark:border-[#233951] dark:text-slate-300'
                  }`}
                >
                  <Flag className={`h-3.5 w-3.5 ${flaggedIds.includes(q.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
                  {flaggedIds.includes(q.id) ? 'Đã đánh dấu' : 'Đánh dấu xem lại'}
                </button>
              </div>

              {/* Document Exhibit (for DOCUMENT_ANALYSIS) */}
              {q.exhibit && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-700/50 dark:bg-blue-900/20">
                  <div className="font-mono text-[11px] font-bold text-blue-900 dark:text-blue-200 mb-2">
                    {q.exhibit.title}
                  </div>
                  <div className="space-y-1 font-mono text-xs">
                    {q.exhibit.rows.map((r) => (
                      <div key={r.label} className="flex justify-between gap-4 border-b border-blue-100 pb-1 dark:border-blue-800/40">
                        <span className="text-slate-600 dark:text-slate-300">{r.label}:</span>
                        <span className="font-bold text-navy-900 dark:text-white text-right">{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h2 className="text-base sm:text-lg font-bold text-navy-900 dark:text-white leading-relaxed">
                {qLang === 'en' ? q.promptEn : q.promptVi}
              </h2>

              {/* Renderers for ALL 10 Question Types */}
              {['MULTIPLE_CHOICE', 'TRUE_FALSE', 'DOCUMENT_ANALYSIS', 'SCENARIO_CASE'].includes(q.type) &&
                Array.isArray(q.options) && (
                  <div className="space-y-2.5">
                    {(q.options as Array<{ id: string; text: string }>).map((opt) => {
                      const selected = answers[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => updateAnswer(q.id, opt.id)}
                          className={`w-full flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                            selected
                              ? 'border-teal-600 bg-teal-50 font-semibold text-teal-900 dark:bg-teal-900/25 dark:text-teal-200'
                              : 'border-slate-200 hover:border-teal-400 dark:border-[#233951]'
                          }`}
                        >
                          <span className={`font-mono text-xs font-bold h-6 w-6 shrink-0 rounded-full flex items-center justify-center ${selected ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'}`}>
                            {opt.id.slice(0, 1)}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {q.type === 'MULTIPLE_SELECT' && Array.isArray(q.options) && (
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-500 font-medium">(Chọn tất cả đáp án đúng)</div>
                  {(q.options as Array<{ id: string; text: string }>).map((opt) => {
                    const arr = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                    const checked = arr.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer text-sm ${
                          checked ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/25' : 'border-slate-200 dark:border-[#233951]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked ? arr.filter((x) => x !== opt.id) : [...arr, opt.id];
                            updateAnswer(q.id, next);
                          }}
                          className="h-4 w-4 accent-teal-600"
                        />
                        <span>{opt.text}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {q.type === 'MATCHING' && typeof q.options === 'object' && q.options !== null && !Array.isArray(q.options) && (
                <div className="space-y-3">
                  {((q.options as { left: string[]; right: string[] }).left || []).map((leftItem) => {
                    const mapVal = (answers[q.id] as Record<string, string>) || {};
                    const rightChoices = (q.options as { left: string[]; right: string[] }).right || [];
                    return (
                      <div key={leftItem} className="grid sm:grid-cols-12 gap-2 items-center rounded-lg bg-slate-50 p-3 dark:bg-[#11233c]">
                        <div className="sm:col-span-4 font-mono text-xs font-bold text-navy-900 dark:text-white">{leftItem}</div>
                        <div className="sm:col-span-8">
                          <select
                            value={mapVal[leftItem] || ''}
                            onChange={(e) => updateAnswer(q.id, { ...mapVal, [leftItem]: e.target.value })}
                            className="input-field text-xs"
                          >
                            <option value="">-- Chọn ý tương ứng --</option>
                            {rightChoices.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === 'PROCESS_SEQUENCING' && (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500">Sắp xếp các bước theo đúng trình tự (dùng nút mũi tên Lên/Xuống):</div>
                  {(Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : (q.options as string[]) || []).map((step, idx, arr) => (
                    <div key={step} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-[#233951] dark:bg-[#11233c]">
                      <span className="font-mono text-xs font-bold h-6 w-6 rounded bg-teal-600 text-white flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-xs font-medium">{step}</span>
                      <div className="flex gap-1">
                        <button
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...arr];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            updateAnswer(q.id, copy);
                          }}
                          className="rounded border border-slate-200 p-1 disabled:opacity-30 hover:bg-slate-100 dark:border-navy-700"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          disabled={idx === arr.length - 1}
                          onClick={() => {
                            const copy = [...arr];
                            [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                            updateAnswer(q.id, copy);
                          }}
                          className="rounded border border-slate-200 p-1 disabled:opacity-30 hover:bg-slate-100 dark:border-navy-700"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(q.type === 'FILL_BLANK' || q.type === 'CALCULATION') && (
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type={q.type === 'CALCULATION' ? 'number' : 'text'}
                    step="any"
                    value={String(answers[q.id] ?? '')}
                    onChange={(e) => updateAnswer(q.id, e.target.value)}
                    placeholder={((q.options as { placeholder?: string })?.placeholder) || 'Nhập đáp án...'}
                    className="input-field font-mono text-base"
                  />
                  {(q.options as { unit?: string })?.unit && (
                    <span className="font-mono text-sm font-bold text-slate-500 shrink-0">
                      {(q.options as { unit?: string }).unit}
                    </span>
                  )}
                </div>
              )}

              {q.type === 'SHORT_ANSWER' && (
                <textarea
                  rows={5}
                  value={String(answers[q.id] ?? '')}
                  onChange={(e) => updateAnswer(q.id, e.target.value)}
                  placeholder={((q.options as { placeholder?: string })?.placeholder) || 'Trình bày câu trả lời ngắn gọn, đúng thuật ngữ nghiệp vụ...'}
                  className="input-field"
                />
              )}

              {/* Prev / Next Navigation */}
              <div className="pt-4 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="btn-secondary py-2 text-xs disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Câu trước
                </button>
                {currentIdx < questions.length - 1 ? (
                  <button onClick={() => setCurrentIdx((i) => i + 1)} className="btn-navy py-2 text-xs">
                    Câu tiếp theo <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button onClick={() => handleSubmit(false)} className="btn-primary py-2 text-xs">
                    <Send className="h-4 w-4" /> Hoàn tất &amp; Nộp bài
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Answer Palette */}
        <aside className="lg:col-span-4 card-surface p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-navy-900 dark:text-white">Phiếu Trả lời</span>
            <span className="font-mono text-xs text-teal-600 font-bold">{answeredTotal}/{questions.length}</span>
          </div>

          <div className="flex gap-1.5 text-[11px]">
            {[
              { id: 'ALL', label: 'Tất cả' },
              { id: 'UNANSWERED', label: 'Chưa làm' },
              { id: 'FLAGGED', label: 'Đánh dấu' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setPaletteFilter(f.id as 'ALL' | 'UNANSWERED' | 'FLAGGED')}
                className={`rounded-full px-2.5 py-0.5 font-semibold border ${
                  paletteFilter === f.id ? 'bg-navy-900 text-white border-navy-900' : 'border-slate-200 text-slate-600 dark:border-[#233951] dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-2">
            {questions.map((item, idx) => {
              const done = isAnswered(item.id);
              const flagged = flaggedIds.includes(item.id);
              if (paletteFilter === 'UNANSWERED' && done) return null;
              if (paletteFilter === 'FLAGGED' && !flagged) return null;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`relative h-9 rounded-lg font-mono text-xs font-bold border transition ${
                    idx === currentIdx
                      ? 'ring-2 ring-teal-500 border-teal-600 bg-teal-600 text-white'
                      : done
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200'
                        : 'bg-white border-slate-200 text-slate-600 dark:bg-[#11233c] dark:border-[#233951] dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                  {flagged && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-500 border border-white" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
