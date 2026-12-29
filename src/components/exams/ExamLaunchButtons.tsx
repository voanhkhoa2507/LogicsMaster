'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Play, BookOpenCheck } from 'lucide-react';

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function launch(mode: 'PRACTICE' | 'SIMULATION', resumeIfExists: boolean) {
    if (!loggedIn) {
      router.push('/login');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/exams/${slug}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, resumeIfExists }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Không thể bắt đầu bài thi.');
      else router.push(`/exams/attempts/${data.attemptId}/take`);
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
            onClick={() => router.push(`/exams/attempts/${activeAttemptId}/take`)}
            className="inline-flex items-center gap-2 rounded-lg bg-signal-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-signal-700"
          >
            <Play className="h-4 w-4" /> Tiếp tục bài thi đang làm dở
          </button>
        )}
        <button
          disabled={loading}
          onClick={() => launch('SIMULATION', false)}
          className="btn-primary px-5 py-2.5"
        >
          <ShieldAlert className="h-4 w-4" />
          Bắt đầu Thi Thật (Simulation Mode)
        </button>
        <button
          disabled={loading}
          onClick={() => launch('PRACTICE', false)}
          className="btn-secondary px-5 py-2.5"
        >
          <BookOpenCheck className="h-4 w-4" />
          Chế độ Luyện tập
        </button>
      </div>
    </div>
  );
}
