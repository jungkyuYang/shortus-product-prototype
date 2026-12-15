import { captionIssue, rawScenes } from "../domain/qualityGate";
import type { useStudioController } from "../hooks/useStudioController";

export function CaptionEditor({
  studio: s,
}: {
  studio: ReturnType<typeof useStudioController>;
}) {
  const { draft, scene } = s;
  const lines = rawScenes(s.scriptText);
  const issue = captionIssue(draft);
  const current = draft[scene];
  const original = lines[scene] ?? "";
  return (
    <div className="cut-editor">
      <p>
        장면을 고르고 자막을 다듬어 보세요.{" "}
        {s.isCompleted
          ? "이미 완성된 예시를 수정합니다."
          : "편집 중에는 자동 완성이 멈춥니다."}
      </p>
      <div className="cut-tabs">
        {draft.map((line, i) => (
          <button
            key={i}
            aria-pressed={i === scene}
            onClick={() => s.setScene(i)}
          >
            <b>장면 {i + 1}</b>
            <small>
              {!line.trim()
                ? "비어 있음"
                : Array.from(line).length > 23
                  ? "길이 확인"
                  : line !== lines[i]
                    ? "수정됨"
                    : i * 5.5 + "초"}
            </small>
          </button>
        ))}
      </div>
      <label className="field">
        장면 {scene + 1} 자막
        <input
          aria-label="장면 자막"
          value={current}
          onChange={(e) =>
            s.setDraft(draft.map((v, i) => (i === scene ? e.target.value : v)))
          }
        />
      </label>
      <div className="between">
        <button
          className="link"
          onClick={() =>
            s.setDraft(draft.map((v, i) => (i === scene ? original : v)))
          }
        >
          원래 자막으로
        </button>
        <small>{Array.from(current).length} / 23자</small>
      </div>
      <p className="cut-note" role="status">
        {issue ||
          "미리보기에 수정한 내용이 반영됐어요. 네 장면을 확인한 뒤 적용하세요."}
      </p>
      {lines.length > 4 && (
        <em>
          처음 네 장면을 편집합니다. 나머지 {lines.length - 4}개는 대본에만
          남습니다.
        </em>
      )}
      <button
        className="btn primary"
        disabled={!!issue || !s.isTitleValid}
        onClick={() => s.closeEditor(true)}
      >
        {s.isCompleted ? "수정한 자막 적용" : "자막 적용하고 완성하기"}
      </button>
      <button className="secondary" onClick={() => s.closeEditor(false)}>
        {s.isCompleted ? "수정 취소" : "원래 자막으로 완성하기"}
      </button>
      <small>
        장면당 23자까지 문장부호를 포함해 입력할 수 있습니다. 자막 수정과 위치
        조정은 시연용이며 실제 과금과 무관합니다.
      </small>
    </div>
  );
}
