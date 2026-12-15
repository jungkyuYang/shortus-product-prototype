export type Mode = "before" | "after";

export interface TelemetryEvent {
  id: string;
  ts: string;
  mode: Mode;
  event: string;
  detail: string;
}

export interface ExperimentSpec {
  assignmentUnit: "assigned_user_itt";
  orthogonalityRule: string;
  primaryMetric: string;
  leadingProxyMetric: string;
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
  "activation" | "monetization",
  ExperimentSpec
> = {
  activation: {
    assignmentUnit: "assigned_user_itt",
    orthogonalityRule:
      "첫 생성 진입 시 배정. 가림을 공통 해소하고 편집 전환 안내에 편집 가능한 시점만 추가",
    primaryMetric:
      "24시간 내 첫 완료 화면 도달률 (render_complete_seen / assigned_user, ITT)",
    leadingProxyMetric:
      "완성 전 편집 적용률 (wait_edit_applied / assigned_user)",
    baselineAssumption: 0.55,
    relativeMde: 0.1,
    requiredSamplePerArm: estimateSampleSizePerArm(0.55, 0.1),
    guardrailMetrics: [
      "동일 job_id 크레딧 중복 차감 0건",
      "실제 2~4주 기준율 대비 생성·편집 오류율 유의 악화 없음",
      "Safe-Zone 자막 겹침·무음 3.5초+·60초+ 정체 자동 경보",
    ],
    rollbackCondition:
      "차감 오류 1건이라도 재현 시 즉시 중단. 표본 충족 후 완료율·만족도·응답률을 함께 검토",
  },
  monetization: {
    assignmentUnit: "assigned_user_itt",
    orthogonalityRule:
      "하단 고정 퀘스트 팝업 위치(A→B) 가림 해소 후, 재제작 안내를 동일하게 두고 최소 요금 안내(B→C: Creator 월 8,900원부터)만 무작위 배정",
    primaryMetric: "14일 내 서버 확인 첫 결제자 / assigned_user (ITT)",
    leadingProxyMetric:
      "결제 CTA 클릭률 (billing_cta_click / assigned_user · 병목 진단 전용)",
    baselineAssumption: 0.03,
    relativeMde: 0.2,
    requiredSamplePerArm: estimateSampleSizePerArm(0.03, 0.2),
    guardrailMetrics: [
      "Pro→Creator 매출 역전(배정 계정당 순매출 ARPU 하락 10% 미만)",
      "결제 후 14일 환불률 기준 대비 +5%p 이내 유지 (마지막 배정 28일 뒤 확정)",
    ],
    rollbackCondition:
      "배정 계정당 순매출 10%+ 하락 또는 14일 환불률 +5%p 급증 시 즉시 롤백",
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
