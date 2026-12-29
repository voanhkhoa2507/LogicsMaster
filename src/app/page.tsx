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
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { PublicNavbar } from '@/components/layout/PublicNavbar';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [user, roadmapCount, courseCount, lessonCount, labCount, caseCount, questionCount, certCount] =
    await Promise.all([
      getCurrentUser(),
      prisma.roadmap.count(),
      prisma.course.count(),
      prisma.lesson.count(),
      prisma.lab.count(),
      prisma.caseStudy.count(),
      prisma.question.count(),
      prisma.certification.count(),
    ]);

  const coreRoadmaps = await prisma.roadmap.findMany({
    where: { category: 'CORE' },
    orderBy: { orderIndex: 'asc' },
    take: 8,
  });

  const featuredCases = await prisma.caseStudy.findMany({
    take: 3,
    orderBy: { createdAt: 'asc' },
  });

  const certs = await prisma.certification.findMany({
    orderBy: { orderIndex: 'asc' },
    take: 6,
  });

  const iconMap: Record<string, React.ReactNode> = {
    Ship: <Ship className="h-5 w-5" />,
    Anchor: <Anchor className="h-5 w-5" />,
    Plane: <Plane className="h-5 w-5" />,
    Warehouse: <Warehouse className="h-5 w-5" />,
    Truck: <Truck className="h-5 w-5" />,
  };

  return (
    <div className="min-h-screen bg-[#f5f7fc] dark:bg-[#040d1c] text-navy-900 dark:text-slate-100">
      <PublicNavbar loggedIn={Boolean(user)} />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#0c2d48] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.22),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Chuẩn FIATA · IATA · ASCM · ICC Incoterms® 2020 · WCO</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[54px] leading-[1.12]">
              Hệ sinh thái đào tạo &amp; mô phỏng{' '}
              <span className="bg-gradient-to-r from-teal-300 to-sky-300 bg-clip-text text-transparent">
                Logistics &amp; Supply Chain
              </span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Không chỉ đọc lý thuyết. Trực tiếp lập bộ chứng từ xuất khẩu, tính cước biển/hàng không,
              vận hành kho WMS, thông quan mô phỏng và luyện thi chứng chỉ quốc tế ngay trên trình duyệt.
            </p>

            <p className="font-mono text-xs uppercase tracking-widest text-teal-300/90">
              “Learn the Knowledge – Practice the Skills – Simulate the Business – Prove Your Competency.”
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={user ? '/dashboard' : '/register'} className="btn-primary px-6 py-3 text-sm shadow-glow">
                {user ? 'Vào Dashboard học tập' : 'Bắt đầu học miễn phí'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/labs"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-500/50 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                <FlaskConical className="h-4 w-4 text-teal-300" />
                Mở Phòng Lab thực hành
              </Link>
              <Link
                href="/tools"
                className="inline-flex items-center gap-2 rounded-lg border border-teal-400/30 px-4 py-3 text-sm font-medium text-teal-200 transition hover:bg-teal-500/10"
              >
                <Calculator className="h-4 w-4" />
                6 Công cụ tính cước
              </Link>
            </div>
          </div>

          {/* Live Simulation Console Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-700/80 bg-[#081529] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-700/70 bg-navy-950 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[11px] text-teal-300">
                  LOGIMASTER SIM · SHIPMENT #VN-DE-01
                </span>
              </div>
              <div className="p-5 font-mono text-xs space-y-3">
                <div className="flex justify-between text-slate-300">
                  <span>ROUTE</span>
                  <span className="text-white font-semibold">VNSGN (Cat Lai) → DEHAM (Hamburg)</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>INCOTERMS</span>
                  <span className="text-amber-300 font-semibold">CIF Hamburg · ICC Pub. 723E</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>CARGO</span>
                  <span className="text-sky-300">300 Jute Bags · GW 18,300 kg</span>
                </div>
                <div className="border-t border-slate-700/70 pt-3 space-y-2">
                  <div className="flex items-center justify-between rounded-md bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-emerald-300">
                    <span>✓ SOLAS VGM Verified</span>
                    <span>20,500 kg</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 text-emerald-300">
                    <span>✓ Freight Term (CIF)</span>
                    <span>PREPAID</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-teal-500/10 border border-teal-500/30 px-3 py-1.5 text-teal-300">
                    <span>✓ Preferential C/O (EVFTA)</span>
                    <span>FORM EUR.1</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400">
                  <span>Auto-Grader Score:</span>
                  <span className="text-emerald-400 font-bold text-sm">100 / 100 PASS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live DB Metric Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 -mt-7 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Lộ trình Nghề nghiệp', value: roadmapCount, sub: '8 Cốt lõi · 11 Chuyên sâu', icon: Globe2 },
            { label: 'Khóa học 3 Kỳ', value: courseCount, sub: `${lessonCount} bài 10 phần`, icon: BookOpen },
            { label: 'Phòng Lab Mô phỏng', value: labCount, sub: 'Chấm điểm tự động', icon: FlaskConical },
            { label: 'Case Study Thực tế', value: caseCount, sub: 'Rubric có trọng số', icon: Briefcase },
            { label: 'Ngân hàng Câu hỏi', value: questionCount, sub: '10 dạng câu hỏi song ngữ', icon: ClipboardCheck },
            { label: 'Khung Chứng chỉ', value: certCount, sub: 'FIATA · IATA · ASCM · ICC', icon: Award },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.label} className="card-surface p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-teal-600 dark:text-teal-400 mb-2">
                  <Icon className="h-4 w-4" />
                  <span className="font-mono text-2xl font-extrabold text-navy-900 dark:text-white">{m.value}</span>
                </div>
                <div className="text-xs font-bold text-navy-800 dark:text-slate-100">{m.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.sub}</div>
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
