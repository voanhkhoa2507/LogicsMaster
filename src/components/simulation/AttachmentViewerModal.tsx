'use client';

import React, { useEffect } from 'react';
import {
  X,
  FileText,
  FileSpreadsheet,
  Landmark,
  Download,
  Printer,
  CheckCircle2,
  FolderOpen,
} from 'lucide-react';
import type { DossierAttachment } from '@/lib/lab-attachments';
import { downloadAttachmentFile, printAttachmentAsPdf } from '@/lib/attachment-export';
import { cn } from '@/lib/utils';

const COL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function AttachmentViewerModal({
  attachments,
  activeId,
  readIds,
  onSelect,
  onClose,
}: {
  attachments: DossierAttachment[];
  activeId: string | null;
  readIds: string[];
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!activeId) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeId, onClose]);

  if (!activeId) return null;
  const active = attachments.find((a) => a.id === activeId) || attachments[0];
  if (!active) return null;

  const isSheet = active.kind === 'SPREADSHEET';
  const isSwift = active.kind === 'SWIFT_MT700';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5">
      <div className="fixed inset-0 bg-[#060d17]/75 backdrop-blur-[2px]" onClick={onClose} />

      <div className="relative z-10 flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-100 shadow-2xl dark:bg-[#08111f]">
        {/* Top Viewer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0a1628] px-4 py-3 text-white border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-md', isSheet ? 'bg-emerald-600/25 text-emerald-300' : isSwift ? 'bg-violet-600/25 text-violet-300' : 'bg-sky-600/25 text-sky-300')}>
              {isSheet ? <FileSpreadsheet className="h-4 w-4" /> : isSwift ? <Landmark className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
            </div>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-white truncate">{active.filename}</div>
              <div className="text-[11px] text-slate-400 truncate">
                {active.docRef} · {active.issuedBy} · {active.issuedDate}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => printAttachmentAsPdf(active)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 transition"
            >
              <Printer className="h-3.5 w-3.5" /> In / Lưu PDF
            </button>
            <button
              type="button"
              onClick={() => downloadAttachmentFile(active)}
              className="inline-flex items-center gap-1.5 rounded-md bg-petrol-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-petrol-500 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Tải {isSheet ? '.CSV (Excel)' : '.DOC (Word)'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng tài liệu"
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Split Body */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          {/* Left File Switcher Rail */}
          <aside className="md:w-72 w-full shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white overflow-y-auto dark:border-slate-800 dark:bg-[#0c1726]">
            <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-slate-500">
              <FolderOpen className="h-3.5 w-3.5 text-petrol-600" />
              Bộ hồ sơ ({attachments.length} file)
            </div>
            <div className="p-2 flex md:flex-col gap-1.5 overflow-x-auto">
              {attachments.map((att) => {
                const selected = att.id === active.id;
                const read = readIds.includes(att.id);
                const s = att.kind === 'SPREADSHEET';
                const w = att.kind === 'SWIFT_MT700';
                return (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => onSelect(att.id)}
                    className={cn(
                      'w-full min-w-[200px] md:min-w-0 rounded-lg border p-2.5 text-left transition flex items-start gap-2.5',
                      selected
                        ? 'border-petrol-600 bg-petrol-50/80 dark:bg-petrol-950/40 dark:border-petrol-500'
                        : 'border-slate-200 hover:border-petrol-400 bg-slate-50/60 dark:border-slate-800 dark:bg-[#112035]/60'
                    )}
                  >
                    {s ? (
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : w ? (
                      <Landmark className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                    ) : (
                      <FileText className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-navy-900 dark:text-white truncate">{att.displayTitleVi}</div>
                      <div className="font-mono text-[9.5px] text-slate-500 truncate mt-0.5">{att.filename}</div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="font-mono text-[9px] text-slate-400">{att.fileSizeLabel}</span>
                        {read && (
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-semibold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Đã xem
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Paper / Spreadsheet Viewer Canvas */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {/* SPREADSHEET VIEW */}
            {isSheet && (
              <div className="mx-auto max-w-4xl rounded-lg border-2 border-emerald-700/40 bg-white shadow-md overflow-hidden dark:border-emerald-700/60 dark:bg-[#0d1929]">
                <div className="bg-emerald-800 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-bold">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-200" />
                    <span>{active.displayTitleVi}</span>
                  </div>
                  <span className="font-mono text-[10px] rounded bg-emerald-900/70 px-2 py-0.5 text-emerald-100">
                    Sheet: {active.sheetName || 'Data'}
                  </span>
                </div>

                {active.keyValues && active.keyValues.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-4 bg-emerald-50/50 border-b border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/50">
                    {active.keyValues.map((kv) => (
                      <div key={kv.label} className="rounded bg-white border border-emerald-200/80 px-2.5 py-1.5 dark:bg-[#0c1726] dark:border-emerald-800/60">
                        <div className="font-mono text-[9px] uppercase text-slate-400">{kv.label}</div>
                        <div className="font-mono text-xs font-bold text-navy-900 dark:text-white mt-0.5">{kv.value}</div>
                      </div>
                    ))}
                  </div>
                )}

                {active.tableHeaders && active.tableRows && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse font-mono tabular-nums">
                      <thead>
                        <tr className="bg-slate-100 text-slate-500 text-[10px] dark:bg-[#112035] dark:text-slate-400">
                          <th className="w-9 border border-slate-200 p-1.5 text-center dark:border-slate-700">#</th>
                          {active.tableHeaders.map((_, ci) => (
                            <th key={ci} className="border border-slate-200 p-1.5 text-center font-bold dark:border-slate-700">
                              {COL_LETTERS[ci] || ci + 1}
                            </th>
                          ))}
                        </tr>
                        <tr className="bg-emerald-50 text-emerald-950 font-sans dark:bg-emerald-950/40 dark:text-emerald-200">
                          <th className="border border-slate-200 p-2 text-center font-mono text-[10px] dark:border-slate-700">1</th>
                          {active.tableHeaders.map((h) => (
                            <th key={h} className="border border-slate-200 p-2 text-left text-[11px] font-bold dark:border-slate-700">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {active.tableRows.map((row, ri) => (
                          <tr key={ri} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20">
                            <td className="border border-slate-200 bg-slate-50 p-2 text-center text-[10px] text-slate-400 dark:border-slate-700 dark:bg-[#112035]">
                              {ri + 2}
                            </td>
                            {row.map((cell, ci) => (
                              <td key={ci} className="border border-slate-200 p-2 text-navy-900 dark:border-slate-700 dark:text-slate-100">
                                {String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {active.footnoteVi && (
                  <div className="bg-slate-50 px-4 py-2.5 text-[11px] text-slate-600 border-t border-slate-200 dark:bg-[#112035] dark:border-slate-700 dark:text-slate-300">
                    <strong>Ghi chú bảng tính:</strong> {active.footnoteVi}
                  </div>
                )}
              </div>
            )}

            {/* SWIFT MT700 VIEW */}
            {isSwift && (
              <div className="mx-auto max-w-3xl rounded-lg border-2 border-violet-300 bg-white shadow-md overflow-hidden dark:border-violet-800 dark:bg-[#0d1929]">
                <div className="bg-[#1e1b4b] text-white px-5 py-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                      Bank SWIFT Transmission · MT700 Issue of a Documentary Credit
                    </div>
                    <h3 className="text-base font-extrabold mt-1">{active.displayTitleVi}</h3>
                    <div className="text-xs text-violet-200/85 mt-0.5">{active.issuedBy}</div>
                  </div>
                  {active.stampText && (
                    <span className="rounded border-2 border-amber-300/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 tracking-wider">
                      {active.stampText}
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {active.swiftFields?.map((f) => (
                    <div key={f.tag} className="grid sm:grid-cols-[86px_1fr] gap-2 px-5 py-3 text-xs hover:bg-violet-50/35 dark:hover:bg-violet-950/20">
                      <div className="font-mono font-extrabold text-violet-700 dark:text-violet-300">
                        :{f.tag}:
                      </div>
                      <div>
                        <div className="font-mono text-[9.5px] uppercase tracking-wide text-slate-400 font-bold">
                          {f.name}
                        </div>
                        <div className="font-mono text-xs text-navy-900 dark:text-slate-100 whitespace-pre-line mt-0.5 leading-relaxed">
                          {f.value}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {active.footnoteVi && (
                  <div className="bg-amber-50 border-t border-amber-200 px-5 py-3 text-[11px] text-amber-900 dark:bg-amber-950/30 dark:border-amber-800/50 dark:text-amber-200">
                    <strong>Lưu ý nghiệp vụ L/C:</strong> {active.footnoteVi}
                  </div>
                )}
              </div>
            )}

            {/* AUTHENTIC PAPER DOCUMENT VIEW */}
            {!isSheet && !isSwift && (
              <div className="mx-auto max-w-3xl rounded-lg border border-slate-300 bg-white shadow-md overflow-hidden dark:border-slate-700 dark:bg-[#0d1929]">
                <div className="bg-[#0a1628] text-white px-6 py-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-petrol-300">
                      {active.issuedBy}
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold mt-1">{active.displayTitleVi}</h3>
                    <p className="text-xs text-slate-300 mt-0.5">{active.subtitleVi}</p>
                  </div>
                  <div className="text-right font-mono text-[10px] text-slate-300 space-y-0.5">
                    <div>REF: <strong className="text-white">{active.docRef}</strong></div>
                    <div>DATE: {active.issuedDate}</div>
                    {active.stampText && (
                      <div className="pt-1.5">
                        <span className="inline-block rounded border-2 border-petrol-400 px-2 py-0.5 text-[9.5px] font-bold text-petrol-300 tracking-wider">
                          {active.stampText}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4 text-xs">
                  {active.parties && active.parties.length > 0 && (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {active.parties.map((p) => (
                        <div key={p.role} className="rounded-md border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-[#112035]">
                          <div className="font-mono text-[9.5px] uppercase text-slate-500 font-bold">{p.role}</div>
                          <div className="font-bold text-navy-900 dark:text-white mt-0.5">{p.name}</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">{p.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {active.keyValues && active.keyValues.length > 0 && (
                    <div className="rounded-md border border-slate-200 overflow-hidden dark:border-slate-700">
                      <table className="w-full text-xs">
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                          {active.keyValues.map((kv) => (
                            <tr key={kv.label}>
                              <td className="w-2/5 bg-slate-50 px-3 py-2 font-semibold text-slate-600 dark:bg-[#112035] dark:text-slate-300">
                                {kv.label}
                              </td>
                              <td className="px-3 py-2 font-mono text-navy-900 dark:text-white">{kv.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {active.tableHeaders && active.tableRows && (
                    <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-700">
                      <table className="w-full text-[11px] text-left">
                        <thead className="bg-slate-900 text-white">
                          <tr>
                            {active.tableHeaders.map((h) => (
                              <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                          {active.tableRows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((c, ci) => (
                                <td key={ci} className="px-3 py-2 font-mono text-navy-900 dark:text-slate-100">{String(c)}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {active.sections?.map((sec) => (
                    <div key={sec.heading} className="space-y-1.5 pt-1">
                      <h4 className="font-bold text-navy-900 dark:text-white border-b border-slate-200 pb-1 dark:border-slate-700">
                        {sec.heading}
                      </h4>
                      {sec.paragraphs?.map((p) => (
                        <p key={p} className="text-slate-700 dark:text-slate-200 leading-relaxed">{p}</p>
                      ))}
                      {sec.bullets && (
                        <ul className="space-y-1 text-slate-700 dark:text-slate-200 pl-4 list-disc">
                          {sec.bullets.map((b) => <li key={b}>{b}</li>)}
                        </ul>
                      )}
                    </div>
                  ))}

                  {active.footnoteVi && (
                    <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-[#112035] dark:text-slate-300">
                      * {active.footnoteVi}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-between text-[10px] font-mono text-slate-400">
                    <span>LOGIMASTER AUTHENTIC TRAINING DOSSIER</span>
                    <span>{active.docRef}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
