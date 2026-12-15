import type { ExperimentVariant, StudioViewMode } from "../types";

interface ExperimentModeBarProps {
  viewMode: StudioViewMode;
  variant: ExperimentVariant;
  isLocked: boolean;
  onSelectViewMode: (next: StudioViewMode) => void;
}

export function ExperimentModeBar({
  viewMode,
  variant,
  isLocked,
  onSelectViewMode,
}: ExperimentModeBarProps) {
  const hintCopy =
    viewMode === "before"
      ? "현재 화면: Creator 8,900원·무료 재제작 조건·품질 검수가 보이지 않습니다."
      : viewMode === "after"
        ? variant === "eta"
          ? "개선 화면(H7 보류안 단계별 예상 시간 포함): 최소 요금·0차감 재제작 조건·4항목 품질 검수를 통합했습니다."
          : "개선 화면: 최소 요금·0차감 재제작 조건·4항목 품질 검수를 통합했습니다."
        : "이전/이후 화면 차이, 실험 지표(14일 ITT), 매출 역전 가드레일을 한눈에 비교합니다.";

  return (
    <div className="ab-bar" role="tablist" aria-label="A/B 비교 모드">
      <div className="ab-tabs">
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "before"}
          className={viewMode === "before" ? "active before" : ""}
          disabled={isLocked}
          onClick={() => onSelectViewMode("before")}
        >
          <span className="dot" />A · 현재 쇼더스 (Before)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "after"}
          className={viewMode === "after" ? "active after" : ""}
          disabled={isLocked}
          onClick={() => onSelectViewMode("after")}
        >
          <span className="dot" />B · 개선안 (After)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "sideBySide"}
          className={viewMode === "sideBySide" ? "active split" : ""}
          disabled={isLocked}
          onClick={() => onSelectViewMode("sideBySide")}
        >
          A vs B 나란히 비교 · 가드레일
        </button>
      </div>
      <span className="ab-hint">{hintCopy}</span>
    </div>
  );
}
