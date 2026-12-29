export interface CargoLineItem {
  id: string;
  description: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightKg: number;
  quantity: number;
}

export interface CBMResult {
  lineResults: Array<{
    id: string;
    description: string;
    unitCbm: number;
    totalCbm: number;
    totalWeightKg: number;
  }>;
  totalCbm: number;
  totalWeightKg: number;
  recommendedContainer: {
    type: "LCL" | "20'GP" | "40'GP" | "40'HC" | "Multi-Container";
    reasonVi: string;
    reasonEn: string;
  };
  stepsVi: string[];
}

export function calculateCBM(items: CargoLineItem[]): CBMResult {
  const lineResults = items.map((item) => {
    const unitCbm = (item.lengthCm * item.widthCm * item.heightCm) / 1_000_000;
    const totalCbm = unitCbm * item.quantity;
    const totalWeightKg = item.weightKg * item.quantity;
    return {
      id: item.id,
      description: item.description,
      unitCbm: Number(unitCbm.toFixed(4)),
      totalCbm: Number(totalCbm.toFixed(3)),
      totalWeightKg: Number(totalWeightKg.toFixed(2)),
    };
  });

  const totalCbm = Number(lineResults.reduce((s, r) => s + r.totalCbm, 0).toFixed(3));
  const totalWeightKg = Number(lineResults.reduce((s, r) => s + r.totalWeightKg, 0).toFixed(2));

  let recommendedContainer: CBMResult['recommendedContainer'];
  if (totalCbm < 15 && totalWeightKg < 15000) {
    recommendedContainer = {
      type: 'LCL',
      reasonVi: 'Khối lượng/thể tích nhỏ (<15 CBM), đi hàng lẻ LCL thường tiết kiệm hơn thuê nguyên container 20\'GP.',
      reasonEn: 'Small volume (<15 CBM); LCL consolidation is typically more cost-effective than a dedicated 20\'GP container.',
    };
  } else if (totalCbm <= 28 && totalWeightKg <= 21700) {
    recommendedContainer = {
      type: "20'GP",
      reasonVi: 'Phù hợp 1 container 20\'GP (thể tích sử dụng thực tế ~28–30 CBM, tải trọng hữu ích chuẩn ~21.7–28 tấn tùy hãng tàu).',
      reasonEn: 'Fits cleanly in one 20\'GP container (usable ~28–30 CBM, typical payload ~21.7–28 MT depending on carrier).',
    };
  } else if (totalCbm <= 58 && totalWeightKg <= 26500) {
    recommendedContainer = {
      type: "40'GP",
      reasonVi: 'Phù hợp 1 container 40\'GP (thể tích thực tế ~58–60 CBM, tải trọng ~26.5 tấn).',
      reasonEn: 'Fits in one 40\'GP container (usable ~58–60 CBM, payload ~26.5 MT).',
    };
  } else if (totalCbm <= 68 && totalWeightKg <= 26300) {
    recommendedContainer = {
      type: "40'HC",
      reasonVi: 'Hàng cồng kềnh thể tích lớn (58–68 CBM), nên chọn 40\'HC (High Cube) cao 2.69m lọt lòng.',
      reasonEn: 'High-volume cargo (58–68 CBM); select 40\'HC (High Cube) with 2.69m internal height.',
    };
  } else {
    recommendedContainer = {
      type: 'Multi-Container',
      reasonVi: 'Vượt dung tích/tải trọng 1 container 40\'HC; cần tách nhiều container hoặc tối ưu đóng gói.',
      reasonEn: 'Exceeds single 40\'HC capacity; split across multiple containers or optimize packaging.',
    };
  }

  return {
    lineResults,
    totalCbm,
    totalWeightKg,
    recommendedContainer,
    stepsVi: [
      'Công thức mỗi kiện: CBM = (Dài cm × Rộng cm × Cao cm) / 1,000,000 × Số kiện',
      `Tổng thể tích toàn lô: ${totalCbm.toFixed(3)} CBM`,
      `Tổng trọng lượng thực tế (Gross Weight): ${totalWeightKg.toFixed(2)} kg (${(totalWeightKg / 1000).toFixed(3)} MT)`,
      `Đề xuất phương án container: ${recommendedContainer.type}`,
    ],
  };
}

