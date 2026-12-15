import { useEffect, useRef } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  LockKeyhole,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  estimateCapacityUnitCostKrw,
  estimateUnitCostKrw,
  PLANS,
  recommendPlanByWeeklyUploads,
  type PlanId,
} from "../domain/plans";
import type { TelemetryEvent } from "../domain/telemetry";
import {
  formatPriceKrw,
  type IssueScenario,
  type LabDraft,
  type Panel,
  type Variant,
} from "../types";

interface AppDialogsProps {
  panel: Panel;
  ready: boolean;
  draft: LabDraft;
  events: TelemetryEvent[];
  activePlan: PlanId;
  frequency: number;
  onClose: () => void;
  onReset: () => void;
  onUpdateDraft: (next: LabDraft) => void;
  onApplyAndReset: () => void;
  onApplyCurrent: () => void;
  onFrequencyChange: (value: number) => void;
  onSelectPlan: (id: PlanId) => void;
  onProceedConfirm: () => void;
  onContinueFree: () => void;
  onCompleteCheckout: () => void;
  onBackToPlans: () => void;
}

const PAID_PLAN_IDS = ["creator", "pro", "studio"] as const;
const WEEKLY_OPTIONS = [1, 2, 3, 4, 5, 7, 10, 12, 16, 20];

const PLAN_SUMMARY: Record<(typeof PAID_PLAN_IDS)[number], string> = {
  creator: "워터마크 제거",
  pro: "4K · 화자 추적",
  studio: "여러 채널 운영",
};

