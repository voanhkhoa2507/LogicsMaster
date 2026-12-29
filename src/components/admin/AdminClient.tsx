'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Download,
  Users,
  BookOpen,
  ClipboardCheck,
  FilePlus2,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';

interface AdminClientProps {
  role: 'ADMIN' | 'INSTRUCTOR';
  stats: { users: number; courses: number; lessons: number; questions: number; labs: number; cases: number; exams: number };
  users: Array<{ id: string; name: string; email: string; role: string; active: boolean; xp: number; selectedRoadmapSlug: string | null }>;
  exams: Array<{ id: string; slug: string; titleVi: string; timeLimitMinutes: number; passingPercent: number; maxAttempts: number; isPublished: boolean; questionCount: number }>;
  caseQueue: Array<{ id: string; userName: string; caseTitle: string; writtenAnalysis: string; autoScore: number; instructorScore: number | null; instructorFeedback: string | null }>;
}

export function AdminClient({ role, stats, users: initUsers, exams: initExams, caseQueue: initQueue }: AdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'OVERVIEW' | 'USERS' | 'EXAMS' | 'CONTENT' | 'GRADING'>('OVERVIEW');
  const [users, setUsers] = useState(initUsers);
  const [exams, setExams] = useState(initExams);
  const [caseQueue, setCaseQueue] = useState(initQueue);
  const [notice, setNotice] = useState('');

  // Quick Create Course
  const [cTitle, setCTitle] = useState('');
  const [cDomain, setCDomain] = useState('Freight Forwarding');
  const [cSummary, setCSummary] = useState('');
  const [cTerm, setCTerm] = useState(1);

  // Quick Create Question
  const [qPrompt, setQPrompt] = useState('');
  const [qTopic, setQTopic] = useState('Incoterms® 2020');
  const [qDomain, setQDomain] = useState('Incoterms');
  const [qCorrect, setQCorrect] = useState('A');
  const [qExp, setQExp] = useState('');

  // Grading inputs
  const [gradeScores, setGradeScores] = useState<Record<string, number>>({});
  const [gradeNotes, setGradeNotes] = useState<Record<string, string>>({});

  async function changeUserRole(userId: string, nextRole: string) {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: nextRole }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)));
      setNotice('Đã cập nhật vai trò người dùng.');
    }
  }

  async function saveExamConfig(examId: string, passingPercent: number, timeLimitMinutes: number) {
    const res = await fetch('/api/admin/exams', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ examId, passingPercent, timeLimitMinutes }),
    });
    if (res.ok) {
      setExams((prev) => prev.map((e) => (e.id === examId ? { ...e, passingPercent, timeLimitMinutes } : e)));
      setNotice('Đã lưu cấu hình đề thi.');
    }
  }

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titleVi: cTitle, domain: cDomain, termNumber: cTerm, summaryVi: cSummary }),
    });
    if (res.ok) {
      setCTitle('');
      setCSummary('');
      setNotice('Đã tạo khóa học mới trong cơ sở dữ liệu!');
      router.refresh();
    } else {
      const d = await res.json();
      setNotice(d.error || 'Lỗi tạo khóa học.');
    }
  }

  async function createQuestion(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'MULTIPLE_CHOICE',
        domain: qDomain,
        topic: qTopic,
        promptVi: qPrompt,
        options: [
          { id: 'A', text: 'Phương án A' },
          { id: 'B', text: 'Phương án B' },
          { id: 'C', text: 'Phương án C' },
          { id: 'D', text: 'Phương án D' },
        ],
        correctAnswer: qCorrect,
        explanationVi: qExp,
      }),
    });
    if (res.ok) {
      setQPrompt('');
      setQExp('');
      setNotice('Đã thêm câu hỏi mới vào ngân hàng đề!');
      router.refresh();
    }
  }

  async function gradeCase(id: string) {
    const score = gradeScores[id] ?? 85;
    const feedback = gradeNotes[id] || 'Phân tích tốt, cần bổ sung chi tiết mốc thời gian & chi phí.';
    const res = await fetch('/api/admin/grade-case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseAttemptId: id, instructorScore: Number(score), instructorFeedback: feedback }),
    });
    if (res.ok) {
      setCaseQueue((prev) =>
        prev.map((c) => (c.id === id ? { ...c, instructorScore: Number(score), instructorFeedback: feedback } : c))
      );
      setNotice('Đã lưu điểm & nhận xét giảng viên!');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="badge bg-signal-50 text-signal-700 border border-signal-200 font-mono mb-1">
            {role} CMS PORTAL
          </span>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Quản trị Nội dung, Ngân hàng Đề &amp; Học viên
          </h1>
        </div>
        <a href="/api/admin/reports/export" className="btn-navy py-2 text-xs">
          <Download className="h-4 w-4" /> Xuất Báo cáo CSV (Excel)
        </a>
      </div>

      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-300 px-4 py-2 text-xs font-semibold text-emerald-800">
          ✓ {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-[#1e314b]">
        {[
          { id: 'OVERVIEW', label: 'Tổng quan', icon: CheckCircle2 },
          { id: 'USERS', label: `Người dùng (${users.length})`, icon: Users },
          { id: 'EXAMS', label: `Cấu hình Đề thi (${exams.length})`, icon: ClipboardCheck },
          { id: 'CONTENT', label: 'Tạo Khóa học & Câu hỏi', icon: FilePlus2 },
          { id: 'GRADING', label: `Chấm Tự luận Case (${caseQueue.length})`, icon: GraduationCap },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id ? 'bg-navy-900 text-white border-navy-900 dark:bg-teal-600' : 'bg-white border-slate-200 text-slate-700 dark:bg-[#0b192e] dark:border-[#233951] dark:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'OVERVIEW' && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { l: 'Tài khoản', v: stats.users },
            { l: 'Khóa học', v: stats.courses },
            { l: 'Bài học', v: stats.lessons },
            { l: 'Phòng Lab', v: stats.labs },
            { l: 'Case Study', v: stats.cases },
            { l: 'Câu hỏi', v: stats.questions },
            { l: 'Đề thi', v: stats.exams },
          ].map((k) => (
            <div key={k.l} className="card-surface p-4 text-center">
              <div className="font-mono text-2xl font-extrabold text-teal-600">{k.v}</div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{k.l}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'USERS' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-[#0f223b] text-slate-500">
              <tr>
                <th className="p-3">Họ tên</th>
                <th className="p-3">Email</th>
                <th className="p-3">XP</th>
                <th className="p-3">Roadmap</th>
                <th className="p-3">Vai trò</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1e314b]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="p-3 font-semibold">{u.name}</td>
                  <td className="p-3 font-mono text-[11px]">{u.email}</td>
                  <td className="p-3 font-mono font-bold text-teal-600">{u.xp}</td>
                  <td className="p-3 text-slate-500">{u.selectedRoadmapSlug || '—'}</td>
                  <td className="p-3">
                    {role === 'ADMIN' ? (
                      <select
                        value={u.role}
                        onChange={(e) => changeUserRole(u.id, e.target.value)}
                        className="input-field py-1 w-auto text-xs"
                      >
                        <option value="LEARNER">LEARNER</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-700">{u.role}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'EXAMS' && (
        <div className="space-y-3">
          {exams.map((ex) => (
            <div key={ex.id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="min-w-[240px] flex-1">
                <div className="font-bold text-navy-900 dark:text-white">{ex.titleVi}</div>
                <div className="font-mono text-[11px] text-slate-500">{ex.slug} · {ex.questionCount} câu</div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5">
                  Phút:
                  <input
                    type="number"
                    defaultValue={ex.timeLimitMinutes}
                    onBlur={(e) => saveExamConfig(ex.id, ex.passingPercent, Number(e.target.value) || ex.timeLimitMinutes)}
                    className="input-field w-16 py-1 font-mono"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  Đạt %:
                  <input
                    type="number"
                    defaultValue={ex.passingPercent}
                    onBlur={(e) => saveExamConfig(ex.id, Number(e.target.value) || ex.passingPercent, ex.timeLimitMinutes)}
                    className="input-field w-16 py-1 font-mono"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'CONTENT' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <form onSubmit={createCourse} className="card-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold"><BookOpen className="h-4 w-4 text-teal-600" /> Tạo Khóa học mới</div>
            <input required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Tên khóa học..." className="input-field" />
            <div className="grid grid-cols-2 gap-2">
              <select value={cDomain} onChange={(e) => setCDomain(e.target.value)} className="input-field text-xs">
                <option value="Freight Forwarding">Freight Forwarding</option>
                <option value="Customs">Customs</option>
                <option value="Warehouse">Warehouse</option>
                <option value="Supply Chain">Supply Chain</option>
              </select>
              <select value={cTerm} onChange={(e) => setCTerm(Number(e.target.value))} className="input-field text-xs">
                <option value={1}>Kỳ 1</option>
                <option value={2}>Kỳ 2</option>
                <option value={3}>Kỳ 3</option>
              </select>
            </div>
            <textarea required rows={3} value={cSummary} onChange={(e) => setCSummary(e.target.value)} placeholder="Mô tả tóm tắt khóa học..." className="input-field" />
            <button type="submit" className="btn-primary py-2 text-xs">Lưu Khóa học vào DB</button>
          </form>

          <form onSubmit={createQuestion} className="card-surface p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold"><ClipboardCheck className="h-4 w-4 text-signal-600" /> Thêm Câu hỏi vào Ngân hàng</div>
            <textarea required rows={2} value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} placeholder="Nội dung câu hỏi..." className="input-field" />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <input value={qDomain} onChange={(e) => setQDomain(e.target.value)} placeholder="Domain" className="input-field" />
              <input value={qTopic} onChange={(e) => setQTopic(e.target.value)} placeholder="Topic" className="input-field" />
              <select value={qCorrect} onChange={(e) => setQCorrect(e.target.value)} className="input-field">
                <option value="A">Đáp án A</option>
                <option value="B">Đáp án B</option>
                <option value="C">Đáp án C</option>
                <option value="D">Đáp án D</option>
              </select>
            </div>
            <textarea required rows={2} value={qExp} onChange={(e) => setQExp(e.target.value)} placeholder="Giải thích đáp án..." className="input-field" />
            <button type="submit" className="btn-navy py-2 text-xs">Thêm Câu hỏi</button>
          </form>
        </div>
      )}

      {tab === 'GRADING' && (
        <div className="space-y-3">
          {caseQueue.length === 0 ? (
            <div className="card-surface p-6 text-center text-xs text-slate-500">Chưa có bài Case Study tự luận nào cần chấm.</div>
          ) : (
            caseQueue.map((c) => (
              <div key={c.id} className="card-surface p-4 space-y-2.5 text-xs">
                <div className="flex justify-between font-bold">
                  <span>{c.userName} — {c.caseTitle}</span>
                  <span className="font-mono text-teal-600">Tự động: {c.autoScore}đ {c.instructorScore !== null ? `· GV: ${c.instructorScore}đ` : ''}</span>
                </div>
                <p className="rounded bg-slate-50 p-2.5 dark:bg-[#11233c] text-slate-700 dark:text-slate-200">
                  {c.writtenAnalysis || '(Học viên chỉ chọn phương án trắc nghiệm quyết định)'}
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={c.instructorScore ?? c.autoScore}
                    onChange={(e) => setGradeScores((p) => ({ ...p, [c.id]: Number(e.target.value) }))}
                    className="input-field w-20 py-1.5 font-mono"
                  />
                  <input
                    placeholder="Nhận xét chi tiết của giảng viên..."
                    defaultValue={c.instructorFeedback || ''}
                    onChange={(e) => setGradeNotes((p) => ({ ...p, [c.id]: e.target.value }))}
                    className="input-field flex-1 py-1.5"
                  />
                  <button onClick={() => gradeCase(c.id)} className="btn-primary py-1.5 px-3 text-xs">Lưu điểm GV</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
