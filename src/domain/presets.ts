export interface ScriptPreset {
  id: string;
  label: string;
  title: string;
  script: string;
}

/**
 * 1:1 ID-locked script presets preventing the 2026-12-09 guest mismatch bug
 * (where selecting an Anthropic article rendered an unrelated ManUtd demo).
 */
export const SCRIPT_PRESETS: readonly ScriptPreset[] = [
  {
    id: "east-coast-train",
    label: "여행 에세이",
    title: "강릉행 첫차",
    script:
      "강릉행 첫차에 몸을 실었어요.\n차창 너머로 바다가 열려요.\n노을이 철길 위로 쏟아지면.\n오늘의 마지막 열차가 지나갑니다.",
  },
  {
    id: "ai-qa-loop",
    label: "테크 브리핑",
    title: "AI QA 거짓 통과 막기",
    script:
      "AI가 통과라고 써도 믿으면 안 돼요.\n기대값을 실행 전에 먼저 고정합니다.\n서버와 DB를 다시 조회해 대조해요.\n실패할 입력이 막히는지 확인합니다.",
  },
  {
    id: "shortus-creator",
    label: "크리에이터 팁",
    title: "첫 쇼츠 이탈 줄이기",
    script:
      "3분 넘게 기다리면 화면을 닫아요.\n단계와 남은 시간을 함께 보여줍니다.\n대기 중에 제목을 바로 다듬으세요.\n완성 직후 로고 차이를 비교합니다.",
  },
];

export function resolvePresetById(id: string): ScriptPreset {
  const found = SCRIPT_PRESETS.find((preset) => preset.id === id);
  return found ?? SCRIPT_PRESETS[0];
}