export type TransportCalcMode = 'AIR' | 'COURIER' | 'SEA_LCL' | 'ROAD';

export interface ChargeableWeightResult {
  mode: TransportCalcMode;
  totalCbm: number;
  grossWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  chargeableUnit: string;
  chargeableValue: number;
  divisorLabel: string;
  formulaVi: string;
  stepsVi: string[];
}

export function calculateChargeableWeight(
  items: CargoLineItem[],
  mode: TransportCalcMode
): ChargeableWeightResult {
  const cbmRes = calculateCBM(items);
  const totalCbm = cbmRes.totalCbm;
  const grossWeightKg = cbmRes.totalWeightKg;

  let volumetricWeightKg = 0;
  let chargeableWeightKg = 0;
  let chargeableUnit = 'kg';
  let chargeableValue = 0;
  let divisorLabel = '';
  let formulaVi = '';
  let stepsVi: string[] = [];

  if (mode === 'AIR') {
    volumetricWeightKg = Number((totalCbm * (1_000_000 / 6000)).toFixed(2));
    chargeableWeightKg = Math.max(grossWeightKg, volumetricWeightKg);
    // IATA rounding convention: round up to next 0.5 kg
    const roundedCw = Math.ceil(chargeableWeightKg * 2) / 2;
    chargeableWeightKg = roundedCw;
    chargeableUnit = 'kg (CW)';
    chargeableValue = roundedCw;
    divisorLabel = '6,000 cm³/kg (1 CBM ≈ 166.67 kg)';
    formulaVi = 'CW = max(Gross Weight kg, (L × W × H cm) / 6,000)';
    stepsVi = [
      `Gross Weight (GW) = ${grossWeightKg.toFixed(2)} kg`,
      `Volumetric Weight (VW) = ${totalCbm.toFixed(3)} CBM × 166.6667 = ${volumetricWeightKg.toFixed(2)} kg`,
      `So sánh max(GW, VW) và làm tròn lên bậc 0.5 kg chuẩn IATA ⇒ ${roundedCw.toFixed(1)} kg`,
    ];
  } else if (mode === 'COURIER') {
    volumetricWeightKg = Number((totalCbm * (1_000_000 / 5000)).toFixed(2));
    chargeableWeightKg = Math.ceil(Math.max(grossWeightKg, volumetricWeightKg) * 2) / 2;
    chargeableUnit = 'kg (CW)';
    chargeableValue = chargeableWeightKg;
    divisorLabel = '5,000 cm³/kg (1 CBM = 200 kg)';
    formulaVi = 'CW = max(Gross Weight kg, (L × W × H cm) / 5,000)';
    stepsVi = [
      `Gross Weight (GW) = ${grossWeightKg.toFixed(2)} kg`,
      `Volumetric Weight (VW) = ${totalCbm.toFixed(3)} CBM × 200 = ${volumetricWeightKg.toFixed(2)} kg`,
      `Trọng lượng tính cước (Express/Courier) = ${chargeableWeightKg.toFixed(1)} kg`,
    ];
  } else if (mode === 'ROAD') {
    volumetricWeightKg = Number((totalCbm * 333).toFixed(2));
    chargeableWeightKg = Number(Math.max(grossWeightKg, volumetricWeightKg).toFixed(2));
    chargeableUnit = 'kg (CW)';
    chargeableValue = chargeableWeightKg;
    divisorLabel = '1 CBM = 333 kg';
    formulaVi = 'CW = max(Gross Weight kg, CBM × 333)';
    stepsVi = [
      `Gross Weight (GW) = ${grossWeightKg.toFixed(2)} kg`,
      `Volumetric Weight (VW đường bộ) = ${totalCbm.toFixed(3)} × 333 = ${volumetricWeightKg.toFixed(2)} kg`,
      `Chargeable Weight = ${chargeableWeightKg.toFixed(2)} kg`,
    ];
  } else {
    // SEA_LCL (Revenue Ton W/M: 1 CBM = 1,000 kg)
    const weightTons = grossWeightKg / 1000;
    const wm = Math.max(weightTons, totalCbm);
    volumetricWeightKg = Number((totalCbm * 1000).toFixed(2));
    chargeableWeightKg = Number((wm * 1000).toFixed(2));
    chargeableUnit = 'RT / W/M';
    chargeableValue = Number(wm.toFixed(3));
    divisorLabel = '1 RT = 1 CBM hoặc 1,000 kg (W/M)';
    formulaVi = 'Revenue Ton (RT) = max(Gross Weight in MT, Total CBM)';
    stepsVi = [
      `Trọng lượng quy đổi tấn (W): ${grossWeightKg.toFixed(2)} / 1,000 = ${weightTons.toFixed(3)} MT`,
      `Thể tích hàng (M): ${totalCbm.toFixed(3)} CBM`,
      `Đơn vị tính cước LCL W/M = max(${weightTons.toFixed(3)}, ${totalCbm.toFixed(3)}) = ${wm.toFixed(3)} RT`,
    ];
  }

  return {
    mode,
    totalCbm,
    grossWeightKg,
    volumetricWeightKg,
    chargeableWeightKg,
    chargeableUnit,
    chargeableValue,
    divisorLabel,
    formulaVi,
    stepsVi,
  };
}