export function AppDialogs({
  panel,
  ready,
  draft,
  events,
  activePlan,
  frequency,
  onClose,
  onReset,
  onUpdateDraft,
  onApplyAndReset,
  onApplyCurrent,
  onFrequencyChange,
  onSelectPlan,
  onProceedConfirm,
  onContinueFree,
  onCompleteCheckout,
  onBackToPlans,
}: AppDialogsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (panel) {
      if (!el.open) el.showModal();
      el.scrollTo(0, 0);
    } else if (el.open) {
      el.close();
    }
  }, [panel]);

  const recommendation = recommendPlanByWeeklyUploads(frequency);

  return (
    <dialog ref={dialogRef} onCancel={onClose} aria-label="세부 설정">
      <button className="close" aria-label="닫기" onClick={onClose}>
        <X />
      </button>

      {panel === "new" && (
        <>
          <h2>새 시연을 시작할까요?</h2>
          <p>
            현재 대본과 제목을 이어서 사용합니다. 모의 잔액은 50크레딧으로
            초기화됩니다.
          </p>
          <button className="btn primary" onClick={onReset}>
            새 시연 시작
          </button>
        </>
      )}

      {panel === "lab" && (
        <>
          <h2>시연 설정</h2>
          <p>
            한 번에 하나의 차이만 비교하세요. 대기 상황은 대본부터 시연할 때
            적용됩니다.
          </p>
          <label>
            비교할 조건
            <select
              value={draft.mode}
              onChange={(e) =>
                onUpdateDraft({ ...draft, mode: e.target.value as Variant })
              }
            >
              <option value="control">A · 현재 쇼더스 (Before · 가격/품질게이트 미노출)</option>
              <option value="compare">B · 개선안 (After · Creator 최소 요금·0차감·품질게이트)</option>
              <option value="eta">참고 · 단계별 예상 시간 표시 (H7 보류안)</option>
            </select>
          </label>
          <label>
            제작 중 상황
            <select
              value={draft.issue}
              onChange={(e) =>
                onUpdateDraft({
                  ...draft,
                  issue: e.target.value as IssueScenario,
                })
              }
            >
              <option value="none">정상 완료</option>
              <option value="stall">68%에서 정체</option>
              <option value="failure">장면 연결 실패</option>
            </select>
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={draft.verified}
              onChange={(e) =>
                onUpdateDraft({ ...draft, verified: e.target.checked })
              }
            />
            Creator에서 제거 가능하다고 가정
          </label>
          <button className="btn primary" onClick={onApplyAndReset}>
            대본부터 시연
          </button>
          <button
            className="secondary"
            disabled={!ready}
            onClick={onApplyCurrent}
          >
            현재 완성본에 적용
          </button>
          <details>
            <summary>
              로컬 동작 기록 {events.length}개<ChevronDown />
            </summary>
            {events.length === 0 ? (
              <p>아직 기록이 없습니다.</p>
            ) : (
              events.map((e) => (
                <small className="event" key={e.id}>
                  {e.ts} · {e.event} · {e.detail}
                </small>
              ))
            )}
          </details>
        </>
      )}

      {panel === "plan" && (
        <>
          <h2>월간 요금제</h2>
          <p>모의 요금 · 실제 결제되지 않습니다.</p>
          <label className="frequency">
            일주일에 몇 편을 만드세요?
            <select
              aria-label="주당 제작량"
              value={frequency}
              onChange={(e) => onFrequencyChange(Number(e.target.value))}
            >
              {WEEKLY_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}편
                </option>
              ))}
            </select>
          </label>
          <p>
            4주에 {recommendation.monthlyShorts}편이면{" "}
            {PLANS[recommendation.recommendedPlan].name}부터 살펴보세요. 영상
            길이에 따라 달라져요.
          </p>
          {PAID_PLAN_IDS.map((id) => {
            const effectiveShorts = Math.min(
              PLANS[id].approxShortsPerMonth,
              recommendation.monthlyShorts,
            );
            const unitCost = estimateUnitCostKrw(
              id,
              recommendation.monthlyShorts,
            );
            const capacityUnitCost = estimateCapacityUnitCostKrw(id);
            return (
              <button
                key={id}
                aria-pressed={activePlan === id}
                className={"choice " + (activePlan === id ? "chosen" : "")}
                onClick={() => onSelectPlan(id)}
              >
                <span className="radio" />
                <div>
                  <b>{PLANS[id].name}</b>
                  <small>
                    {PLAN_SUMMARY[id]} · 최대 {PLANS[id].approxShortsPerMonth}편
                    (한도 편당 {capacityUnitCost.toLocaleString("ko-KR")}원) · 내{" "}
                    {effectiveShorts}편 기준{" "}
                    {unitCost.toLocaleString("ko-KR")}원/편
                  </small>
                </div>
                <strong>{formatPriceKrw(id)}</strong>
              </button>
            );
          })}
          {PLANS[activePlan].approxShortsPerMonth <
            recommendation.monthlyShorts && (
            <em>
              선택한 요금제는 예상 제작량보다 적습니다. 제작량을 다시
              확인하세요.
            </em>
          )}
          <div className="refund-box">
            <b>기존 영상 정책(12/14 공식 도움말)</b> · 구독 후 같은 대본으로
            재제작 시 추가 크레딧 차감 없음(대본 변경 시 재차감). 2주 환불
            셀프 경로는 정책 확인 후 검증할 개선 가설입니다.
          </div>
          <button className="btn primary" onClick={onProceedConfirm}>
            {PLANS[activePlan].name} 선택 · 월 {formatPriceKrw(activePlan)}
          </button>
          <button className="secondary" onClick={onContinueFree}>
            무료로 계속하기
          </button>
        </>
      )}

      {panel === "confirm" && (
        <>
          <h2>결제 전 확인</h2>
          <p>선택한 요금제에 워터마크 제거가 포함됩니다.</p>
          <div className="meter">
            <div className="between">
              <b>{PLANS[activePlan].name} 월 구독</b>
              <strong>{formatPriceKrw(activePlan)}</strong>
            </div>
            <p>
              월 {PLANS[activePlan].monthlyCredits.toLocaleString("ko-KR")}크레딧
              · 한도 편당{" "}
              {estimateCapacityUnitCostKrw(activePlan).toLocaleString("ko-KR")}원
              (내{" "}
              {Math.min(
                PLANS[activePlan].approxShortsPerMonth,
                recommendation.monthlyShorts,
              )}
              편 기준{" "}
              {estimateUnitCostKrw(
                activePlan,
                recommendation.monthlyShorts,
              ).toLocaleString("ko-KR")}
              원) · 매월 갱신 가정
            </p>
          </div>
          <div className="refund-box">
            <b>결제 전 확인(모의)</b> · 기존 영상은 구독 후 재제작이 필요하며
            같은 대본은 추가 차감이 없습니다. 실제 카드·결제 정보는 수집하지
            않습니다.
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
      )}

      {panel === "paid" && (
        <>
          <ShieldCheck />
          <h2>결제 시연을 마쳤어요</h2>
          <p>
            청구된 금액은 0원입니다. 계정이나 영상 권한은 변경되지 않았습니다.
          </p>
          <button className="btn primary" onClick={onClose}>
            영상으로 돌아가기
          </button>
        </>
      )}

      {panel === "info" && (
        <>
          <h2>시연 범위</h2>
          <p>
            완성된 예시로 시작합니다. ‘새 영상’에서 50크레딧으로 시작해 완성 후
            5크레딧을 한 번 차감하는 과정을 확인하세요.
          </p>
          <p>
            배경은 직접 그린 열차 애니메이션입니다. 입력한 첫 네 문장을 장면별로
            23자까지 표시합니다. 영상 생성과 결제는 모의 동작이며 무료 저장은
            Chrome·Edge에서 실제 무음 파일을 만듭니다.
          </p>
          <p>
            요금과 재제작 정책은 2026년 12월 9일·14일 두 차례 직접 체험 및
            공식 도움말 대조를 바탕으로 한 예시입니다. 실제 서버 권한과
            프로모션은 출시 전 확인이 필요합니다.
          </p>
          <button className="btn primary" onClick={onClose}>
            <Check />
            확인
          </button>
        </>
      )}
    </dialog>
  );
}
