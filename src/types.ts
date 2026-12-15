import { PLANS, type PlanId } from "./domain/plans";

export type Panel = "lab" | "plan" | "confirm" | "paid" | "info" | "new" | null;
export type Variant = "control" | "compare" | "eta";
export type IssueScenario = "none" | "stall" | "failure";

export interface LabDraft {
  mode: Variant;
  issue: IssueScenario;
  verified: boolean;
}

export function formatPriceKrw(id: PlanId): string {
  return PLANS[id].monthlyPriceKrw.toLocaleString("ko-KR") + "원";
}
