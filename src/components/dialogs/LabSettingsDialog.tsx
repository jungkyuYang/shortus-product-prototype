import { ChevronDown } from "lucide-react";
import type { TelemetryEvent } from "../../domain/telemetry";
import type {
  ExperimentVariant,
  LabSettingsDraft,
  RenderFaultScenario,
} from "../../types";

interface LabSettingsDialogProps {
  draft: LabSettingsDraft;
  isCompleted: boolean;
  events: TelemetryEvent[];
  onUpdateDraft: (next: LabSettingsDraft) => void;
  onApplyAndReset: () => void;
  onApplyCurrent: () => void;
}

export function LabSettingsDialog({
  draft,
  isCompleted,
  events,
  onUpdateDraft,
  onApplyAndReset,
  onApplyCurrent,
}: LabSettingsDialogProps) {
  return (
    <>
      <h2>시연 설정</h2>
      <p>
        한 번에 하나의 차이만 비교하세요. 대기 상황은 대본부터 시연할 때
        적용됩니다.
      </p>
      <label>
        비교할 조건
        <select
          value={draft.variant}
          onChange={(event) =>
            onUpdateDraft({
              ...draft,
              variant: event.target.value as ExperimentVariant,
            })
          }
        >
          <option value="control">
            A · 현재 쇼더스 (Before · 가격/품질게이트 미노출)
          </option>
          <option value="compare">
            B · 개선안 (After · Creator 최소 요금·0차감·품질게이트)
          </option>
          <option value="eta">
            참고 · 단계별 예상 시간 표시 (H7 보류안)
          </option>
        </select>
      </label>
      <label>
        제작 중 상황
        <select
          value={draft.faultScenario}
          onChange={(event) =>
            onUpdateDraft({
              ...draft,
              faultScenario: event.target.value as RenderFaultScenario,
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
          checked={draft.isCreatorEntitlementVerified}
          onChange={(event) =>
            onUpdateDraft({
              ...draft,
              isCreatorEntitlementVerified: event.target.checked,
            })
          }
        />
        Creator에서 제거 가능하다고 가정
      </label>
      <button className="btn primary" onClick={onApplyAndReset}>
        대본부터 시연
      </button>
      <button
        className="secondary"
        disabled={!isCompleted}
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
          events.map((entry) => (
            <small className="event" key={entry.id}>
              {entry.ts} · {entry.event} · {entry.detail}
            </small>
          ))
        )}
      </details>
    </>
  );
}
