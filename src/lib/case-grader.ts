import { normalizeText } from './utils';

export interface CaseRubricWeight {
  criterionKey: string;
  labelVi: string;
  labelEn: string;
  weightPct: number;
  descriptionVi: string;
}

export interface CaseDecisionOption {
  id: string;
  labelVi: string;
  consequenceVi: string;
  score: number; // 0-100
  isOptimal: boolean;
  criteriaImpacts: Record<string, number>; // criterionKey -> score 0..100
}

export interface CaseDecisionNode {
  id: string;
  questionVi: string;
  options: CaseDecisionOption[];
}

export interface CaseRubricKeyword {
  criterionKey: string;
  keywords: string[];
  labelVi: string;
}

export interface CaseGradeResult {
  autoScore: number;
  criteriaBreakdown: Array<{
    criterionKey: string;
    labelVi: string;
    weightPct: number;
    score: number;
    weightedContribution: number;
    feedbackVi: string;
  }>;
  nodeReviews: Array<{
    nodeId: string;
    questionVi: string;
    chosenOptionId: string;
    chosenLabelVi: string;
    chosenConsequenceVi: string;
    chosenScore: number;
    optimalOptionLabelVi: string;
    optimalConsequenceVi: string;
    isOptimal: boolean;
  }>;
  matchedKeywords: string[];
  missedKeywords: string[];
  summaryVi: string;
}

export function gradeCaseAttempt(
  nodes: CaseDecisionNode[],
  weights: CaseRubricWeight[],
  keywords: CaseRubricKeyword[],
  selectedChoices: Record<string, string>,
  writtenAnalysis: string
): CaseGradeResult {
  const normWritten = normalizeText(writtenAnalysis);

  const nodeReviews = nodes.map((node) => {
    const chosenId = selectedChoices[node.id] || '';
    const chosen = node.options.find((o) => o.id === chosenId) || node.options[0];
    const optimal = node.options.find((o) => o.isOptimal) || node.options[0];
    const actuallyChosen = node.options.find((o) => o.id === chosenId);

    return {
      nodeId: node.id,
      questionVi: node.questionVi,
      chosenOptionId: chosenId,
      chosenLabelVi: actuallyChosen ? actuallyChosen.labelVi : '(Chưa lựa chọn)',
      chosenConsequenceVi: actuallyChosen
        ? actuallyChosen.consequenceVi
        : 'Bạn chưa chọn phương án xử lý cho điểm quyết định này.',
      chosenScore: actuallyChosen ? actuallyChosen.score : 0,
      optimalOptionLabelVi: optimal.labelVi,
      optimalConsequenceVi: optimal.consequenceVi,
      isOptimal: actuallyChosen ? actuallyChosen.isOptimal : false,
    };
  });

  const matchedKeywords: string[] = [];
  const missedKeywords: string[] = [];

  for (const kw of keywords) {
    const hit = kw.keywords.some((k) => normWritten.includes(normalizeText(k)));
    if (hit) matchedKeywords.push(kw.labelVi);
    else missedKeywords.push(kw.labelVi);
  }

  const totalWeight = weights.reduce((s, w) => s + w.weightPct, 0) || 100;

  const criteriaBreakdown = weights.map((w) => {
    // Average across decision nodes that declare impact on this criterion
    const impactScores: number[] = [];
    for (const node of nodes) {
      const opt = node.options.find((o) => o.id === selectedChoices[node.id]);
      if (opt) {
        if (typeof opt.criteriaImpacts?.[w.criterionKey] === 'number') {
          impactScores.push(opt.criteriaImpacts[w.criterionKey]);
        } else {
          impactScores.push(opt.score);
        }
      } else {
        impactScores.push(0);
      }
    }

    const decisionAvg = impactScores.length > 0 ? impactScores.reduce((a, b) => a + b, 0) / impactScores.length : 0;

    // Incorporate written analysis keyword coverage if this criterion has rubric keywords
    const relevantKws = keywords.filter((k) => k.criterionKey === w.criterionKey);
    let score = decisionAvg;
    let feedbackVi = '';

    if (relevantKws.length > 0) {
      const hitCount = relevantKws.filter((rk) =>
        rk.keywords.some((k) => normWritten.includes(normalizeText(k)))
      ).length;
      const kwScore = (hitCount / relevantKws.length) * 100;
      const lengthBonus = writtenAnalysis.trim().length >= 80 ? 15 : writtenAnalysis.trim().length >= 30 ? 8 : 0;
      const writtenScore = Math.min(100, kwScore * 0.85 + lengthBonus);
      score = Math.round(decisionAvg * 0.65 + writtenScore * 0.35);
      feedbackVi = `Quyết định tình huống: ${Math.round(decisionAvg)}đ · Phân tích tự luận bao phủ ${hitCount}/${relevantKws.length} ý trọng tâm (${Math.round(writtenScore)}đ).`;
    } else {
      score = Math.round(decisionAvg);
      feedbackVi = `Dựa trên tác động nghiệp vụ của các phương án quyết định đã chọn (${score}/100đ).`;
    }

    const weightedContribution = Number(((score * w.weightPct) / totalWeight).toFixed(1));
    return {
      criterionKey: w.criterionKey,
      labelVi: w.labelVi,
      weightPct: w.weightPct,
      score,
      weightedContribution,
      feedbackVi,
    };
  });

  const autoScore = Math.min(
    100,
    Math.round(criteriaBreakdown.reduce((s, c) => s + c.weightedContribution, 0))
  );

  const optimalCount = nodeReviews.filter((n) => n.isOptimal).length;
  const summaryVi =
    autoScore >= 85
      ? `Phân tích xuất sắc (${autoScore}/100đ)! Bạn chọn tối ưu ${optimalCount}/${nodes.length} quyết định và trình bày lập luận sát thực tế.`
      : autoScore >= 65
        ? `Đạt mức khá (${autoScore}/100đ). Chọn tối ưu ${optimalCount}/${nodes.length} quyết định. Hãy rà soát hậu quả các phương án chưa tối ưu bên dưới.`
        : `Cần củng cố thêm (${autoScore}/100đ). Chọn tối ưu ${optimalCount}/${nodes.length} quyết định. Đọc kỹ phương án chuẩn và bài học kinh nghiệm.`;

  return {
    autoScore,
    criteriaBreakdown,
    nodeReviews,
    matchedKeywords,
    missedKeywords,
    summaryVi,
  };
}
