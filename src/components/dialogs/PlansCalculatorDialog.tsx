import {
  estimateCapacityUnitCostKrw,
  planFit,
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

  const selected = planFit(selectedPlanId, weeklyUploadCount);
  return (
    <>
      <h2>월간 요금제</h2>
      <p>워터마크 제거 기준 · 30초 영상 약 6크레딧 가정 · 결제 시연</p>
      <label className="frequency">
        일주일에 몇 편을 만드세요?
        <select
          aria-label="주당 제작량"
          value={weeklyUploadCount}
          onChange={(event) => {
            const n = Number(event.target.value);
            onWeeklyUploadChange(n);
            onSelectPlan(recommendPlanByWeeklyUploads(n).recommendedPlan);
          }}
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
        const fit = planFit(planId, weeklyUploadCount);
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
                {PLAN_FEATURE_SUMMARY[planId]} · 약{" "}
                {PLANS[planId].approxShortsPerMonth}편 (한도 편당{" "}
                {capacityUnitCost.toLocaleString("ko-KR")}원) ·{" "}
                {fit.unitCost === null
                  ? "목표 " +
                    fit.requested +
                    "편 중 약 " +
                    fit.missing +
                    "편 부족"
                  : "내 " +
                    fit.requested +
                    "편 기준 " +
                    fit.unitCost.toLocaleString("ko-KR") +
                    "원/편"}
              </small>
            </div>
            <strong>{formatPlanPriceKrw(planId)}</strong>
          </button>
        );
      })}
      {PLANS[selectedPlanId].approxShortsPerMonth <
        recommendation.monthlyShorts && (
        <em>
          목표 {selected.requested}편 중 약 {selected.missing}편이 부족해요.
          제작량이나 요금제를 바꿔 주세요.
        </em>
      )}
      <div className="refund-box">
        <b>기존 영상 정책(12/14 공식 도움말)</b> · 구독 후 같은 대본으로 재제작
        시 추가 크레딧 차감 없음(대본 변경 시 재차감). 첫 구독 할인은 제외한 월
        정가입니다.
      </div>
      <button
        className="btn primary"
        disabled={selected.missing > 0}
        onClick={onProceedConfirm}
      >
        {PLANS[selectedPlanId].name} 선택 · 월{" "}
        {formatPlanPriceKrw(selectedPlanId)}
      </button>
      <button className="secondary" onClick={onContinueFree}>
        무료로 계속하기
      </button>
    </>
  );
}
