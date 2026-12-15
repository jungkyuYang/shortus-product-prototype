import { RotateCcw } from "lucide-react";
import type { CreditRenderState, RenderStage } from "../domain/renderMachine";
import type { ExperimentVariant } from "../types";
import { TitleField } from "./TitleField";

interface RenderProgressPanelProps {
  state: CreditRenderState;
  stage: RenderStage;
  variant: ExperimentVariant;
  title: string;
  titleValid: boolean;
  saving: boolean;
  onTitleChange: (value: string) => void;
  onTitleBlur: () => void;
  onRetry: () => void;
}

export function RenderProgressPanel({
  state,
  stage,
  variant,
  title,
  titleValid,
  saving,
  onTitleChange,
  onTitleBlur,
  onRetry,
}: RenderProgressPanelProps) {
  const running = state.status === "rendering";

  return (
    <>
      <div className="meter">
        <div className="between">
          <b>{stage.label}</b>
          <strong>{stage.pct}%</strong>
        </div>
        <div className="rail">
          <div style={{ width: stage.pct + "%" }} />
        </div>
        <p aria-live="polite">
          {running
            ? variant === "eta"
              ? "약 " + stage.etaSeconds + "초 남음 · 예시 추정치"
              : "제작 진행 중"
            : state.status === "failed"
              ? state.failureReason
              : "남은 시간 계산을 멈췄어요."}
        </p>
      </div>
      {running ? (
        <p>
          화면을 열어 둔 채 제목을 다듬을 수 있어요. 약 9초로 압축한 시연입니다.
        </p>
      ) : (
        <>
          <p>
            작성한 내용과 잔액 {state.remainingCredits}크레딧이 유지됩니다. 같은
            작업의 재시도는 추가 0크레딧입니다. 완성 시에만 5크레딧이 차감됩니다
            (예상 잔액 {state.remainingCredits - 5}).
          </p>
          <button className="btn primary" onClick={onRetry}>
            <RotateCcw />
            다시 시도
          </button>
        </>
      )}
      <TitleField
        title={title}
        disabled={saving}
        isValid={titleValid}
        onChange={onTitleChange}
        onBlur={onTitleBlur}
      />
      <p className="note">
        모의 작업 · 재시도 {state.retryCount}회 · 차감 {state.actualDeducted}
      </p>
    </>
  );
}
