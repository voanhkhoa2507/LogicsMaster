'use client';

import type { DossierAttachment } from './lab-attachments';

function csvCell(v: string | number): string {
  const s = String(v ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPrintableHtml(att: DossierAttachment): string {
  const partiesHtml = att.parties?.length
    ? `<div class="grid2">${att.parties
        .map(
          (p) =>
            `<div class="box"><div class="label">${escapeHtml(p.role)}</div><div class="bold">${escapeHtml(p.name)}</div><div class="small">${escapeHtml(p.detail)}</div></div>`
        )
        .join('')}</div>`
    : '';

  const kvHtml = att.keyValues?.length
    ? `<table class="kv">${att.keyValues
        .map(
          (kv) =>
            `<tr><th>${escapeHtml(kv.label)}</th><td>${escapeHtml(kv.value)}</td></tr>`
        )
        .join('')}</table>`
    : '';

  const swiftHtml = att.swiftFields?.length
    ? `<div class="swift">${att.swiftFields
        .map(
          (f) =>
            `<div class="swift-row"><div class="swift-tag">:${escapeHtml(f.tag)}:</div><div><div class="label">${escapeHtml(f.name)}</div><div class="mono pre">${escapeHtml(f.value)}</div></div></div>`
        )
        .join('')}</div>`
    : '';

  const tableHtml =
    att.tableHeaders?.length && att.tableRows?.length
      ? `<table class="grid"><thead><tr>${att.tableHeaders
          .map((h) => `<th>${escapeHtml(h)}</th>`)
          .join('')}</tr></thead><tbody>${att.tableRows
          .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(String(c))}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      : '';

  const sectionsHtml = att.sections?.length
    ? att.sections
        .map(
          (sec) =>
            `<div class="sec"><h3>${escapeHtml(sec.heading)}</h3>${
              sec.paragraphs?.map((p) => `<p>${escapeHtml(p)}</p>`).join('') || ''
            }${
              sec.bullets?.length
                ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                : ''
            }</div>`
        )
        .join('')
    : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(att.filename)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: Inter, 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 24px; font-size: 12px; line-height: 1.5; }
  .header { background: #0a1628; color: #fff; padding: 16px 20px; border-radius: 6px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .brand { font-size: 10px; letter-spacing: 1.6px; text-transform: uppercase; color: #67e8f9; font-weight: 700; }
  .title { font-size: 16px; font-weight: 800; margin-top: 4px; }
  .meta { text-align: right; font-family: monospace; font-size: 10px; color: #cbd5e1; white-space: nowrap; }
  .stamp { display: inline-block; margin-top: 12px; border: 2px solid #0e7490; color: #0e7490; font-family: monospace; font-weight: 800; font-size: 10px; padding: 2px 8px; border-radius: 3px; letter-spacing: 1px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
  .box { border: 1px solid #cbd5e1; border-radius: 4px; padding: 10px 12px; background: #f8fafc; }
  .label { font-size: 9px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 0.6px; }
  .bold { font-weight: 700; margin-top: 2px; }
  .small { font-size: 11px; color: #475569; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; }
  table.kv th { width: 34%; text-align: left; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 7px 10px; font-size: 11px; color: #334155; }
  table.kv td { border: 1px solid #cbd5e1; padding: 7px 10px; font-family: monospace; font-size: 11px; }
  table.grid th { background: #0f172a; color: #fff; text-align: left; padding: 7px 9px; font-size: 10.5px; border: 1px solid #0f172a; }
  table.grid td { border: 1px solid #cbd5e1; padding: 7px 9px; font-size: 11px; }
  table.grid tr:nth-child(even) td { background: #f8fafc; }
  .swift { margin-top: 14px; border: 1px solid #cbd5e1; border-radius: 4px; overflow: hidden; }
  .swift-row { display: grid; grid-template-columns: 62px 1fr; gap: 8px; padding: 8px 12px; border-bottom: 1px solid #e2e8f0; }
  .swift-tag { font-family: monospace; font-weight: 800; color: #0e7490; }
  .mono { font-family: monospace; font-size: 11px; }
  .pre { white-space: pre-line; margin-top: 2px; }
  .sec { margin-top: 14px; }
  .sec h3 { font-size: 12px; margin: 0 0 6px; color: #0a1628; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; }
  .sec ul { margin: 4px 0 0; padding-left: 18px; }
  .sec li { margin-bottom: 3px; }
  .foot { margin-top: 20px; padding-top: 10px; border-top: 1px dashed #94a3b8; font-size: 10px; color: #64748b; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">LogiMaster Training Dossier · ${escapeHtml(att.issuedBy)}</div>
      <div class="title">${escapeHtml(att.displayTitleVi)}</div>
      <div style="font-size:11px;color:#e2e8f0;margin-top:2px;">${escapeHtml(att.subtitleVi)}</div>
    </div>
    <div class="meta">
      <div>REF: ${escapeHtml(att.docRef)}</div>
      <div>DATE: ${escapeHtml(att.issuedDate)}</div>
      <div>FILE: ${escapeHtml(att.filename)}</div>
    </div>
  </div>
  ${att.stampText ? `<div class="stamp">${escapeHtml(att.stampText)}</div>` : ''}
  ${partiesHtml}
  ${kvHtml}
  ${swiftHtml}
  ${tableHtml}
  ${sectionsHtml}
  ${att.footnoteVi ? `<div class="foot">* ${escapeHtml(att.footnoteVi)}</div>` : ''}
  <div class="foot" style="margin-top:8px;">Tài liệu thực hành mô phỏng của LogiMaster Academy — chỉ phục vụ đào tạo nghiệp vụ Logistics &amp; Supply Chain.</div>
</body>
</html>`;
}

export function downloadAttachmentFile(att: DossierAttachment): void {
  if (typeof document === 'undefined') return;
  const baseName = att.filename.replace(/\.[^.]+$/, '');

  if (att.kind === 'SPREADSHEET' && att.tableHeaders?.length && att.tableRows?.length) {
    const lines: string[] = [];
    lines.push([`# ${att.displayTitleVi} (${att.docRef})`].map(csvCell).join(','));
    lines.push([`# Issued by: ${att.issuedBy} | Date: ${att.issuedDate}`].map(csvCell).join(','));
    if (att.keyValues?.length) {
      lines.push('');
      for (const kv of att.keyValues) {
        lines.push([kv.label, kv.value].map(csvCell).join(','));
      }
    }
    lines.push('');
    lines.push(att.tableHeaders.map(csvCell).join(','));
    for (const row of att.tableRows) {
      lines.push(row.map(csvCell).join(','));
    }
    if (att.footnoteVi) {
      lines.push('');
      lines.push([`Note: ${att.footnoteVi}`].map(csvCell).join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, `${baseName}.csv`);
    return;
  }

  const html = buildPrintableHtml(att);
  const blob = new Blob(['\uFEFF' + html], { type: 'application/msword;charset=utf-8;' });
  triggerBlobDownload(blob, `${baseName}.doc`);
}

export function printAttachmentAsPdf(att: DossierAttachment): void {
  if (typeof window === 'undefined') return;
  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) {
    downloadAttachmentFile(att);
    return;
  }
  win.document.open();
  win.document.write(buildPrintableHtml(att));
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch {
      // Ignore if print dialog blocked
    }
  }, 250);
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
