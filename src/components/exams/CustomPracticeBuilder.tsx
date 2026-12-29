'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sliders, Play, AlertTriangle } from 'lucide-react';

export function CustomPracticeBuilder({ loggedIn }: { loggedIn: boolean }) {
  const router = useRouter();
  const [domain, setDomain] = useState('ALL');
  const [difficulty, setDifficulty] = useState('ALL');
  const [reviewFilter, setReviewFilter] = useState<'ALL' | 'WRONG_ONLY'>('ALL');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function startCustom() {
    if (!loggedIn) {
      router.push('/login');
      return;
    }
    setLoading(true);
    setErr('');
    try {
      const res = await fetch('/api/exams/custom-practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, difficulty, reviewFilter, questionCount: count, mode: 'PRACTICE' }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Không tạo được phiên luyện.');
      else router.push(`/exams/attempts/${data.attemptId}/take`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card-surface p-5 space-y-4 border-t-4 border-t-teal-600">
      <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-white">
        <Sliders className="h-4 w-4 text-teal-600" />
        Tạo Phiên Luyện tập Tùy chỉnh (Custom Practice Builder)
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="font-semibold text-slate-600 dark:text-slate-300">Chủ đề / Lĩnh vực</label>
          <select value={domain} onChange={(e) => setDomain(e.target.value)} className="input-field mt-1">
            <option value="ALL">Tất cả lĩnh vực</option>
            <option value="Incoterms">Incoterms® 2020</option>
            <option value="Ocean Freight">Ocean Freight</option>
            <option value="Air Freight">Air Freight</option>
            <option value="Documentation">Chứng từ &amp; L/C</option>
            <option value="Customs">Hải quan &amp; Thuế</option>
            <option value="Warehouse">Kho bãi (WMS)</option>
            <option value="Supply Chain">Hoạch định SCM</option>
            <option value="Transportation">Vận tải &amp; TMS</option>
            <option value="Insurance">Bảo hiểm &amp; DG</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-slate-600 dark:text-slate-300">Độ khó</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field mt-1">
            <option value="ALL">Tất cả mức độ</option>
            <option value="BEGINNER">Cơ bản (Beginner)</option>
            <option value="INTERMEDIATE">Trung bình (Intermediate)</option>
            <option value="ADVANCED">Nâng cao (Advanced)</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-slate-600 dark:text-slate-300">Chế độ Ôn tập</label>
          <select value={reviewFilter} onChange={(e) => setReviewFilter(e.target.value as 'ALL' | 'WRONG_ONLY')} className="input-field mt-1">
            <option value="ALL">Toàn bộ ngân hàng câu hỏi</option>
            <option value="WRONG_ONLY">Chỉ ôn lại câu đã từng làm sai</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-slate-600 dark:text-slate-300">Số lượng câu hỏi</label>
          <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="input-field mt-1">
            <option value={5}>5 câu (Quick Sprint)</option>
            <option value={10}>10 câu</option>
            <option value={15}>15 câu</option>
            <option value={25}>25 câu</option>
          </select>
        </div>
      </div>

      {err && (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" /> {err}
        </div>
      )}

      <button onClick={startCustom} disabled={loading} className="btn-primary py-2 text-xs">
        <Play className="h-3.5 w-3.5" />
        {loading ? 'Đang khởi tạo...' : 'Bắt đầu Phiên Luyện tập'}
      </button>
    </div>
  );
}
