export type RenderStatus =
  | "idle"
  | "rendering"
  | "stalled"
  | "failed"
  | "completed";

export interface RenderStage {
  pct: number;
  label: string;
  detail: string;
  etaSeconds: number;
}

export const RENDER_STAGES: RenderStage[] = [
  {
    pct: 6,
    label: "대본 작성",
    detail: "글에서 핵심 문장을 고르고 있어요",
    etaSeconds: 175,
  },
  {
    pct: 25,
    label: "나레이션 생성",
    detail: "자연스러운 AI 보이스를 입히고 있어요",
    etaSeconds: 135,
  },
  {
    pct: 43,
    label: "장면 매칭",
    detail: "장면 4개에 어울리는 사진·영상을 고르고 있어요",
    etaSeconds: 95,
  },
  {
    pct: 68,
    label: "영상 결합",
    detail: "장면 4개와 자막을 9:16으로 이어 붙이고 있어요",
    etaSeconds: 48,
  },
  {
    pct: 95,
    label: "마무리",
    detail: "자막 위치와 영상 길이를 맞추고 있어요",
    etaSeconds: 12,
  },
  {
    pct: 100,
    label: "완료",
    detail: "쇼츠 미리보기가 완성됐어요",
    etaSeconds: 0,
  },
];

export interface CreditRenderState {
  status: RenderStatus;
  initialCredits: number;
  remainingCredits: number;
  estimatedCredits: number;
  actualDeducted: number;
  stageIndex: number;
  failureReason: string | null;
  retryCount: number;
}

export function createInitialRenderState(
  initialCredits = 50,
): CreditRenderState {
  return {
    status: "idle",
    initialCredits,
    remainingCredits: initialCredits,
    estimatedCredits: 7,
    actualDeducted: 0,
    stageIndex: 0,
    failureReason: null,
    retryCount: 0,
  };
}

/**
 * Pure state transition ensuring Silent Failure Credit Protection:
 * credits are NEVER deducted until status reaches "completed".
 */
export function transitionRenderState(
  state: CreditRenderState,
  action:
    | { type: "START" }
    | { type: "ADVANCE" }
    | { type: "SIMULATE_STALL" }
    | { type: "SIMULATE_FAIL"; reason: string }
    | { type: "RETRY" }
    | { type: "COMPLETE"; actualCredits: number }
    | { type: "RESET" },
): CreditRenderState {
  if (
    action.type === "START" &&
    (state.status !== "idle" || state.remainingCredits < 9)
  )
    return state;
  if (action.type === "RETRY" && !["stalled", "failed"].includes(state.status))
    return state;
  if (
    ["SIMULATE_STALL", "SIMULATE_FAIL", "COMPLETE"].includes(action.type) &&
    state.status !== "rendering"
  )
    return state;
  if (
    action.type === "COMPLETE" &&
    (!Number.isInteger(action.actualCredits) ||
      action.actualCredits < 0 ||
      action.actualCredits > Math.min(9, state.remainingCredits))
  )
    return state;
  switch (action.type) {
    case "START":
      return {
        ...state,
        status: "rendering",
        stageIndex: 0,
        actualDeducted: 0,
        failureReason: null,
      };
    case "ADVANCE": {
      if (state.status !== "rendering") return state;
      const nextIdx = Math.min(state.stageIndex + 1, RENDER_STAGES.length - 1);
      if (nextIdx === RENDER_STAGES.length - 1) {
        const deducted = 5;
        return {
          ...state,
          status: "completed",
          stageIndex: nextIdx,
          actualDeducted: deducted,
          remainingCredits: Math.max(0, state.initialCredits - deducted),
        };
      }
      return { ...state, stageIndex: nextIdx };
    }
    case "SIMULATE_STALL":
      return {
        ...state,
        status: "stalled",
        stageIndex: 3, // demo checkpoint, not a measured stall
        actualDeducted: 0,
        remainingCredits: state.initialCredits,
        failureReason:
          "영상 결합(68%) 구간 응답 지연 감지 — 크레딧은 차감되지 않았습니다.",
      };
    case "SIMULATE_FAIL":
      return {
        ...state,
        status: "failed",
        actualDeducted: 0,
        remainingCredits: state.initialCredits,
        failureReason: action.reason,
      };
    case "RETRY":
      return {
        ...state,
        status: "rendering",
        stageIndex: Math.max(0, Math.min(state.stageIndex, 2)),
        actualDeducted: 0,
        remainingCredits: state.initialCredits,
        failureReason: null,
        retryCount: state.retryCount + 1,
      };
    case "COMPLETE":
      return {
        ...state,
        status: "completed",
        stageIndex: RENDER_STAGES.length - 1,
        actualDeducted: action.actualCredits,
        remainingCredits: Math.max(
          0,
          state.initialCredits - action.actualCredits,
        ),
        failureReason: null,
      };
    case "RESET":
      return createInitialRenderState(state.initialCredits);
  }
}

export const validScript = (value: string) =>
  Boolean(value.trim()) && Array.from(value).length <= 20000;
export function runQualityGate(title: string, safe: boolean) {
  return [
    {
      id: "title",
      passed: title.trim().length > 0 && Array.from(title).length <= 38,
    },
    { id: "caption", passed: safe },
  ];
}
