import {
  estimateCapacityUnitCostKrw,
  estimateUnitCostKrw,
  formatPlanPriceKrw,
  PAID_PLAN_IDS,
  PLAN_FEATURE_SUMMARY,
  PLANS,
  recommendPlanByWeeklyUploads,
  WEEKLY_UPLOAD_OPTIONS,
  type PlanId,
} from "../../domain/plans";

interface PlansCalculatorDialogProps {
  selectedPlanId: PlanId;
  weeklyUploadCount: number;
  onWeeklyUploadChange: (uploadsPerWeek: number) => void;
  onSelectPlan: (planId: PlanId) => void;
  onProceedConfirm: () => void;
  onContinueFree: () => void;
}

export function PlansCalculatorDialog({
  selectedPlanId,
  weeklyUploadCount,
  onWeeklyUploadChange,
  onSelectPlan,
  onProceedConfirm,
  onContinueFree,
}: PlansCalculatorDialogProps) {
  const recommendation = recommendPlanByWeeklyUploads(weeklyUploadCount);

  return (
    <>
      <h2>월간 요금제</h2>
      <p>모의 요금 · 실제 결제되지 않습니다.</p>
      <label className="frequency">
        일주일에 몇 편을 만드세요?
        <select
          aria-label="주당 제작량"
          value={weeklyUploadCount}
          onChange={(event) => onWeeklyUploadChange(Number(event.target.value))}
        >
          {WEEKLY_UPLOAD_OPTIONS.map((count) => (
            <option key={count} value={count}>
              {count}편
            </option>
          ))}
        </select>
      </label>
      <p>
        4주에 {recommendation.monthlyShorts}편이면{" "}
        {PLANS[recommendation.recommendedPlan].name}부터 살펴보세요. 영상 길이에
        따라 달라져요.
      </p>
      {PAID_PLAN_IDS.map((planId) => {
        const effectiveShorts = Math.min(
          PLANS[planId].approxShortsPerMonth,
          recommendation.monthlyShorts,
        );
        const personalUnitCost = estimateUnitCostKrw(
          planId,
          recommendation.monthlyShorts,
        );
        const capacityUnitCost = estimateCapacityUnitCostKrw(planId);
        return (
          <button
            key={planId}
            aria-pressed={selectedPlanId === planId}
            className={"choice " + (selectedPlanId === planId ? "chosen" : "")}
            onClick={() => onSelectPlan(planId)}
          >
            <span className="radio" />
            <div>
              <b>{PLANS[planId].name}</b>
              <small>
                {PLAN_FEATURE_SUMMARY[planId]} · 최대{" "}
                {PLANS[planId].approxShortsPerMonth}편 (한도 편당{" "}
                {capacityUnitCost.toLocaleString("ko-KR")}원) · 내{" "}
                {effectiveShorts}편 기준{" "}
                {personalUnitCost.toLocaleString("ko-KR")}원/편
              </small>
            </div>
            <strong>{formatPlanPriceKrw(planId)}</strong>
          </button>
        );
      })}
      {PLANS[selectedPlanId].approxShortsPerMonth <
        recommendation.monthlyShorts && (
        <em>
          선택한 요금제는 예상 제작량보다 적습니다. 제작량을 다시 확인하세요.
        </em>
      )}
      <div className="refund-box">
        <b>기존 영상 정책(12/14 공식 도움말)</b> · 구독 후 같은 대본으로 재제작
        시 추가 크레딧 차감 없음(대본 변경 시 재차감). 2주 환불 셀프 경로는 정책
        확인 후 검증할 개선 가설입니다.
      </div>
      <button className="btn primary" onClick={onProceedConfirm}>
        {PLANS[selectedPlanId].name} 선택 · 월 {formatPlanPriceKrw(selectedPlanId)}
      </button>
      <button className="secondary" onClick={onContinueFree}>
        무료로 계속하기
      </button>
    </>
  );
}