export interface AirRateTier {
  minKg: number;
  label: string;
  ratePerKg: number;
}

export interface AirFreightQuoteResult {
  appliedTier: string;
  billedWeightKg: number;
  appliedRatePerKg: number;
  baseFreight: number;
  surchargesTotal: number;
  totalUsd: number;
  breakpointSaved: boolean;
  comparisonNoteVi: string;
}

export const DEFAULT_AIR_RATE_TABLE: AirRateTier[] = [
  { minKg: 0, label: 'Normal (-45 kg)', ratePerKg: 5.4 },
  { minKg: 45, label: '+45 kg (Q45)', ratePerKg: 4.15 },
  { minKg: 100, label: '+100 kg (Q100)', ratePerKg: 3.45 },
  { minKg: 300, label: '+300 kg (Q300)', ratePerKg: 2.95 },
  { minKg: 500, label: '+500 kg (Q500)', ratePerKg: 2.6 },
  { minKg: 1000, label: '+1000 kg (Q1000)', ratePerKg: 2.3 },
];

export function calculateAirFreightQuote(
  chargeableWeightKg: number,
  rateTable: AirRateTier[] = DEFAULT_AIR_RATE_TABLE,
  surcharges: { minCharge?: number; fscPerKg?: number; sscPerKg?: number; awbFee?: number; thcOrigin?: number } = {}
): AirFreightQuoteResult {
  const sorted = [...rateTable].sort((a, b) => a.minKg - b.minKg);
  let activeIdx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (chargeableWeightKg >= sorted[i].minKg) activeIdx = i;
  }

  const currentTier = sorted[activeIdx];
  const currentBase = chargeableWeightKg * currentTier.ratePerKg;
  const minCharge = surcharges.minCharge ?? 85;

  let chosenBase = Math.max(minCharge, currentBase);
  let billedWeightKg = chargeableWeightKg;
  let appliedRatePerKg = currentTier.ratePerKg;
  let appliedTier = currentBase < minCharge ? 'Minimum Charge (M)' : currentTier.label;
  let breakpointSaved = false;
  let comparisonNoteVi = `Áp dụng mức ${appliedTier}: ${chargeableWeightKg.toFixed(1)} kg × $${currentTier.ratePerKg.toFixed(2)} = $${currentBase.toFixed(2)}.`;

  // IATA TACT Breakpoint Rule: check next weight break!
  const nextTier = sorted[activeIdx + 1];
  if (nextTier) {
    const nextBreakCost = nextTier.minKg * nextTier.ratePerKg;
    if (nextBreakCost < chosenBase) {
      comparisonNoteVi = `Tối ưu Breakpoint chuẩn IATA! Tính theo mức thực (${chargeableWeightKg.toFixed(1)} kg × $${currentTier.ratePerKg.toFixed(2)} = $${chosenBase.toFixed(2)}) cao hơn khai mức ${nextTier.minKg} kg (${nextTier.minKg} kg × $${nextTier.ratePerKg.toFixed(2)} = $${nextBreakCost.toFixed(2)}). Tiết kiệm $${(chosenBase - nextBreakCost).toFixed(2)}!`;
      chosenBase = nextBreakCost;
      billedWeightKg = nextTier.minKg;
      appliedRatePerKg = nextTier.ratePerKg;
      appliedTier = `${nextTier.label} (Breakpoint)`;
      breakpointSaved = true;
    } else {
      comparisonNoteVi += ` Đã đối chiếu mức kế tiếp ${nextTier.label} (${nextTier.minKg} kg × $${nextTier.ratePerKg.toFixed(2)} = $${nextBreakCost.toFixed(2)}) nhưng không rẻ hơn.`;
    }
  }

  const fsc = (surcharges.fscPerKg ?? 0.65) * chargeableWeightKg;
  const ssc = (surcharges.sscPerKg ?? 0.15) * chargeableWeightKg;
  const awbFee = surcharges.awbFee ?? 35;
  const thcOrigin = surcharges.thcOrigin ?? chargeableWeightKg * 0.12;
  const surchargesTotal = Number((fsc + ssc + awbFee + thcOrigin).toFixed(2));
  const baseFreight = Number(chosenBase.toFixed(2));

  return {
    appliedTier,
    billedWeightKg,
    appliedRatePerKg,
    baseFreight,
    surchargesTotal,
    totalUsd: Number((baseFreight + surchargesTotal).toFixed(2)),
    breakpointSaved,
    comparisonNoteVi,
  };
}

