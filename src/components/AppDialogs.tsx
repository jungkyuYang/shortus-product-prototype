import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { PlanId } from "../domain/plans";
import type { TelemetryEvent } from "../domain/telemetry";
import type { DialogPanel, LabSettingsDraft } from "../types";
import {
  CheckoutCompleteDialog,
  CheckoutConfirmDialog,
} from "./dialogs/CheckoutDialogs";
import { DemoInfoDialog, ResetConfirmDialog } from "./dialogs/DemoInfoDialog";
import { LabSettingsDialog } from "./dialogs/LabSettingsDialog";
import { PlansCalculatorDialog } from "./dialogs/PlansCalculatorDialog";

interface AppDialogsProps {
  panel: DialogPanel;
  isCompleted: boolean;
  draft: LabSettingsDraft;
  events: TelemetryEvent[];
  selectedPlanId: PlanId;
  weeklyUploadCount: number;
  onClose: () => void;
  onReset: () => void;
  onUpdateDraft: (next: LabSettingsDraft) => void;
  onApplyAndReset: () => void;
  onApplyCurrent: () => void;
  onWeeklyUploadChange: (uploadsPerWeek: number) => void;
  onSelectPlan: (planId: PlanId) => void;
  onProceedConfirm: () => void;
  onContinueFree: () => void;
  onCompleteCheckout: () => void;
  onBackToPlans: () => void;
}

export function AppDialogs({
  panel,
  isCompleted,
  draft,
  events,
  selectedPlanId,
  weeklyUploadCount,
  onClose,
  onReset,
  onUpdateDraft,
  onApplyAndReset,
  onApplyCurrent,
  onWeeklyUploadChange,
  onSelectPlan,
  onProceedConfirm,
  onContinueFree,
  onCompleteCheckout,
  onBackToPlans,
}: AppDialogsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogEl = dialogRef.current;
    if (!dialogEl) return;
    if (panel) {
      if (!dialogEl.open) dialogEl.showModal();
      dialogEl.scrollTo(0, 0);
    } else if (dialogEl.open) {
      dialogEl.close();
    }
  }, [panel]);

  return (
    <dialog ref={dialogRef} onCancel={onClose} aria-label="세부 설정">
      <button className="close" aria-label="닫기" onClick={onClose}>
        <X />
      </button>

      {panel === "new" && <ResetConfirmDialog onReset={onReset} />}

      {panel === "lab" && (
        <LabSettingsDialog
          draft={draft}
          isCompleted={isCompleted}
          events={events}
          onUpdateDraft={onUpdateDraft}
          onApplyAndReset={onApplyAndReset}
          onApplyCurrent={onApplyCurrent}
        />
      )}

      {panel === "plan" && (
        <PlansCalculatorDialog
          selectedPlanId={selectedPlanId}
          weeklyUploadCount={weeklyUploadCount}
          onWeeklyUploadChange={onWeeklyUploadChange}
          onSelectPlan={onSelectPlan}
          onProceedConfirm={onProceedConfirm}
          onContinueFree={onContinueFree}
        />
      )}

      {panel === "confirm" && (
        <CheckoutConfirmDialog
          selectedPlanId={selectedPlanId}
          weeklyUploadCount={weeklyUploadCount}
          onCompleteCheckout={onCompleteCheckout}
          onBackToPlans={onBackToPlans}
        />
      )}

      {panel === "paid" && <CheckoutCompleteDialog onClose={onClose} />}

      {panel === "info" && <DemoInfoDialog onClose={onClose} />}
    </dialog>
  );
}
