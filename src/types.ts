/**
 * Pure UI-layer state contracts (zero runtime imports).
 */
export type DialogPanel =
  | "lab"
  | "plan"
  | "confirm"
  | "paid"
  | "info"
  | "new"
  | null;

export type ExperimentVariant = "control" | "compare" | "eta";
export type StudioViewMode = "before" | "after" | "sideBySide";
export type RenderFaultScenario = "none" | "stall" | "failure";

export interface LabSettingsDraft {
  variant: ExperimentVariant;
  faultScenario: RenderFaultScenario;
  isCreatorEntitlementVerified: boolean;
}
