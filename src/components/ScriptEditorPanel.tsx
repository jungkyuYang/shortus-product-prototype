import { Sparkles } from "lucide-react";
import {
  resolvePresetById,
  SCRIPT_PRESETS,
  type ScriptPreset,
} from "../domain/presets";
import { isValidScript, MAX_SCRIPT_CODE_POINTS } from "../domain/qualityGate";
import { TitleField } from "./TitleField";

interface ScriptEditorPanelProps {
  activePresetId: string;
  title: string;
  scriptText: string;
  titleValid: boolean;
  saving: boolean;
  onSelectPreset: (preset: ScriptPreset) => void;
  onTitleChange: (value: string) => void;
  onTitleBlur: () => void;
  onScriptChange: (value: string) => void;
  onStart: () => void;
}

export function ScriptEditorPanel({
  activePresetId,
  title,
  scriptText,
  titleValid,
  saving,
  onSelectPreset,
  onTitleChange,
  onTitleBlur,
  onScriptChange,
  onStart,
}: ScriptEditorPanelProps) {
  const charCount = Array.from(scriptText).length;
  const scriptValid = isValidScript(scriptText);

  return (
    <>
      <p>
        한 줄에 한 장면씩, 처음 네 장면을 23자씩 보여 줍니다. 한 줄만 입력하면
        문장 끝을 기준으로 나눕니다.
      </p>
      <div className="presets" role="group" aria-label="소재 프리셋">
        {SCRIPT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={
              "preset-chip" + (activePresetId === preset.id ? " active" : "")
            }
            disabled={saving}
            onClick={() => onSelectPreset(resolvePresetById(preset.id))}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <TitleField
        title={title}
        disabled={saving}
        isValid={titleValid}
        onChange={onTitleChange}
        onBlur={onTitleBlur}
      />
      <label className="field">
        대본
        <textarea
          aria-label="대본"
          rows={5}
          value={scriptText}
          onChange={(e) => onScriptChange(e.target.value)}
        />
      </label>
      <div className="between">
        <button
          className="link"
          onClick={() => onSelectPreset(resolvePresetById(activePresetId))}
        >
          선택 소재 복원
        </button>
        <small>
          {charCount.toLocaleString()} /{" "}
          {MAX_SCRIPT_CODE_POINTS.toLocaleString()}자
        </small>
      </div>
      {!scriptValid && (
        <em>
          {charCount > MAX_SCRIPT_CODE_POINTS
            ? "20,000자 이내로 줄여 주세요."
            : "공백 외의 대본을 입력해 주세요."}
        </em>
      )}
      <button
        className="btn primary"
        disabled={!scriptValid || !titleValid}
        onClick={onStart}
      >
        <Sparkles />
        쇼츠 만들기
      </button>
      <p className="note">예상 7 · 최대 9크레딧 / 완성할 때만 차감</p>
    </>
  );
}
