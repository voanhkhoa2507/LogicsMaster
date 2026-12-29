'use client';

import React from 'react';
import Link from 'next/link';
import {
  Ship,
  Anchor,
  Plane,
  Warehouse,
  Truck,
  ClipboardCheck,
  FlaskConical,
  Briefcase,
  Calculator,
  Award,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Globe2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { useAuth } from '@/context/AuthContext';
import {
  STATIC_ROADMAPS,
  STATIC_COURSES,
  STATIC_LESSONS,
  STATIC_LABS,
  STATIC_CASES,
  STATIC_QUESTIONS,
  STATIC_CERTIFICATIONS,
} from '@/lib/curriculum';

export default function HomePage() {
  const { user } = useAuth();
  const roadmapCount = STATIC_ROADMAPS.length;
  const courseCount = STATIC_COURSES.length;
  const lessonCount = STATIC_LESSONS.length;
  const labCount = STATIC_LABS.length;
  const caseCount = STATIC_CASES.length;
  const questionCount = STATIC_QUESTIONS.length;
  const certCount = STATIC_CERTIFICATIONS.length;

  const coreRoadmaps = STATIC_ROADMAPS.filter((r) => r.category === 'CORE').slice(0, 8);
  const featuredCases = STATIC_CASES.slice(0, 3);
  const certs = STATIC_CERTIFICATIONS.slice(0, 6);

  const iconMap: Record<string, React.ReactNode> = {
    Ship: <Ship className="h-5 w-5" />,
    Anchor: <Anchor className="h-5 w-5" />,
    Plane: <Plane className="h-5 w-5" />,
    Warehouse: <Warehouse className="h-5 w-5" />,
    Truck: <Truck className="h-5 w-5" />,
  };

  return (
    <div className="min-h-screen bg-[#f6f7f4] dark:bg-[#060d17] text-navy-900 dark:text-slate-100">
      <PublicNavbar loggedIn={Boolean(user)} />

      {/* Editorial Control Tower Hero */}
      <section className="relative overflow-hidden bg-[#0a1628] text-white border-b border-slate-800">
        <div className="absolute inset-0 atlas-grid-bg opacity-80" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded border border-petrol-500/40 bg-petrol-600/15 px-3 py-1 font-mono text-[11px] font-medium text-petrol-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>FIATA · IATA · ASCM · ICC Incoterms® 2020 · WCO</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-[1.12]">
              Interactive Logistics{' '}
              <span className="text-petrol-400">Control Tower</span>{' '}
              &amp; Supply Chain Simulator
            </h1>

            <p className="max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Quan sát và trực tiếp điều phối trọn vẹn một lô hàng quốc tế qua các làn phòng ban — tách biệt rõ
              <strong className="text-teal-300"> Dòng hàng hóa (Physical)</strong>,
              <strong className="text-blue-300"> Dòng chứng từ (Information)</strong> và
              <strong className="text-amber-300"> Dòng tiền (Financial)</strong> — xử lý sự cố phân nhánh và luyện thi chứng chỉ quốc tế.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href="/labs/enterprise-3pl-capstone-lab" className="btn-primary px-5 py-2.5 text-sm">
                Mở 3PL Control Tower
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/labs/ocean-shipping-ops-lab"
                className="inline-flex items-center gap-2 rounded-md border border-slate-600 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <FlaskConical className="h-4 w-4 text-petrol-300" />
                Pilot Lab Ocean FCL
              </Link>
              <Link
                href="/cases/ff-blank-sailing-delay"
                className="inline-flex items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/20"
              >
                <Briefcase className="h-4 w-4" />
                Case Blank Sailing
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:text-white"
              >
                <Calculator className="h-4 w-4" />
                6 Công cụ tính
              </Link>
            </div>
          </div>

          {/* Live 3-Flow Telemetry Monitor */}
          <div className="lg:col-span-5">
            <div className="rounded-lg border border-slate-700/80 bg-[#0c1726] overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#071120] px-4 py-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-petrol-300">
                  ● LIVE SIM · LM-3PL-CAP-2606
                </span>
                <span className="font-mono text-[10px] text-slate-400">VNSGN → NLRTM</span>
              </div>
              <div className="p-4 font-mono text-[11px] space-y-2.5 tabular-nums">
                <div className="grid grid-cols-2 gap-2 text-slate-300">
                  <div className="rounded bg-[#112035] p-2">
                    <div className="text-[9px] text-slate-500 uppercase">Physical Flow</div>
                    <div className="text-teal-300 font-bold mt-0.5">1×40&apos;HC · 15,750 kg VGM</div>
                  </div>
                  <div className="rounded bg-[#112035] p-2">
                    <div className="text-[9px] text-slate-500 uppercase">Incoterms® 2020</div>
                    <div className="text-amber-300 font-bold mt-0.5">CIF Rotterdam (ICC C)</div>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-800">
                  <div className="flex items-center justify-between rounded border border-teal-800/60 bg-teal-950/40 px-2.5 py-1.5 text-teal-200">
                    <span>[PHYSICAL] Container Gate-In Cát Lái</span>
                    <span className="text-teal-400">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-blue-800/60 bg-blue-950/40 px-2.5 py-1.5 text-blue-200">
                    <span>[INFO] CI · P/L · SI · Draft B/L · EUR.1</span>
                    <span className="text-blue-400">CHECK</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-amber-800/60 bg-amber-950/40 px-2.5 py-1.5 text-amber-200">
                    <span>[FINANCE] AR $3,850 − AP $3,050</span>
                    <span className="text-amber-400">GP $800</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[10px] text-slate-400">
                  <span>8-Dept Linked Engine · React Flow Swimlanes</span>
                  <span className="text-emerald-400 font-bold">MARGIN 20.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Technical Metric Bar */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-[#dce2ea] border border-[#dce2ea] rounded-lg overflow-hidden shadow-soft dark:bg-slate-800 dark:border-slate-800">
          {[
            { label: 'Lộ trình Nghề nghiệp', value: roadmapCount, sub: '8 Cốt lõi · 11 Chuyên sâu', icon: Globe2 },
            { label: 'Khóa học 3 Kỳ', value: courseCount, sub: `${lessonCount} bài 10 phần`, icon: BookOpen },
            { label: 'Phòng Lab Swimlane', value: labCount, sub: '3 luồng tương tác', icon: FlaskConical },
            { label: 'Case Phân nhánh', value: caseCount, sub: 'Rubric đa tiêu chí', icon: Briefcase },
            { label: 'Ngân hàng Câu hỏi', value: questionCount, sub: '10 dạng song ngữ', icon: ClipboardCheck },
            { label: 'Khung Chứng chỉ', value: certCount, sub: 'FIATA · IATA · ASCM', icon: Award },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="bg-white p-3.5 dark:bg-[#0c1726]">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate pr-1">{m.label}</span>
                  <Icon className="h-3.5 w-3.5 text-petrol-600 dark:text-petrol-400 shrink-0" />
                </div>
                <div className="kpi-tabular text-2xl font-bold text-navy-900 dark:text-white mt-1">{m.value}</div>
                <div className="text-[10px] font-mono text-slate-400 mt-0.5">{m.sub}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 Career Roadmaps Showcase */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="badge bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700 mb-2">
              Level 0 → Level 6 Career Pathways
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">
              8 Lộ trình Nghề nghiệp Cốt lõi
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Từ người chưa có kiến thức nền đến nhân sự vận hành độc lập — kèm 11 lộ trình chuyên sâu mở rộng.
            </p>
          </div>
          <Link href="/roadmaps" className="btn-secondary shrink-0">
            Xem tất cả 19 lộ trình <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {coreRoadmaps.map((r) => (
            <Link
              key={r.id}
              href={`/roadmaps/${r.slug}`}
              className="card-surface p-5 hover:border-teal-500/60 hover:shadow-elevated transition group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-teal-300 dark:bg-teal-600/20">
                    {iconMap[r.icon] || <Ship className="h-5 w-5" />}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {r.estimatedWeeks} tuần · 7 chặng
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                  {r.titleVi}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {r.descriptionVi}
                </p>
              </div>
              <div className="mt-4 flex items-center text-xs font-semibold text-teal-600 dark:text-teal-400">
                Khám phá lộ trình <ArrowRight className="ml-1 h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Certifications & Disclaimer Band */}
      <section className="bg-white dark:bg-[#081529] border-y border-slate-200 dark:border-[#1e314b] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                Trung tâm Luyện thi Chứng chỉ Quốc tế
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Học &amp; thi thử theo khung tiêu chuẩn FIATA Diploma (15 modules), Higher Diploma (8 modules), IATA, ASCM &amp; ICC.
              </p>
            </div>
            <Link href="/certifications" className="btn-navy shrink-0">
              Vào Certification Center
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {certs.map((c) => (
              <Link
                key={c.id}
                href={`/certifications/${c.slug}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-teal-500 transition dark:border-[#233951] dark:bg-[#0b192e]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-teal-300">
                    {c.code}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                </div>
                <div className="text-sm font-bold text-navy-900 dark:text-white">{c.titleVi}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{c.issuer}</div>
              </Link>
            ))}
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300/70 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-900/20 dark:text-amber-200">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Thông báo minh bạch:</strong> LogiMaster là nền tảng đào tạo và luyện tập độc lập — không tự cấp văn bằng FIATA, IATA, ASCM, CILT hay ICC chính thức. Các văn bản pháp luật Việt Nam (gồm mô hình Cục Hải quan theo QĐ 382/QĐ-BTC hiệu lực 01/03/2025) đều ghi rõ ngày cập nhật và khuyến nghị tra cứu lại hiệu lực thực tế.
            </span>
          </div>
        </div>
      </section>

      {/* Featured Case Studies */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-900 dark:text-white">
              Tình huống Nghiệp vụ Thực tế (Case Studies)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Đưa ra quyết định như nhân sự thật, chấm điểm theo Rubric có trọng số và phân tích hệ quả từng lựa chọn.
            </p>
          </div>
          <Link href="/cases" className="btn-secondary">
            Xem kho Case Study <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {featuredCases.map((cs) => (
            <Link key={cs.id} href={`/cases/${cs.slug}`} className="card-surface p-5 hover:border-signal-500/60 transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">{cs.code}</span>
                  <span className="badge bg-signal-50 text-signal-700 border border-signal-200 dark:bg-signal-700/20 dark:text-signal-300 dark:border-signal-500/30">
                    {cs.level}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-navy-900 dark:text-white mb-2">{cs.titleVi}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">{cs.contextVi}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1e314b] flex items-center justify-between text-xs font-semibold text-teal-600 dark:text-teal-400">
                <span>{cs.domain}</span>
                <span>Giải quyết →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-950 text-slate-300 border-t border-navy-800 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div>
            <div className="text-base font-bold text-white mb-2">
              Logi<span className="text-teal-400">Master</span> Academy
            </div>
            <p className="text-slate-400 leading-relaxed">
              Nền tảng đào tạo, thực hành mô phỏng và đánh giá năng lực Logistics &amp; Supply Chain Management.
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white uppercase tracking-wider">Học &amp; Thực hành</div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <Link href="/roadmaps" className="hover:text-teal-300">Lộ trình Nghề nghiệp</Link>
              <Link href="/courses" className="hover:text-teal-300">Giáo trình 3 Kỳ</Link>
              <Link href="/labs" className="hover:text-teal-300">9 Phòng Lab Mô phỏng</Link>
              <Link href="/tools" className="hover:text-teal-300">6 Công cụ Tính toán</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white uppercase tracking-wider">Đánh giá &amp; Chứng chỉ</div>
            <div className="flex flex-col gap-1.5 text-slate-400">
              <Link href="/certifications" className="hover:text-teal-300">FIATA Diploma (15 Modules)</Link>
              <Link href="/certifications/fiata-higher-diploma-scm" className="hover:text-teal-300">FIATA Higher Diploma (8 Modules)</Link>
              <Link href="/exams" className="hover:text-teal-300">Trung tâm Thi thử</Link>
              <Link href="/cases" className="hover:text-teal-300">Case Study Thực tế</Link>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-white uppercase tracking-wider">Tài khoản Demo</div>
            <div className="font-mono text-[11px] space-y-1 text-slate-400">
              <div>Learner: learner@logimaster.vn / Learner@123</div>
              <div>Instructor: instructor@logimaster.vn / Instructor@123</div>
              <div>Admin: admin@logimaster.vn / Admin@123</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
