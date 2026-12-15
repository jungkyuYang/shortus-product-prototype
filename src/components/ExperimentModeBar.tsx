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
    viewMode === "sideBySide"
      ? "구독 수와 첫 달 요금 합계가 어떻게 달라지는지 확인하세요."
      : variant === "eta"
        ? "예상 시간은 예시입니다."
        : "같은 영상으로 저장 조건을 비교해 보세요. 실제 결제는 진행되지 않습니다.";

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
          <span className="dot" />A · 기본 안내
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "after"}
          className={viewMode === "after" ? "active after" : ""}
          disabled={isLocked}
          onClick={() => onSelectViewMode("after")}
        >
          <span className="dot" />B · 요금 안내
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={viewMode === "sideBySide"}
          className={viewMode === "sideBySide" ? "active split" : ""}
          disabled={isLocked}
          onClick={() => onSelectViewMode("sideBySide")}
        >
          나란히 비교 · 매출 계산
        </button>
      </div>
      <span className="ab-hint">{hintCopy}</span>
    </div>
  );
}
