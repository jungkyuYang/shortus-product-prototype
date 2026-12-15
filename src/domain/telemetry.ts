export type Mode = "before" | "after";

export interface TelemetryEvent {
  id: string;
  ts: string;
  mode: Mode;
  event: string;
  detail: string;
}

export interface ExperimentSpec {
  assignmentUnit: "account";
  orthogonalityRule: string;
  primaryMetric: string;
  leadingProxyMetric: string;
  // Illustrative only. The denominator is respondents for the survey, accounts for paid conversion.
  baselineAssumption: number;
  relativeMde: number;
  requiredSamplePerArm: number;
  guardrailMetrics: string[];
  rollbackCondition: string;
}

/**
 * Two-proportion z-test sample size per arm (two-sided alpha=0.05, power=80%).
 * Prevents underpowered "7-day / 14-day" guesswork.
 */
export function estimateSampleSizePerArm(
  baselineRate: number,
  relativeMde: number,
): number {
  if (
    !Number.isFinite(baselineRate) ||
    !Number.isFinite(relativeMde) ||
    baselineRate <= 0 ||
    baselineRate >= 1 ||
    relativeMde <= 0
  ) {
    return Infinity;
  }
  const zAlpha = 1.96;
  const zBeta = 0.8416;
  const p1 = baselineRate;
  const p2 = Math.min(0.99, baselineRate * (1 + relativeMde));
  const pBar = (p1 + p2) / 2;
  const diff = Math.abs(p2 - p1);
  if (diff === 0) return Infinity;
  const numerator = Math.pow(
    zAlpha * Math.sqrt(2 * pBar * (1 - pBar)) +
      zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)),
    2,
  );
  return Math.ceil(numerator / (diff * diff));
}

export const EXPERIMENT_SPECS: Record<
  "satisfaction" | "monetization",
  ExperimentSpec
> = {
  satisfaction: {
    assignmentUnit: "account",
    orthogonalityRule:
      "첫 생성 시 별도 계정 배정. 스위치 위치·기한·비용은 동일하게 두고 미리보기 진입과 장면별 자막 편집 직행을 비교",
    primaryMetric:
      "배정 24시간 뒤 완료·중단 모두에게 제작 과정 만족도를 질문. 응답자 중 4~5점 비율",
    leadingProxyMetric:
      "배정 계정 중 자막 적용률과 24시간 내 첫 완료 화면 도달률 (ITT)",
    baselineAssumption: 0.55,
    relativeMde: 0.1,
    requiredSamplePerArm: estimateSampleSizePerArm(0.55, 0.1),
    guardrailMetrics: [
      "동일 job_id 크레딧 중복 차감 0건",
      "응답률과 1~5점 분포, 완료·중단별 응답 편향",
      "생성·편집 오류율과 7일 내 두 번째 제작률",
    ],
    rollbackCondition:
      "중복 차감·핵심 조작 가림 시 즉시 중단. 응답 편향이 크거나 표본이 부족하면 판단 보류",
  },
  monetization: {
    assignmentUnit: "account",
    orthogonalityRule:
      "첫 완성 화면에 온 결제 이력 없는 무료 계정에 배정. 가림 해소 후 워터마크 비교·재제작 안내·혜택은 동일하게 두고 최소 요금 표시만 비교(B→C)",
    primaryMetric: "배정 14일 내 서버 확인 첫 구독자 / assigned_user (ITT)",
    leadingProxyMetric:
      "결제 CTA 클릭률 (billing_cta_click / assigned_user · 병목 진단 전용)",
    baselineAssumption: 0.03,
    relativeMde: 0.2,
    requiredSamplePerArm: estimateSampleSizePerArm(0.03, 0.2),
    guardrailMetrics: [
      "요금제 구성과 배정 계정당 잠정 순매출, 미처리 환불 정산 후 순매출 재집계",
      "마지막 배정 28일 뒤 첫 결제자 중 결제 후 14일 내 청약철회 신청률과 미처리 건수",
    ],
    rollbackCondition:
      "중복 차감·권한 오류·핵심 조작 가림은 즉시 원복. 과거 변동폭과 허용 손실로 사전 합의한 매출·환불 한도 위반 시 중단",
  },
};

export function createEvent(
  mode: Mode,
  event: string,
  detail: string,
): TelemetryEvent {
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ts,
    mode,
    event,
    detail,
  };
}
