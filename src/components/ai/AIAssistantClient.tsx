'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Send, Lock, Sparkles, User, ExternalLink } from 'lucide-react';
import { generateAIChatResponse, type AIPersona } from '@/lib/ai-engine';
import { useAuth } from '@/context/AuthContext';
import { EXAM_BY_ID } from '@/lib/curriculum';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  locked?: boolean;
  provider?: string;
  coachingNote?: string;
  citations?: Array<{ title: string; source: string; url?: string; lessonSlug?: string }>;
  suggestedActions?: Array<{ label: string; href: string }>;
}

const PERSONAS: Array<{ id: AIPersona; label: string; desc: string }> = [
  { id: 'TUTOR', label: 'Trợ lý Giáo trình (LogiAI)', desc: 'Trích dẫn chuẩn FIATA/ICC/VN Law' },
  { id: 'SHIPPER', label: 'Đóng vai Shipper (XNK)', desc: 'Thực hành tư vấn FOB/CIF & báo giá' },
  { id: 'CARRIER', label: 'Đóng vai Hãng tàu', desc: 'Xử lý Blank Sailing & xin Free DEM/DET' },
  { id: 'SUPPLIER', label: 'Đóng vai Nhà cung cấp', desc: 'Đàm phán Split Shipment & Lead Time' },
  { id: 'CUSTOMS', label: 'Huấn luyện viên Hải quan', desc: 'Giải đáp phân luồng & C/O mô phỏng' },
];

