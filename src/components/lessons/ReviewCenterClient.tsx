'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { RotateCw, Search, AlertTriangle, Clock, BookOpen, Calculator } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { submitFlashcardReview } from '@/lib/client-store';

interface FlashcardItem {
  id: string;
  termEn: string;
  termVi: string;
  definitionVi: string;
  domain: string;
  lessonSlug: string | null;
  intervalDays: number;
  lastResult: string;
  nextReviewAt: string;
}

export function ReviewCenterClient({
  initialCards,
  wrongQuestions,
  staleLessons,
  glossary,
  loggedIn,
}: {
  initialCards: FlashcardItem[];
  wrongQuestions: Array<{ id: string; promptVi: string; topic: string; explanationVi: string; relatedLessonSlug: string | null }>;
  staleLessons: Array<{ slug: string; titleVi: string; daysAgo: number; quizScore: number | null }>;
  glossary: Array<{ en: string; vi: string; desc: string; domain: string }>;
  loggedIn: boolean;
}) {
  const { user, flashcardReviews, upsertFlashcardLocal } = useAuth();
  const [tab, setTab] = useState<'CARDS' | 'WRONG' | 'STALE' | 'GLOSSARY'>('CARDS');
  const [cards, setCards] = useState(initialCards);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');

  const activeCard = cards[cardIdx];

  async function rateCard(rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') {
    if (!activeCard || !loggedIn || !user) return;
    const qualityMap = { AGAIN: 1, HARD: 3, GOOD: 4, EASY: 5 };
    const existing = flashcardReviews.find((f) => f.id === activeCard.id) || null;
    const updated = await submitFlashcardReview(
      user.id,
      {
        lessonId: existing?.lessonId || 'lsn_general',
        termKey: activeCard.termEn,
        termEn: activeCard.termEn,
        termVi: activeCard.termVi,
        definition: activeCard.definitionVi,
        quality: qualityMap[rating],
      },
      existing
    );
    upsertFlashcardLocal(updated);
    setFeedback(`Đã lên lịch ôn lại "${activeCard.termEn}" sau ${updated.intervalDays} ngày (+5 XP).`);
    setCards((prev) => prev.filter((_, i) => i !== cardIdx));
    setCardIdx(0);
    setFlipped(false);
  }

  const filteredGlossary = glossary.filter(
    (g) =>
      g.en.toLowerCase().includes(search.toLowerCase()) ||
      g.vi.toLowerCase().includes(search.toLowerCase()) ||
      g.desc.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          Trung tâm Ghi nhớ Kiến thức &amp; Glossary Song ngữ
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Thuật toán lặp lại ngắt quãng (Spaced Repetition SM-2), ôn tập câu hỏi sai, chương cần học lại và từ điển công thức.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-[#1e314b]">
        {[
          { id: 'CARDS', label: `Flashcards đến hạn (${cards.length})`, icon: RotateCw },
          { id: 'WRONG', label: `Câu hỏi đã sai (${wrongQuestions.length})`, icon: AlertTriangle },
          { id: 'STALE', label: `Cần học lại (${staleLessons.length})`, icon: Clock },
          { id: 'GLOSSARY', label: `Từ điển & Công thức (${glossary.length})`, icon: Calculator },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as 'CARDS' | 'WRONG' | 'STALE' | 'GLOSSARY')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition border ${
                tab === t.id
                  ? 'bg-navy-900 text-white border-navy-900 dark:bg-teal-600 dark:border-teal-600'
                  : 'bg-white text-slate-700 border-slate-200 dark:bg-[#0b192e] dark:text-slate-200 dark:border-[#233951]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
          ✓ {feedback}
        </div>
      )}

      {tab === 'CARDS' && (
        <div className="max-w-xl mx-auto">
          {!activeCard ? (
            <div className="card-surface p-8 text-center space-y-2">
              <div className="text-3xl">🎉</div>
              <div className="text-base font-bold text-navy-900 dark:text-white">
                {loggedIn ? 'Bạn đã hoàn thành toàn bộ thẻ Flashcard đến hạn!' : 'Vui lòng đăng nhập để dùng Spaced Repetition.'}
              </div>
              <Link href="/courses" className="btn-primary mt-3 inline-flex">Quay lại Giáo trình thêm thẻ mới</Link>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={() => setFlipped(!flipped)}
                className="w-full min-h-[240px] card-surface p-8 text-center flex flex-col items-center justify-center border-2 border-teal-500/40 hover:border-teal-500 transition"
              >
                <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300 mb-3">
                  {activeCard.domain} · Nhấp để {flipped ? 'ẩn đáp án' : 'lật mặt sau'}
                </span>
                <div className="font-mono text-2xl font-extrabold text-navy-900 dark:text-white">
                  {activeCard.termEn}
                </div>
                {flipped ? (
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-[#1e314b] space-y-2">
                    <div className="text-base font-bold text-teal-700 dark:text-teal-300">{activeCard.termVi}</div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{activeCard.definitionVi}</p>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-400">(Nhấn vào thẻ để xem giải nghĩa tiếng Việt &amp; ứng dụng)</p>
                )}
              </button>

              {flipped && (
                <div className="grid grid-cols-4 gap-2">
                  <button onClick={() => rateCard('AGAIN')} className="rounded-lg bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-700">Quên (1d)</button>
                  <button onClick={() => rateCard('HARD')} className="rounded-lg bg-amber-500 py-2.5 text-xs font-bold text-white hover:bg-amber-600">Khó</button>
                  <button onClick={() => rateCard('GOOD')} className="rounded-lg bg-teal-600 py-2.5 text-xs font-bold text-white hover:bg-teal-700">Nhớ tốt</button>
                  <button onClick={() => rateCard('EASY')} className="rounded-lg bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700">Rất dễ</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'WRONG' && (
        <div className="space-y-3">
          {wrongQuestions.length === 0 ? (
            <div className="card-surface p-6 text-center text-sm text-slate-500">
              Chưa có câu hỏi trả lời sai. Hãy làm một đề thi thử trong <Link href="/exams" className="text-teal-600 font-semibold underline">Exam Center</Link>!
            </div>
          ) : (
            wrongQuestions.map((wq) => (
              <div key={wq.id} className="card-surface p-4 space-y-2 border-l-4 border-l-rose-500">
                <span className="badge bg-rose-50 text-rose-700">{wq.topic}</span>
                <div className="text-sm font-bold text-navy-900 dark:text-white">{wq.promptVi}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#11233c] rounded p-2.5">
                  <strong>Giải thích chuẩn:</strong> {wq.explanationVi}
                </p>
                {wq.relatedLessonSlug && (
                  <Link href={`/lessons/${wq.relatedLessonSlug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-600 hover:underline">
                    <BookOpen className="h-3.5 w-3.5" /> Ôn lại bài học liên quan →
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'STALE' && (
        <div className="grid md:grid-cols-2 gap-4">
          {staleLessons.length === 0 ? (
            <div className="card-surface p-6 col-span-2 text-center text-sm text-slate-500">
              Chưa có chương nào lâu chưa ôn (&gt;7 ngày) hoặc điểm quiz thấp.
            </div>
          ) : (
            staleLessons.map((sl) => (
              <Link key={sl.slug} href={`/lessons/${sl.slug}`} className="card-surface p-4 hover:border-amber-500 transition flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-navy-900 dark:text-white">{sl.titleVi}</div>
                  <div className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                    Đã {sl.daysAgo} ngày chưa ôn lại {sl.quizScore !== null ? `· Quiz: ${sl.quizScore}%` : ''}
                  </div>
                </div>
                <span className="btn-secondary py-1.5 px-3 text-xs shrink-0">Ôn lại</span>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === 'GLOSSARY' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm thuật ngữ tiếng Anh / Việt (VD: VGM, FEFO, EOQ, FCA)..."
              className="input-field pl-9"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {filteredGlossary.map((g, i) => (
              <div key={`${g.en}-${i}`} className="card-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-teal-700 dark:text-teal-300">{g.en}</span>
                  <span className="badge bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300">{g.domain}</span>
                </div>
                <div className="text-xs font-bold text-navy-900 dark:text-white mt-0.5">{g.vi}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
