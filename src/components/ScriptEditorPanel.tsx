import { Sparkles } from "lucide-react";
import {
  resolvePresetById,
  SCRIPT_PRESETS,
  type ScriptPreset,
} from "../domain/presets";
import { validScript } from "../domain/renderMachine";
import { TitleField } from "./TitleField";

interface ScriptEditorPanelProps {
  activePresetId: string;
  title: string;
  body: string;
  titleValid: boolean;
  saving: boolean;
  onSelectPreset: (preset: ScriptPreset) => void;
  onTitleChange: (value: string) => void;
  onTitleBlur: () => void;
  onBodyChange: (value: string) => void;
  onStart: () => void;
}

export function ScriptEditorPanel({
  activePresetId,
  title,
  body,
  titleValid,
  saving,
  onSelectPreset,
  onTitleChange,
  onTitleBlur,
  onBodyChange,
  onStart,
}: ScriptEditorPanelProps) {
  const charCount = Array.from(body).length;
  const scriptValid = validScript(body);

  return (
    <>
      <p>처음 네 문장을 장면별로 23자까지 표시합니다.</p>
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
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
        />
      </label>
      <div className="between">
        <button
          className="link"
          onClick={() => onSelectPreset(resolvePresetById(activePresetId))}
        >
          선택 소재 복원
        </button>
        <small>{charCount.toLocaleString()} / 20,000자</small>
      </div>
      {!scriptValid && (
        <em>
          {charCount > 20000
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
