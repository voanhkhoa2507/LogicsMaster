import { prisma } from './db';
import { normalizeText, safeJsonParse } from './utils';

export type AIPersona = 'TUTOR' | 'SHIPPER' | 'CARRIER' | 'SUPPLIER' | 'CUSTOMS';

export interface AIChatResponse {
  reply: string;
  locked: boolean;
  provider: 'LOCKED' | 'GEMINI_API' | 'OPENAI_API' | 'VERIFIED_RAG';
  citations: Array<{ title: string; source: string; url?: string; lessonSlug?: string }>;
  suggestedActions: Array<{ label: string; href: string }>;
  coachingNote?: string;
}

const PERSONA_SCENARIOS: Record<
  Exclude<AIPersona, 'TUTOR'>,
  { roleTitle: string; opener: string; cues: Array<{ match: string[]; reply: string; coach: string }> }
> = {
  SHIPPER: {
    roleTitle: 'Khách hàng Xuất khẩu (Shipper – Công ty Nông sản Cửu Long)',
    opener:
      'Chào bạn bên forwarder! Tôi cần xuất 18 tấn cà phê nhân sống đóng bao từ Cát Lái sang cảng Hamburg (Đức). Tôi chưa rõ nên đi FOB hay CIF và cần giá gấp trong sáng nay. Bạn tư vấn giúp tôi nhé?',
    cues: [
      {
        match: ['fob', 'cif', 'incoterm', 'bao hiem', 'insurance'],
        reply:
          'Rất rõ ràng! Nếu chọn CIF Hamburg theo Incoterms® 2020 thì bên bạn sẽ đặt booking, trả cước biển và mua bảo hiểm tối thiểu ICC (C), nhưng rủi ro vẫn chuyển sang người mua khi hàng xếp lên tàu tại Cát Lái đúng không? Cho tôi hỏi thêm bạn cần những thông tin gì để báo giá chính xác?',
        coach: 'Điểm cộng: Bạn đã phân biệt đúng điểm chuyển rủi ro & chi phí giữa FOB và CIF. Bước tiếp theo: hỏi Cargo Ready Date, loại container (20\'GP hay 40\'GP), số bao/quy cách, HS Code & phụ phí DEM/DET.',
      },
      {
        match: ['cbm', 'container', '20', '40', 'ready', 'hs', 'kich thuoc', 'dong goi'],
        reply:
          'Cảm ơn bạn hỏi kỹ! Hàng đóng 300 bao × 60 kg = 18 MT, thể tích khoảng 25.5 CBM, HS Code 0901.11.90, Cargo Ready Date là 15 ngày tới. Với hàng này tôi nên đi 1 cont 20\'GP thường hay cần lót giấy Kraft hút ẩm? Gửi tôi cấu trúc báo giá gồm Ocean Freight và Local Charges nhé.',
        coach: 'Tốt! Với 18 MT / 25.5 CBM, 1×20\'GP kèm gói hút ẩm / giấy Kraft (ngừa đổ mồ hôi container) là lựa chọn tối ưu. Đừng quên nêu rõ hiệu lực báo giá (Validity) và số ngày Free DEM/DET.',
      },
    ],
  },
  CARRIER: {
    roleTitle: 'Bộ phận Booking & Hãng tàu (Carrier Customer Service)',
    opener:
      'Xin chào Forwarder, đây là bàn Booking Desk. Chuyến tàu MV PACIFIC STAR ETD 20/05 đang rất đầy chỗ và hãng có thông báo khả năng Blank Sailing sang tuần sau. Lô hàng của bạn gặp tình huống gì cần hỗ trợ?',
    cues: [
      {
        match: ['blank', 'delay', 'schedule', 'doi tau', 'vessel', 'space', 'booking'],
        reply:
          'Xác nhận hiện tàu gốc đã bị cut-run (Blank Sailing). Chúng tôi có 2 phương án thay thế: (A) Feeder sớm qua Singapore kết nối tàu mẹ (ETD +3 ngày, phụ thu $150/cont) hoặc (B) Chờ chuyến trực tiếp tuần kế tiếp (ETD +7 ngày, giữ nguyên cước). Bạn ưu tiên phương án nào và xác nhận lại Closing Time/VGM nhé?',
        coach: 'Khi xử lý Blank Sailing: luôn đối chiếu Closing Time, Cut-off VGM/SI, hạn L/C (Latest Shipment Date) và xin phê duyệt chi phí phát sinh từ khách hàng bằng văn bản trước khi confirm.',
      },
      {
        match: ['dem', 'det', 'free time', 'storage', 'luu bai', 'luu cont'],
        reply:
          'Hiện Free Time tiêu chuẩn tại cảng đích là 7 ngày DEM và 7 ngày DET combined. Nếu khách cần xin 14 ngày combined để kịp thủ tục nhập khẩu, bạn gửi lý do + volume cam kết để chúng tôi trình Pricing xin duyệt.',
        coach: 'Nắm vững khái niệm DEM (tại bãi cảng) vs DET (ngoài cảng) vs Storage (lưu bãi cảng) giúp bạn tránh khiếu nại phụ phí cho khách hàng.',
      },
    ],
  },
  SUPPLIER: {
    roleTitle: 'Nhà cung cấp Quốc tế (Overseas Supplier – Thâm Quyến)',
    opener:
      'Hi Logistics/Procurement team! Regarding your PO for 2,000 electronic control boards: raw chip lead time has jumped from 14 days to 28 days, and freight cost spiked 18%. How would you like to proceed?',
    cues: [
      {
        match: ['split', 'tach lo', 'air', 'sea', 'lead time', 'partial', 'giao mot phan'],
        reply:
          'Split shipment works for us! We can air-freight 400 urgent units in 5 days to protect your production line, and ship the remaining 1,600 units by sea LCL/FCL. Please confirm if you accept the revised unit price or want to discuss Incoterms (FCA vs EXW).',
        coach: 'Chiến lược tối ưu chuỗi cung ứng: Split Shipment (kết hợp Air cho phần khẩn cấp + Sea cho phần còn lại) giúp cân bằng chi phí Total Landed Cost và tránh dừng dây chuyền (Line-down).',
      },
    ],
  },
  CUSTOMS: {
    roleTitle: 'Huấn luyện viên Tuân thủ Hải quan (Chế độ đào tạo mô phỏng)',
    opener:
      'Chào bạn! Tôi đóng vai chuyên viên hướng dẫn tuân thủ Hải quan theo khung Thông tư 38/2015/TT-BTC (sửa đổi bởi Thông tư 39/2018/TT-BTC) và mô hình Cục Hải quan từ 01/03/2025 (QĐ 382/QĐ-BTC). Hồ sơ giả lập của bạn đang gặp vướng mắc gì về mã HS, trị giá hay phân luồng?',
    cues: [
      {
        match: ['luong do', 'luong vang', 'hs', 'c/o', 'phan luong', 'co'],
        reply:
          'Lưu ý nguyên tắc: Với tờ khai phân luồng Vàng, bạn kiểm tra tính đồng nhất giữa Invoice, Packing List, B/L và C/O (đặc biệt tiêu chí xuất xứ & mã HS 6 số đầu). Nếu luồng Đỏ, doanh nghiệp cần phối hợp xuất trình hàng hóa kiểm tra thực tế và giải trình chênh lệch (nếu có). Lưu ý luôn kiểm tra văn bản sửa đổi mới nhất từ Cục Hải quan trước khi khai thực tế!',
        coach: 'Mọi tình huống hải quan trên LogiMaster đều mang tính đào tạo mô phỏng — không kết nối VNACCS/VCIS thật.',
      },
    ],
  },
};