export const CONTAINER_SPECS = {
  "20'GP": { label: "20' General Purpose (Dry)", lengthCm: 589, widthCm: 235, heightCm: 239, usableCbm: 28, maxCbm: 33.2, maxPayloadKg: 28200 },
  "40'GP": { label: "40' General Purpose (Dry)", lengthCm: 1203, widthCm: 235, heightCm: 239, usableCbm: 58, maxCbm: 67.7, maxPayloadKg: 26600 },
  "40'HC": { label: "40' High Cube (Dry)", lengthCm: 1203, widthCm: 235, heightCm: 269, usableCbm: 68, maxCbm: 76.4, maxPayloadKg: 26460 },
  "40'RF": { label: "40' Reefer High Cube", lengthCm: 1158, widthCm: 229, heightCm: 254, usableCbm: 58, maxCbm: 67.3, maxPayloadKg: 27700 },
} as const;

export type ContainerTypeKey = keyof typeof CONTAINER_SPECS;

export interface ContainerLoadResult {
  containerType: ContainerTypeKey;
  maxCartonsByGeometry: number;
  maxCartonsByWeight: number;
  effectiveMaxCartons: number;
  requestedQuantity: number;
  loadedCartons: number;
  remainingCartons: number;
  volumeUtilPct: number;
  weightUtilPct: number;
  limitingFactor: 'VOLUME' | 'WEIGHT';
  fitSummaryVi: string;
}

