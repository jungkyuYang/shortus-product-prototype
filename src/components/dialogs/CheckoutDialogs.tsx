import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import {
  estimateCapacityUnitCostKrw,
  estimateUnitCostKrw,
  formatPlanPriceKrw,
  PLANS,
  recommendPlanByWeeklyUploads,
  type PlanId,
} from "../../domain/plans";

interface CheckoutConfirmDialogProps {
  selectedPlanId: PlanId;
  weeklyUploadCount: number;
  onCompleteCheckout: () => void;
  onBackToPlans: () => void;
}

export function CheckoutConfirmDialog({
  selectedPlanId,
  weeklyUploadCount,
  onCompleteCheckout,
  onBackToPlans,
}: CheckoutConfirmDialogProps) {
  const recommendation = recommendPlanByWeeklyUploads(weeklyUploadCount);
  const selectedPlan = PLANS[selectedPlanId];
  const effectiveShorts = Math.min(
    selectedPlan.approxShortsPerMonth,
    recommendation.monthlyShorts,
  );

  return (
    <>
      <h2>결제 전 확인</h2>
      <p>선택한 요금제에 워터마크 제거가 포함됩니다.</p>
      <div className="meter">
        <div className="between">
          <b>{selectedPlan.name} 월 구독</b>
          <strong>{formatPlanPriceKrw(selectedPlanId)}</strong>
        </div>
        <p>
          월 {selectedPlan.monthlyCredits.toLocaleString("ko-KR")}크레딧 · 한도
          편당{" "}
          {estimateCapacityUnitCostKrw(selectedPlanId).toLocaleString("ko-KR")}원
          (내 {effectiveShorts}편 기준{" "}
          {estimateUnitCostKrw(
            selectedPlanId,
            recommendation.monthlyShorts,
          ).toLocaleString("ko-KR")}
          원) · 매월 갱신 가정
        </p>
      </div>
      <div className="refund-box">
        <b>결제 전 확인(모의)</b> · 기존 영상은 구독 후 재제작이 필요하며 같은
        대본은 추가 차감이 없습니다. 실제 카드·결제 정보는 수집하지 않습니다.
      </div>
      <button className="btn primary" onClick={onCompleteCheckout}>
        <LockKeyhole />
        모의 결제 완료하기
      </button>
      <button className="secondary" onClick={onBackToPlans}>
        <ArrowLeft />
        요금제 다시 선택
      </button>
    </>
  );
}

interface CheckoutCompleteDialogProps {
  onClose: () => void;
}

export function CheckoutCompleteDialog({ onClose }: CheckoutCompleteDialogProps) {
  return (
    <>
      <ShieldCheck />
      <h2>결제 시연을 마쳤어요</h2>
      <p>청구된 금액은 0원입니다. 계정이나 영상 권한은 변경되지 않았습니다.</p>
      <button className="btn primary" onClick={onClose}>
        영상으로 돌아가기
      </button>
    </>
  );
}
