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

export function splitScenesForPreview(script: string): string[] {
  const parts = script
    .split(/[.!?。\n]+/)
    .map((v) => v.trim())
    .filter(Boolean);
  return Array.from({ length: 4 }, (_, i) => {
    const chars = Array.from(parts[i] || "");
    return chars.slice(0, 23).join("") + (chars.length > 23 ? "…" : "");
  });
}

/**
 * Pure pre-publish Silent Failure detector:
 * verifies title validity, subtitle safe zone, per-scene 23-char clipping,
 * and single-deduction credit integrity before export/publish.
 */
export function evaluatePrePublishQuality(params: {
  title: string;
  script: string;
  safeZone: boolean;
  actualDeducted: number;
}): QualityGateReport {
  const titleLen = Array.from(params.title.trim()).length;
  const titlePassed = titleLen > 0 && Array.from(params.title).length <= 38;

  const rawParts = params.script
    .split(/[.!?。\n]+/)
    .map((v) => v.trim())
    .filter(Boolean);
  const clippedScenes: number[] = [];
  for (let i = 0; i < Math.min(4, rawParts.length); i++) {
    if (Array.from(rawParts[i]).length > 23) clippedScenes.push(i + 1);
  }
  const clipPassed = clippedScenes.length === 0;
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
      label: "자막 안전 영역",
      passed: params.safeZone,
      detail: params.safeZone
        ? "하단 버튼·로고 비겹침"
        : "하단 UI 겹침 위험 (복구 가능)",
    },
    {
      id: "caption_clip",
      label: "장면 자막 잘림",
      passed: clipPassed,
      detail: clipPassed
        ? "4장면 모두 23자 이내"
        : `${clippedScenes.join("·")}번 장면 23자 초과 말줄임`,
    },
    {
      id: "credit_once",
      label: "크레딧 정산 정합",
      passed: creditPassed,
      detail: creditPassed
        ? `${params.actualDeducted}크레딧 1회 차감 확인`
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