export function calculateContainerLoading(
  cartonLengthCm: number,
  cartonWidthCm: number,
  cartonHeightCm: number,
  cartonWeightKg: number,
  requestedQuantity: number,
  containerType: ContainerTypeKey
): ContainerLoadResult {
  const spec = CONTAINER_SPECS[containerType];
  // Check two horizontal orientations (L×W and W×L)
  const orient1 =
    Math.floor(spec.lengthCm / cartonLengthCm) *
    Math.floor(spec.widthCm / cartonWidthCm) *
    Math.floor(spec.heightCm / cartonHeightCm);
  const orient2 =
    Math.floor(spec.lengthCm / cartonWidthCm) *
    Math.floor(spec.widthCm / cartonLengthCm) *
    Math.floor(spec.heightCm / cartonHeightCm);

  const maxCartonsByGeometry = Math.max(0, orient1, orient2);
  const maxCartonsByWeight = cartonWeightKg > 0 ? Math.floor(spec.maxPayloadKg / cartonWeightKg) : maxCartonsByGeometry;
  const effectiveMaxCartons = Math.min(maxCartonsByGeometry, maxCartonsByWeight);
  const limitingFactor: 'VOLUME' | 'WEIGHT' = maxCartonsByWeight < maxCartonsByGeometry ? 'WEIGHT' : 'VOLUME';

  const loadedCartons = Math.min(requestedQuantity, effectiveMaxCartons);
  const remainingCartons = Math.max(0, requestedQuantity - loadedCartons);
  const singleCbm = (cartonLengthCm * cartonWidthCm * cartonHeightCm) / 1_000_000;
  const loadedCbm = loadedCartons * singleCbm;
  const loadedWeight = loadedCartons * cartonWeightKg;

  const volumeUtilPct = Math.min(100, Number(((loadedCbm / spec.maxCbm) * 100).toFixed(1)));
  const weightUtilPct = Math.min(100, Number(((loadedWeight / spec.maxPayloadKg) * 100).toFixed(1)));

  const fitSummaryVi =
    remainingCartons === 0
      ? `Xếp đủ toàn bộ ${requestedQuantity} thùng vào 1 cont ${containerType} (${volumeUtilPct}% thể tích, ${weightUtilPct}% tải trọng).`
      : `Chỉ xếp tối đa ${loadedCartons} thùng (${limitingFactor === 'WEIGHT' ? 'giới hạn tải trọng' : 'giới hạn thể tích'}). Dư ${remainingCartons} thùng cần thêm container hoặc chuyển sang LCL/cont lớn hơn.`;

  return {
    containerType,
    maxCartonsByGeometry,
    maxCartonsByWeight,
    effectiveMaxCartons,
    requestedQuantity,
    loadedCartons,
    remainingCartons,
    volumeUtilPct,
    weightUtilPct,
    limitingFactor,
    fitSummaryVi,
  };
}

export interface LandedCostInput {
  goodsValueUsd: number;
  quantity: number;
  originInlandUsd: number;
  mainFreightUsd: number;
  insuranceRatePct: number; // e.g., 0.35% on 110% CIF
  importDutyPct: number;
  exciseTaxPct: number;
  vatPct: number;
  destinationChargesUsd: number;
}

export interface LandedCostResult {
  cfrUsd: number;
  insuranceUsd: number;
  cifUsd: number;
  importDutyUsd: number;
  exciseTaxUsd: number;
  vatUsd: number;
  totalTaxesUsd: number;
  totalLandedCostUsd: number;
  costPerUnitUsd: number;
  stepsVi: string[];
}

export function calculateLandedCost(input: LandedCostInput): LandedCostResult {
  const cfrUsd = input.goodsValueUsd + input.originInlandUsd + input.mainFreightUsd;
  const r = input.insuranceRatePct / 100;
  // Exact ICC/Marine formula: CIF = CFR / (1 - 1.1 * r)
  const cifUsd = r > 0 && 1.1 * r < 1 ? cfrUsd / (1 - 1.1 * r) : cfrUsd;
  const insuranceUsd = cifUsd - cfrUsd;

  const importDutyUsd = cifUsd * (input.importDutyPct / 100);
  const exciseTaxUsd = (cifUsd + importDutyUsd) * (input.exciseTaxPct / 100);
  const vatUsd = (cifUsd + importDutyUsd + exciseTaxUsd) * (input.vatPct / 100);
  const totalTaxesUsd = importDutyUsd + exciseTaxUsd + vatUsd;
  const totalLandedCostUsd = cifUsd + totalTaxesUsd + input.destinationChargesUsd;
  const costPerUnitUsd = input.quantity > 0 ? totalLandedCostUsd / input.quantity : totalLandedCostUsd;

  return {
    cfrUsd: Number(cfrUsd.toFixed(2)),
    insuranceUsd: Number(insuranceUsd.toFixed(2)),
    cifUsd: Number(cifUsd.toFixed(2)),
    importDutyUsd: Number(importDutyUsd.toFixed(2)),
    exciseTaxUsd: Number(exciseTaxUsd.toFixed(2)),
    vatUsd: Number(vatUsd.toFixed(2)),
    totalTaxesUsd: Number(totalTaxesUsd.toFixed(2)),
    totalLandedCostUsd: Number(totalLandedCostUsd.toFixed(2)),
    costPerUnitUsd: Number(costPerUnitUsd.toFixed(2)),
    stepsVi: [
      `CFR = Trị giá hàng ($${input.goodsValueUsd}) + Nội địa xuất ($${input.originInlandUsd}) + Cước chính ($${input.mainFreightUsd}) = $${cfrUsd.toFixed(2)}`,
      `CIF = CFR / (1 - 1.1 × ${r.toFixed(4)}) = $${cifUsd.toFixed(2)} ⇒ Phí BH (110% CIF): $${insuranceUsd.toFixed(2)}`,
      `Thuế NK (${input.importDutyPct}%) = CIF × ${input.importDutyPct}% = $${importDutyUsd.toFixed(2)}`,
      `Thuế TTĐB (${input.exciseTaxPct}%) = (CIF + Thuế NK) × ${input.exciseTaxPct}% = $${exciseTaxUsd.toFixed(2)}`,
      `Thuế GTGT (${input.vatPct}%) = (CIF + NK + TTĐB) × ${input.vatPct}% = $${vatUsd.toFixed(2)}`,
      `Tổng Landed Cost = CIF + Tổng Thuế + Phí nhập khẩu đích ($${input.destinationChargesUsd}) = $${totalLandedCostUsd.toFixed(2)} ($${costPerUnitUsd.toFixed(2)}/đơn vị)`,
    ],
  };
}

