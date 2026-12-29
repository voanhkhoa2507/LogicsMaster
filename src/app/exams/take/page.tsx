'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ExamRunnerClient } from '@/components/exams/ExamRunnerClient';
import { useAuth } from '@/context/AuthContext';

function TakeExamInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { loading, user } = useAuth();
  const attemptId = params.get('id') || '';

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    } else if (!loading && !attemptId) {
      router.replace('/exams');
    }
  }, [loading, user, attemptId, router]);

  if (loading || !user || !attemptId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f7fc] dark:bg-[#040d1c] text-sm font-semibold">
        Đang chuẩn bị phòng thi mô phỏng...
      </div>
    );
  }

  return <ExamRunnerClient attemptId={attemptId} />;
}

export default function TakeExamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f5f7fc] dark:bg-[#040d1c] text-sm font-semibold">
          Đang tải phòng thi...
        </div>
      }
    >
      <TakeExamInner />
    </Suspense>
  );
}
