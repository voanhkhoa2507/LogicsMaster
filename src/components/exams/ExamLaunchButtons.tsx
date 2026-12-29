'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Play, BookOpenCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { startExamAttempt } from '@/lib/client-store';

export function ExamLaunchButtons({
  slug,
  loggedIn,
  activeAttemptId,
}: {
  slug: string;
  loggedIn: boolean;
  activeAttemptId: string | null;
}) {
  const router = useRouter();
  const { user, examOverrides, examAttempts, upsertExamAttemptLocal } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function launch(mode: 'PRACTICE' | 'SIMULATION') {
    if (!loggedIn || !user) {
      router.push('/login');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const attempt = await startExamAttempt(user.id, slug, mode, examOverrides, examAttempts);
      upsertExamAttemptLocal(attempt);
      router.push(`/exams/take?id=${encodeURIComponent(attempt.id)}`);
    } catch (e: unknown) {
      setError((e as Error)?.message || 'Không thể bắt đầu bài thi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</div>
      )}
      <div className="flex flex-wrap gap-3">
        {activeAttemptId && (
          <button
            onClick={() => router.push(`/exams/take?id=${encodeURIComponent(activeAttemptId)}`)}
            className="inline-flex items-center gap-2 rounded-lg bg-signal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-signal-700"
          >
            <Play className="h-4 w-4" /> Tiếp tục bài thi đang làm dở
          </button>
        )}
        <button
          disabled={loading}
          onClick={() => launch('SIMULATION')}
          className="btn-primary px-5 py-2.5"
        >
          <ShieldAlert className="h-4 w-4" />
          Bắt đầu Thi Thật (Simulation Mode)
        </button>
        <button
          disabled={loading}
          onClick={() => launch('PRACTICE')}
          className="btn-secondary px-5 py-2.5"
        >
          <BookOpenCheck className="h-4 w-4" />
          Chế độ Luyện tập
        </button>
      </div>
    </div>
  );
}
