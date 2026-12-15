export const MAX_TITLE_CODE_POINTS = 38;
export const MAX_SCRIPT_CODE_POINTS = 20_000;
export const MAX_SCENE_CAPTION_CODE_POINTS = 23;
export const PREVIEW_SCENE_COUNT = 4;

export interface QualityCheckItem {
  id: "title" | "caption_safe" | "caption_clip" | "credit_once";
  label: string;
  passed: boolean;
  detail: string;
}

export interface QualityGateReport {
  items: QualityCheckItem[];
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  clippedScenes: number[];
}

export function isValidTitle(title: string): boolean {
  return (
    title.trim().length > 0 && Array.from(title).length <= MAX_TITLE_CODE_POINTS
  );
}

export function isValidScript(script: string): boolean {
  return (
    script.trim().length > 0 &&
    Array.from(script).length <= MAX_SCRIPT_CODE_POINTS
  );
}

export function rawScenes(script: string) {
  // Lines from the editor are explicit scene boundaries. Re-parsing them
  // as sentences would move text to another scene when the user adds "!".
  const rows = script
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (rows.length !== 1) return rows;
  // With unstructured input, keep punctuation on the preceding scene
  // and preserve decimal points between digits.
  const chunks: string[] = [];
  let current = "";
  const text = rows[0];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    current += c;
    if (!/[.!?。！？]/.test(c)) continue;
    if (
      c === "." &&
      /[0-9]/.test(text[i - 1] ?? "") &&
      /[0-9]/.test(text[i + 1] ?? "")
    )
      continue;
    if (/[.!?。！？]/.test(text[i + 1] ?? "")) continue;
    if (current.trim()) chunks.push(current.trim());
    current = "";
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
export function captionIssue(lines: string[]) {
  if (lines.length !== 4 || lines.some((s) => !s.trim()))
    return (
      "자막 " +
      lines.filter((s) => s.trim()).length +
      "개 · 네 장면을 모두 확인하세요"
    );
  if (lines.some((s) => Array.from(s).length > 23))
    return "장면당 23자 이내로 줄여 주세요";
  return "";
}
export function splitScenesForPreview(script: string): string[] {
  const sentences = rawScenes(script);
  return Array.from({ length: PREVIEW_SCENE_COUNT }, (_, index) => {
    const codePoints = Array.from(sentences[index] || "");
    return (
      codePoints.slice(0, MAX_SCENE_CAPTION_CODE_POINTS).join("") +
      (codePoints.length > MAX_SCENE_CAPTION_CODE_POINTS ? "…" : "")
    );
  });
}

// Local preview checks only. Actual platform overlays and billing require separate verification.
export function evaluatePrePublishQuality(params: {
  title: string;
  script: string;
  safeZone: boolean;
  actualDeducted: number;
}): QualityGateReport {
  const titlePassed = isValidTitle(params.title);

  const rawSentences = rawScenes(params.script);
  const clippedScenes: number[] = [];
  for (let i = 0; i < Math.min(PREVIEW_SCENE_COUNT, rawSentences.length); i++) {
    if (Array.from(rawSentences[i]).length > MAX_SCENE_CAPTION_CODE_POINTS) {
      clippedScenes.push(i + 1);
    }
  }
  const clipPassed = !captionIssue(rawSentences);
  const creditPassed =
    Number.isInteger(params.actualDeducted) &&
    params.actualDeducted >= 0 &&
    params.actualDeducted <= 9;

  const items: QualityCheckItem[] = [
    {
      id: "title",
      label: "제목 규격",
      passed: titlePassed,
      detail: titlePassed
        ? `${Array.from(params.title).length}/38자 정상`
        : "1~38자 제목 필요",
    },
    {
      id: "caption_safe",
      label: "자막 위치 설정",
      passed: params.safeZone,
      detail: params.safeZone
        ? "안전 영역 사용 · 게시 앱에서 재확인"
        : "하단 UI 겹침 위험 (복구 가능)",
    },
    {
      id: "caption_clip",
      label: "네 장면 자막 길이",
      passed: clipPassed,
      detail: clipPassed
        ? "4장면 모두 23자 이내"
        : !clippedScenes.length
          ? captionIssue(rawSentences)
          : `${clippedScenes.join("·")}번 장면 23자 초과 말줄임`,
    },
    {
      id: "credit_once",
      label: "모의 차감량 범위",
      passed: creditPassed,
      detail: creditPassed
        ? `${params.actualDeducted}크레딧 · 예상 범위 0~9`
        : "차감 범위 이상 감지",
    },
  ];

  const passedCount = items.filter((item) => item.passed).length;
  return {
    items,
    passedCount,
    totalCount: items.length,
    allPassed: passedCount === items.length,
    clippedScenes,
  };
}