const QUICK_PROMPTS = [
  'Khác biệt giữa FOB và FCA khi đóng hàng container theo Incoterms 2020?',
  'Cách tính Chargeable Weight hàng Air chia 6000 và quy tắc Breakpoint?',
  'Phân biệt Demurrage (DEM), Detention (DET) và Storage?',
  'Cập nhật mô hình Cục Hải quan theo QĐ 382/QĐ-BTC năm 2025?',
  'Công thức EOQ, Safety Stock và Reorder Point?',
];

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    return parts.map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={i} className="font-bold text-navy-900 dark:text-white">{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith('`') && p.endsWith('`')) {
        return <code key={i} className="font-mono text-[11px] rounded bg-slate-200/70 px-1 py-0.5 text-petrol-800 dark:bg-slate-800 dark:text-petrol-300">{p.slice(1, -1)}</code>;
      }
      if (p.startsWith('*') && p.endsWith('*') && p.length > 2) {
        return <em key={i}>{p.slice(1, -1)}</em>;
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });
  };
  return (
    <div className="space-y-1.5">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="text-sm font-bold text-petrol-800 dark:text-petrol-300 pt-1">{renderInline(line.slice(4))}</h3>;
        }
        if (line.startsWith('- ')) {
          return (
            <div key={idx} className="flex gap-1.5 pl-1">
              <span className="text-petrol-600 font-bold">•</span>
              <div>{renderInline(line.slice(2))}</div>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

export function AIAssistantClient({ initialQuery }: { initialQuery?: string }) {
  const { examAttempts } = useAuth();
  const [persona, setPersona] = useState<AIPersona>('TUTOR');
  const [input, setInput] = useState(initialQuery || '');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      content:
        'Xin chào! Tôi là **LogiAI** — trợ lý học tập và huấn luyện nghiệp vụ Logistics & Supply Chain.\n\nTôi ưu tiên trích dẫn trực tiếp từ thư viện giáo trình đã xác minh (FIATA, ICC Incoterms® 2020, ASCM, IATA, quy định Hải quan VN kèm ngày cập nhật) và **tự động khóa khi bạn đang làm bài thi mô phỏng (Simulation Mode)**.',
    },
  ]);

  useEffect(() => {
    if (initialQuery) {
      setInput(initialQuery);
    }
  }, [initialQuery]);

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setLoading(true);
    try {
      const activeSim = examAttempts.find(
        (a) =>
          a.mode === 'SIMULATION' &&
          a.status === 'IN_PROGRESS' &&
          new Date(a.expiresAt).getTime() > Date.now()
      );
      const data = await generateAIChatResponse({
        message: content,
        persona,
        activeSimExam: activeSim
          ? {
              id: activeSim.id,
              title:
                (activeSim.examId ? EXAM_BY_ID.get(activeSim.examId)?.titleVi : null) ||
                activeSim.customTitle ||
                'Exam Simulation',
              expiresAt: activeSim.expiresAt,
            }
          : null,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          locked: data.locked,
          provider: data.provider,
          coachingNote: data.coachingNote,
          citations: data.citations,
          suggestedActions: data.suggestedActions,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      {/* Left Persona Selector */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="card-surface p-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Chọn Chế độ / Vai trò AI Mentor
          </div>
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPersona(p.id);
                setMessages([
                  {
                    role: 'assistant',
                    content:
                      p.id === 'TUTOR'
                        ? 'Đã chuyển sang chế độ **Trợ lý Giáo trình (LogiAI)** có trích dẫn nguồn xác minh.'
                        : `Đã kích hoạt chế độ **Roleplay Mentor: ${p.label}**. Hãy gửi tin nhắn mở đầu (ví dụ hỏi Incoterms, lịch tàu, Blank Sailing, Split Shipment hoặc C/O) để luyện kỹ năng giao tiếp nghiệp vụ!`,
                  },
                ]);
              }}
              className={`w-full rounded-xl border p-3 text-left transition ${
                persona === p.id
                  ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-900/25'
                  : 'border-slate-200 hover:border-teal-400 dark:border-[#233951]'
              }`}
            >
              <div className="text-xs font-bold text-navy-900 dark:text-white">{p.label}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.desc}</div>
            </button>
          ))}
        </div>

        <div className="card-surface p-4 space-y-2">
          <div className="text-xs font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" /> Câu hỏi gợi ý
          </div>
          <div className="space-y-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="w-full text-left rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 px-3 py-2 text-[11px] text-slate-700 transition dark:bg-[#11233c] dark:border-[#233951] dark:text-slate-200"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Right Chat Console */}
      <div className="lg:col-span-8 card-surface flex flex-col h-[72vh] min-h-[500px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0a1628] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-petrol-600 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold">{PERSONAS.find((p) => p.id === persona)?.label}</h1>
              <div className="font-mono text-[10px] text-petrol-300">Verified Curriculum RAG · Exam Integrity Protected</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className={`h-7 w-7 rounded-full shrink-0 flex items-center justify-center ${m.locked ? 'bg-rose-100 text-rose-600' : 'bg-petrol-100 text-petrol-700'}`}>
                  {m.locked ? <Lock className="h-3.5 w-3.5" /> : <Bot className="h-4 w-4" />}
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-lg px-4 py-3 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#0a1628] text-white'
                    : m.locked
                      ? 'bg-rose-50 border border-rose-300 text-rose-900 dark:bg-rose-900/25 dark:text-rose-200'
                      : 'bg-slate-50 border border-[#dce2ea] text-navy-900 dark:bg-[#112035] dark:border-slate-700 dark:text-slate-100'
                }`}
              >
                {m.role === 'assistant' ? renderFormattedText(m.content) : m.content}

                {m.coachingNote && (
                  <div className="mt-2.5 rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 dark:bg-amber-900/25 dark:text-amber-200">
                    <strong>Nhận xét Coaching:</strong> {m.coachingNote}
                  </div>
                )}

                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-navy-700 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Nguồn trích dẫn đã xác minh:</div>
                    {m.citations.map((c, ci) => (
                      <div key={ci} className="text-[11px] flex items-center gap-1.5">
                        <span>• {c.title} — <em>{c.source}</em></span>
                        {c.url && (
                          <a href={c.url} target="_blank" rel="noreferrer" className="text-teal-600 inline-flex items-center">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {m.suggestedActions.map((a) => (
                      <Link
                        key={a.href + a.label}
                        href={a.href}
                        className="rounded-full border border-teal-300 bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold text-teal-800 hover:bg-teal-100 dark:bg-teal-900/30 dark:text-teal-200"
                      >
                        {a.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              {m.role === 'user' && (
                <div className="h-7 w-7 rounded-full shrink-0 bg-navy-200 text-navy-900 flex items-center justify-center">
                  <User className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400 italic">LogiAI đang tra cứu giáo trình đã xác minh...</div>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 border-t border-slate-200 bg-slate-50 dark:border-[#1e314b] dark:bg-[#081529] flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Nhập câu hỏi thuật ngữ, công thức, quy trình hoặc phản hồi tình huống..."
            className="input-field flex-1"
          />
          <button type="submit" disabled={loading} className="btn-primary px-4">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
