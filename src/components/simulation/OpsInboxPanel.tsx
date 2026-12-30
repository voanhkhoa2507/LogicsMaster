'use client';

import React, { useState } from 'react';
import {
  Mail,
  Paperclip,
  AlertTriangle,
  Send,
  CheckCircle2,
  XCircle,
  MessageSquare,
  FileText,
  FileSpreadsheet,
  Landmark,
  Download,
  ExternalLink,
} from 'lucide-react';
import type { DossierAttachment } from '@/lib/lab-attachments';
import { downloadAttachmentFile } from '@/lib/attachment-export';
import { cn } from '@/lib/utils';

export interface OpsReplyOption {
  id: string;
  labelVi: string;
  previewBodyVi: string;
  quality: 'OPTIMAL' | 'OK' | 'RISKY';
  feedbackVi: string;
}

export function OpsInboxPanel({
  title = 'Hộp thư Điều hành (Ops Inbox)',
  from,
  subject,
  body,
  timeLabel = 'Hôm nay · 08:30',
  isUrgent = false,
  attachments = [],
  readAttachmentIds = [],
  onOpenAttachment,
  alertNote,
  replyOptions,
  onInsertReply,
}: {
  title?: string;
  from: string;
  subject: string;
  body: string;
  timeLabel?: string;
  isUrgent?: boolean;
  attachments?: DossierAttachment[];
  readAttachmentIds?: string[];
  onOpenAttachment?: (id: string) => void;
  alertNote?: string;
  replyOptions?: OpsReplyOption[];
  onInsertReply?: (text: string) => void;
}) {
  const [selectedReplyId, setSelectedReplyId] = useState<string | null>(null);
  const selectedReply = replyOptions?.find((r) => r.id === selectedReplyId) || null;

  return (
    <div className="card-surface overflow-hidden">
      {/* Inbox Header */}
      <div className={cn('px-4 py-2.5 border-b flex items-center justify-between gap-2', isUrgent ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/35 dark:border-rose-800/60' : 'bg-[#eff2f5] border-[#dce2ea] dark:bg-[#0f1d30] dark:border-slate-800')}>
        <div className="flex items-center gap-2 text-xs font-bold text-navy-900 dark:text-white">
          <Mail className={cn('h-4 w-4', isUrgent ? 'text-rose-600' : 'text-petrol-600')} />
          <span>{title}</span>
          <span className={cn('inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold text-white', isUrgent ? 'bg-rose-600' : 'bg-petrol-600')}>
            1 mới
          </span>
        </div>
        <span className="font-mono text-[10px] text-slate-500">{timeLabel}</span>
      </div>

      {/* Email Body */}
      <div className="p-4 space-y-3 text-xs">
        <div className="border-b border-slate-100 pb-2.5 space-y-1 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-slate-500">
              Từ: <strong className="text-navy-900 dark:text-slate-100">{from}</strong>
            </span>
            {isUrgent && (
              <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
                <AlertTriangle className="h-3 w-3" /> KHẨN CẤP
              </span>
            )}
          </div>
          <div className="text-sm font-bold text-navy-900 dark:text-white">{subject}</div>
        </div>

        <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
          {body}
        </p>

        {alertNote && (
          <div className="rounded-md border border-rose-200 bg-rose-50/70 px-3 py-2 text-[11px] text-rose-900 dark:bg-rose-950/30 dark:border-rose-800/50 dark:text-rose-200 flex items-start gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-600 shrink-0 mt-0.5" />
            <span>{alertNote}</span>
          </div>
        )}

        {attachments.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <Paperclip className="h-3.5 w-3.5 text-petrol-600" />
                Hồ sơ đính kèm ({attachments.length} file thật — nhấn để mở)
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Đã đọc {attachments.filter((a) => readAttachmentIds.includes(a.id)).length}/{attachments.length}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {attachments.map((att) => {
                const isSheet = att.kind === 'SPREADSHEET';
                const isSwift = att.kind === 'SWIFT_MT700';
                const isRead = readAttachmentIds.includes(att.id);
                return (
                  <div
                    key={att.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenAttachment?.(att.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenAttachment?.(att.id);
                      }
                    }}
                    className={cn(
                      'group flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition cursor-pointer',
                      isRead
                        ? 'border-emerald-300 bg-emerald-50/40 hover:border-emerald-500 dark:border-emerald-800/70 dark:bg-emerald-950/20'
                        : 'border-slate-200 bg-slate-50/70 hover:border-petrol-500 hover:bg-petrol-50/40 dark:border-slate-700 dark:bg-[#112035]'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-md',
                        isSheet
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : isSwift
                            ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300'
                            : 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
                      )}
                    >
                      {isSheet ? (
                        <FileSpreadsheet className="h-4 w-4" />
                      ) : isSwift ? (
                        <Landmark className="h-4 w-4" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-navy-900 dark:text-white truncate flex items-center gap-1">
                        <span className="truncate">{att.displayTitleVi}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-slate-400 group-hover:text-petrol-600" />
                      </div>
                      <div className="font-mono text-[9.5px] text-slate-500 truncate mt-0.5">{att.filename}</div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="font-mono text-[9px] text-slate-400">{att.fileSizeLabel}</span>
                        {isRead ? (
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Đã xem
                          </span>
                        ) : (
                          <span className="text-[9.5px] font-semibold text-petrol-700 dark:text-petrol-300">
                            Mở xem
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      title={`Tải về ${att.filename}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadAttachmentFile(att);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-white hover:text-petrol-700 dark:hover:bg-[#0c1726] shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Quick-Reply Roleplay */}
        {replyOptions && replyOptions.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-navy-900 dark:text-white">
              <MessageSquare className="h-3.5 w-3.5 text-petrol-600" />
              Thực hành Phản hồi nhanh (Roleplay Giao tiếp Khách hàng):
            </div>
            <div className="grid gap-1.5">
              {replyOptions.map((opt) => {
                const active = selectedReplyId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedReplyId(opt.id)}
                    className={cn(
                      'rounded-md border px-3 py-2 text-left text-[11px] transition',
                      active
                        ? 'border-petrol-600 bg-petrol-50/70 dark:bg-petrol-950/35'
                        : 'border-slate-200 bg-slate-50/60 hover:border-petrol-400 dark:border-slate-700 dark:bg-[#112035]'
                    )}
                  >
                    <span className="font-semibold text-navy-900 dark:text-slate-100">{opt.labelVi}</span>
                  </button>
                );
              })}
            </div>

            {selectedReply && (
              <div
                className={cn(
                  'rounded-md border p-3 space-y-2 text-[11px]',
                  selectedReply.quality === 'OPTIMAL'
                    ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/30'
                    : selectedReply.quality === 'OK'
                      ? 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/30'
                      : 'border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30'
                )}
              >
                <div className="flex items-start gap-2 font-medium text-navy-900 dark:text-slate-100">
                  {selectedReply.quality === 'OPTIMAL' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className={cn('h-4 w-4 shrink-0 mt-0.5', selectedReply.quality === 'OK' ? 'text-amber-600' : 'text-rose-600')} />
                  )}
                  <span>{selectedReply.feedbackVi}</span>
                </div>
                <div className="rounded bg-white/85 border border-slate-200 p-2 font-sans text-slate-600 italic dark:bg-[#0c1726] dark:border-slate-700 dark:text-slate-300">
                  &ldquo;{selectedReply.previewBodyVi}&rdquo;
                </div>
                {onInsertReply && (
                  <button
                    type="button"
                    onClick={() => onInsertReply(selectedReply.previewBodyVi)}
                    className="inline-flex items-center gap-1 text-petrol-700 font-semibold hover:underline dark:text-petrol-300"
                  >
                    <Send className="h-3 w-3" /> Chèn khung phản hồi này vào bài phân tích
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
