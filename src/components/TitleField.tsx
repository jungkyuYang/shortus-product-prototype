interface TitleFieldProps {
  title: string;
  disabled: boolean;
  isValid: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function TitleField({
  title,
  disabled,
  isValid,
  onChange,
  onBlur,
}: TitleFieldProps) {
  return (
    <label className="field">
      영상 제목
      <div className="lined">
        <input
          disabled={disabled}
          aria-label="영상 제목"
          maxLength={38}
          value={title}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        <small>{title.length}/38</small>
      </div>
      {!isValid && <em>영상 제목을 1~38자로 입력해 주세요.</em>}
    </label>
  );
}