export async function generateAIChatResponse(params: {
  userId: string;
  message: string;
  persona: AIPersona;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<AIChatResponse> {
  const { userId, message, persona } = params;

  // 1. STRICT EXAM INTEGRITY LOCKDOWN (Never reveal answers during active simulation exam!)
  const activeSimExam = await prisma.examAttempt.findFirst({
    where: {
      userId,
      mode: 'SIMULATION',
      status: 'IN_PROGRESS',
      expiresAt: { gt: new Date() },
    },
    include: { exam: true },
  });

  if (activeSimExam) {
    return {
      locked: true,
      provider: 'LOCKED',
      reply: `🔒 **Chế độ Thi Thật đang hoạt động!**\n\nBạn đang làm bài thi mô phỏng **"${activeSimExam.exam?.titleVi || activeSimExam.customTitle || 'Exam Simulation'}"** (hết hạn lúc ${activeSimExam.expiresAt.toLocaleTimeString('vi-VN')}). Theo quy chế trung thực khảo thí của LogiMaster, trợ lý LogiAI tạm khóa mọi hỗ trợ kiến thức và gợi ý đáp án cho đến khi bạn nộp bài thi.`,
      citations: [],
      suggestedActions: [
        { label: 'Quay lại phòng thi', href: `/exams/attempts/${activeSimExam.id}/take` },
      ],
    };
  }

  // 2. Roleplay Mentor Mode
  if (persona !== 'TUTOR') {
    const scenario = PERSONA_SCENARIOS[persona];
    const norm = normalizeText(message);
    const matchedCue = scenario.cues.find((c) => c.match.some((kw) => norm.includes(normalizeText(kw))));

    return {
      locked: false,
      provider: 'VERIFIED_RAG',
      reply: matchedCue
        ? `**[${scenario.roleTitle}]**\n\n${matchedCue.reply}`
        : `**[${scenario.roleTitle}]**\n\nTôi đã nhận được phản hồi của bạn: *"${message.slice(0, 140)}"*. Để tôi xử lý đúng quy trình, bạn hãy bổ sung rõ hơn các thông tin nghiệp vụ cốt lõi: điều kiện Incoterms® 2020, quy cách hàng/CBM/tải trọng, mốc thời gian (ETD/Cut-off/Lead time), hoặc đề xuất chi phí & phương án dự phòng nhé!`,
      coachingNote:
        matchedCue?.coach ||
        'Gợi ý giao tiếp chuyên nghiệp: Luôn xác nhận lại 5W1H (Hàng gì, số lượng/CBM, tuyến đi, Incoterms, thời hạn) và tóm tắt bằng văn bản để hạn chế rủi ro tranh chấp.',
      citations: [
        { title: 'Khung Thực hành Giao nhận & Đàm phán FIATA FDFF', source: 'FIATA Minimum Standards', url: 'https://fiata.org' },
      ],
      suggestedActions: [
        { label: 'Thực hành Lab Báo giá', href: '/labs/freight-quotation-lab' },
        { label: 'Kho Case Study', href: '/cases' },
      ],
    };
  }

  // 3. Verified Curriculum RAG Lookup
  const normQuery = normalizeText(message);
  const tokens = normQuery
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !['la', 'gi', 'nhu', 'the', 'nao', 'cho', 'toi', 'va', 'cua', 'mot', 'cac'].includes(t));

  const lessons = await prisma.lesson.findMany({
    take: 40,
    include: { chapter: { include: { course: true } } },
  });

  const scoredLessons = lessons
    .map((l) => {
      const hay = normalizeText(
        `${l.titleVi} ${l.titleEn} ${l.foundationVi} ${l.internationalStdVi} ${l.vietnamPracticeVi} ${l.terminologyJson} ${l.chapter.course.domain}`
      );
      let hits = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) hits++;
      }
      if (normQuery.includes('incoterm') && hay.includes('incoterm')) hits += 4;
      if (normQuery.includes('cbm') && hay.includes('cbm')) hits += 4;
      if (normQuery.includes('fiata') && hay.includes('fiata')) hits += 4;
      if ((normQuery.includes('hai quan') || normQuery.includes('customs') || normQuery.includes('hs')) && hay.includes('hai quan')) hits += 4;
      if ((normQuery.includes('eoq') || normQuery.includes('rop') || normQuery.includes('ton kho')) && hay.includes('eoq')) hits += 4;
      if ((normQuery.includes('b/l') || normQuery.includes('van don') || normQuery.includes('bill')) && hay.includes('bill of lading')) hits += 4;
      if ((normQuery.includes('awb') || normQuery.includes('hang khong') || normQuery.includes('air')) && hay.includes('air')) hits += 3;
      if ((normQuery.includes('dem') || normQuery.includes('det')) && hay.includes('demurrage')) hits += 4;
      return { lesson: l, hits };
    })
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3);

  const citations: AIChatResponse['citations'] = [];
  const suggestedActions: AIChatResponse['suggestedActions'] = [];
  const contextSnippets: string[] = [];

  for (const { lesson } of scoredLessons) {
    const refs = safeJsonParse<Array<{ title: string; org: string; url?: string }>>(lesson.referencesJson, []);
    citations.push({
      title: `${lesson.titleVi} (${lesson.blueprintCode || lesson.chapter.course.domain})`,
      source: refs[0]?.org || 'Giáo trình LogiMaster đã xác minh',
      url: refs[0]?.url,
      lessonSlug: lesson.slug,
    });
    suggestedActions.push({ label: `Học: ${lesson.titleVi}`, href: `/lessons/${lesson.slug}` });
    if (lesson.relatedLabSlug) {
      suggestedActions.push({ label: 'Mở Lab thực hành liên quan', href: `/labs/${lesson.relatedLabSlug}` });
    }
    contextSnippets.push(
      `[Bài: ${lesson.titleVi}] Nền tảng: ${lesson.foundationVi.slice(0, 320)} | Chuẩn QT: ${lesson.internationalStdVi.slice(0, 260)} | VN (cập nhật ${lesson.vietnamUpdatedDate}): ${lesson.vietnamPracticeVi.slice(0, 260)}`
    );
  }

  // Optional live LLM call if API key configured
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Bạn là LogiAI – trợ lý học tập Logistics & Supply Chain chuyên nghiệp (chuẩn FIATA, ICC Incoterms 2020, ASCM, WCO). Quy tắc bắt buộc: ưu tiên kiến thức trích từ giáo trình bên dưới, ghi rõ nguồn đã xác minh vs nội dung cần kiểm tra hiệu lực, KHÔNG bịa quy định pháp luật hải quan.\n\nNGUỒN GIÁO TRÌNH:\n${contextSnippets.join('\n\n')}\n\nCÂU HỎI HỌC VIÊN: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (apiRes.ok) {
        const data = await apiRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            locked: false,
            provider: 'GEMINI_API',
            reply: text,
            citations,
            suggestedActions: suggestedActions.slice(0, 3),
          };
        }
      }
    } catch {
      // Gracefully fall through to grounded RAG synthesis
    }
  }

  // Deterministic grounded RAG synthesizer (works 100% offline/without API key)
  if (scoredLessons.length > 0) {
    const top = scoredLessons[0].lesson;
    const terms = safeJsonParse<Array<{ en: string; vi: string; desc: string }>>(top.terminologyJson, []).slice(0, 3);
    const workflow = safeJsonParse<Array<{ step: number; title: string; detail: string }>>(top.workflowStepsJson, []).slice(0, 4);

    let reply = `### Giải đáp từ Giáo trình LogiMaster: **${top.titleVi}**\n\n`;
    reply += `**1. Kiến thức cốt lõi (Đã xác minh trong hệ thống):**\n${top.foundationVi.slice(0, 420)}${top.foundationVi.length > 420 ? '...' : ''}\n\n`;
    reply += `**2. Chuẩn Quốc tế:**\n${top.internationalStdVi.slice(0, 340)}${top.internationalStdVi.length > 340 ? '...' : ''}\n\n`;
    reply += `**3. Thực tiễn & Pháp lý tại Việt Nam** *(ghi nhận cập nhật: ${top.vietnamUpdatedDate} — vui lòng kiểm tra văn bản sửa đổi mới nhất trước khi áp dụng thực tế)*:\n${top.vietnamPracticeVi.slice(0, 340)}${top.vietnamPracticeVi.length > 340 ? '...' : ''}\n\n`;

    if (workflow.length > 0) {
      reply += `**4. Quy trình tóm tắt:**\n${workflow.map((w) => `- **Bước ${w.step}: ${w.title}** — ${w.detail}`).join('\n')}\n\n`;
    }
    if (terms.length > 0) {
      reply += `**5. Thuật ngữ EN–VI liên quan:**\n${terms.map((t) => `- \`${t.en}\` (**${t.vi}**): ${t.desc}`).join('\n')}`;
    }

    return {
      locked: false,
      provider: 'VERIFIED_RAG',
      reply,
      citations,
      suggestedActions: suggestedActions.slice(0, 3),
    };
  }

  return {
    locked: false,
    provider: 'VERIFIED_RAG',
    reply: `Tôi chưa tìm thấy bài học khớp trực tiếp với từ khóa *"${message}"* trong thư viện đã xác minh. Để không tự suy diễn thông tin nghiệp vụ hoặc pháp lý chưa được kiểm chứng, bạn hãy thử hỏi rõ hơn về các chủ đề cốt lõi:\n\n- **Incoterms® 2020** (ví dụ: *Khác biệt giữa FOB và FCA khi đóng container?*)\n- **Cước & Công thức** (ví dụ: *Cách tính CBM, Chargeable Weight hàng Air chia 6000, EOQ & Reorder Point*)\n- **Chứng từ & Vận tải biển** (ví dụ: *Bill of Lading, L/C, DEM/DET, VGM*)\n- **Hải quan Việt Nam** (ví dụ: *Cục Hải quan QĐ 382/QĐ-BTC, Thông tư 39/2018/TT-BTC, C/O Nghị định 31/2018*)\n- **Chứng chỉ FIATA / ASCM / IATA**`,
    citations: [],
    suggestedActions: [
      { label: 'Khám phá Thư viện Giáo trình', href: '/courses' },
      { label: 'Mở Bộ Công cụ Tính toán', href: '/tools' },
    ],
  };
}