export interface SCMCalcInput {
  annualDemand: number; // D
  orderCost: number; // S
  holdingCostPerUnit: number; // H
  avgDailyDemand: number; // d
  leadTimeDays: number; // L
  demandStdDevDaily: number; // sigma_d
  zScore: number; // e.g., 1.65 for 95% service level
}

export interface SCMCalcResult {
  eoq: number;
  ordersPerYear: number;
  cycleDays: number;
  annualOrderingCost: number;
  annualHoldingCost: number;
  totalEoqCost: number;
  safetyStock: number;
  reorderPoint: number;
  stepsVi: string[];
}

export function calculateSCMFormulas(input: SCMCalcInput): SCMCalcResult {
  const safeH = Math.max(0.01, input.holdingCostPerUnit);
  const eoq = Math.round(Math.sqrt((2 * Math.max(0, input.annualDemand) * Math.max(0, input.orderCost)) / safeH));
  const ordersPerYear = eoq > 0 ? Number((input.annualDemand / eoq).toFixed(2)) : 0;
  const cycleDays = ordersPerYear > 0 ? Math.round(365 / ordersPerYear) : 0;
  const annualOrderingCost = Number((ordersPerYear * input.orderCost).toFixed(2));
  const annualHoldingCost = Number(((eoq / 2) * safeH).toFixed(2));
  const totalEoqCost = Number((annualOrderingCost + annualHoldingCost).toFixed(2));

  const safetyStock = Math.ceil(input.zScore * input.demandStdDevDaily * Math.sqrt(Math.max(0, input.leadTimeDays)));
  const reorderPoint = Math.ceil(input.avgDailyDemand * input.leadTimeDays + safetyStock);

  return {
    eoq,
    ordersPerYear,
    cycleDays,
    annualOrderingCost,
    annualHoldingCost,
    totalEoqCost,
    safetyStock,
    reorderPoint,
    stepsVi: [
      `EOQ = √[(2 × D × S) / H] = √[(2 × ${input.annualDemand} × ${input.orderCost}) / ${safeH}] ≈ ${eoq} đơn vị/lần đặt`,
      `Số lần đặt hàng/năm = D / EOQ = ${ordersPerYear} lần (chu kỳ ~${cycleDays} ngày)`,
      `Safety Stock (SS) = Z × σ_d × √L = ${input.zScore} × ${input.demandStdDevDaily} × √${input.leadTimeDays} ≈ ${safetyStock} đơn vị`,
      `Reorder Point (ROP) = (d × L) + SS = (${input.avgDailyDemand} × ${input.leadTimeDays}) + ${safetyStock} = ${reorderPoint} đơn vị`,
    ],
  };
}
