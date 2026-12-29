import { normalizeText } from './utils';

export interface LabFieldRule {
  key: string;
  labelVi: string;
  labelEn: string;
  section?: string;
  matchType: 'exact' | 'normalized' | 'numeric' | 'includes_all' | 'option';
  expected: string | number | string[];
  tolerance?: number; // For numeric fields (absolute tolerance)
  weight: number;
  hintVi: string;
  errorExplanationVi: string;
}

export interface LabFieldResult {
  key: string;
  labelVi: string;
  labelEn: string;
  section: string;
  status: 'correct' | 'error' | 'missing';
  userValue: string;
  expectedValue: string;
  earned: number;
  weight: number;
  messageVi: string;
  hintVi: string;
}

export interface LabGradeOutput {
  score: number;
  maxScore: number;
  passed: boolean;
  passThreshold: number;
  correctCount: number;
  errorCount: number;
  missingCount: number;
  fieldResults: LabFieldResult[];
  summaryVi: string;
}

export function gradeLabSubmission(
  rules: LabFieldRule[],
  submittedAnswers: Record<string, unknown>,
  passScore = 70
): LabGradeOutput {
  const totalWeight = rules.reduce((s, r) => s + r.weight, 0) || 1;
  let earnedWeight = 0;
  let correctCount = 0;
  let errorCount = 0;
  let missingCount = 0;

  const fieldResults: LabFieldResult[] = rules.map((rule) => {
    const rawUser = submittedAnswers[rule.key];
    const userStr = Array.isArray(rawUser)
      ? rawUser.join(', ')
      : rawUser === undefined || rawUser === null
        ? ''
        : String(rawUser).trim();

    const expectedDisplay = Array.isArray(rule.expected)
      ? rule.expected.join(', ')
      : String(rule.expected);

    if (!userStr) {
      missingCount++;
      return {
        key: rule.key,
        labelVi: rule.labelVi,
        labelEn: rule.labelEn,
        section: rule.section || 'General',
        status: 'missing',
        userValue: '(Trống)',
        expectedValue: expectedDisplay,
        earned: 0,
        weight: rule.weight,
        messageVi: `Chưa điền trường "${rule.labelVi}". ${rule.hintVi}`,
        hintVi: rule.hintVi,
      };
    }

    let isMatch = false;
    if (rule.matchType === 'exact') {
      isMatch = userStr === String(rule.expected).trim();
    } else if (rule.matchType === 'option') {
      isMatch = normalizeText(userStr) === normalizeText(rule.expected);
    } else if (rule.matchType === 'normalized') {
      const targetList = Array.isArray(rule.expected) ? rule.expected : [String(rule.expected)];
      const normUser = normalizeText(userStr);
      isMatch = targetList.some((t) => normalizeText(t) === normUser);
    } else if (rule.matchType === 'numeric') {
      const parsed = Number(userStr.replace(/,/g, '').replace(/\$/g, '').replace(/%/g, '').trim());
      const target = Number(rule.expected);
      const tol = rule.tolerance ?? 0.5;
      isMatch = !Number.isNaN(parsed) && Math.abs(parsed - target) <= tol;
    } else if (rule.matchType === 'includes_all') {
      const requiredTokens = Array.isArray(rule.expected) ? rule.expected : [String(rule.expected)];
      const normUser = normalizeText(userStr);
      isMatch = requiredTokens.every((tok) => normUser.includes(normalizeText(tok)));
    }

    if (isMatch) {
      correctCount++;
      earnedWeight += rule.weight;
      return {
        key: rule.key,
        labelVi: rule.labelVi,
        labelEn: rule.labelEn,
        section: rule.section || 'General',
        status: 'correct',
        userValue: userStr,
        expectedValue: expectedDisplay,
        earned: rule.weight,
        weight: rule.weight,
        messageVi: `Chính xác! Giá trị "${userStr}" khớp chuẩn nghiệp vụ.`,
        hintVi: rule.hintVi,
      };
    }

    errorCount++;
    return {
      key: rule.key,
      labelVi: rule.labelVi,
      labelEn: rule.labelEn,
      section: rule.section || 'General',
      status: 'error',
      userValue: userStr,
      expectedValue: expectedDisplay,
      earned: 0,
      weight: rule.weight,
      messageVi: `Sai lệch: Hiện tại "${userStr}" ≠ Chuẩn "${expectedDisplay}". ${rule.errorExplanationVi}`,
      hintVi: rule.hintVi,
    };
  });

  const score = Math.round((earnedWeight / totalWeight) * 100);
  const passed = score >= passScore;

  let summaryVi = '';
  if (score === 100) {
    summaryVi = `Xuất sắc! Hoàn thành chính xác ${correctCount}/${rules.length} tiêu chí nghiệp vụ (100/100 điểm).`;
  } else if (passed) {
    summaryVi = `Đạt yêu cầu! Bạn đạt ${score}/100 điểm (${correctCount} đúng, ${errorCount} sai lệch, ${missingCount} còn thiếu). Hãy xem giải thích sai lệch để đạt 100%.`;
  } else {
    summaryVi = `Chưa đạt (cần tối thiểu ${passScore}/100). Hiện đạt ${score}/100 (${correctCount} đúng, ${errorCount} sai lệch, ${missingCount} còn thiếu). Sử dụng gợi ý từng mục bên dưới để điều chỉnh.`;
  }

  return {
    score,
    maxScore: 100,
    passed,
    passThreshold: passScore,
    correctCount,
    errorCount,
    missingCount,
    fieldResults,
    summaryVi,
  };
}
