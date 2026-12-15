import { useEffect, useMemo, useReducer, useState } from "react";
import { recommendPlanByWeeklyUploads, type PlanId } from "../domain/plans";
import { SCRIPT_PRESETS, type ScriptPreset } from "../domain/presets";
import {
  rawScenes,
  isValidTitle,
  splitScenesForPreview,
} from "../domain/qualityGate";
import {
  createInitialRenderState,
  RENDER_STAGES,
  transitionRenderState,
} from "../domain/renderMachine";
import { createEvent, type TelemetryEvent } from "../domain/telemetry";
import { exportSilentPreviewWebm } from "../media/webmExporter";
import type {
  DialogPanel,
  ExperimentVariant,
  LabSettingsDraft,
  RenderFaultScenario,
  StudioViewMode,
} from "../types";

const DEMO_STAGE_INTERVAL_MS = 1800;
const MAX_TELEMETRY_LOG_ENTRIES = 50;

const startEditing = new URLSearchParams(location.search).get("edit") === "1";
function createCompletedExampleState() {
  if (startEditing)
    return transitionRenderState(createInitialRenderState(), { type: "START" });
  return transitionRenderState(
    transitionRenderState(createInitialRenderState(), { type: "START" }),
    { type: "COMPLETE", actualCredits: 5 },
  );
}

/**
 * Encapsulates studio state orchestration, simulated render progression,
 * telemetry logging, A/B view switching, and silent WebM export.
 */
export function useStudioController() {
  const [renderState, dispatchRender] = useReducer(
    transitionRenderState,
    undefined,
    createCompletedExampleState,
  );
  const [activePresetId, setActivePresetId] = useState(SCRIPT_PRESETS[0].id);
  const [title, setTitle] = useState(SCRIPT_PRESETS[0].title);
  const [scriptText, setScriptText] = useState(SCRIPT_PRESETS[0].script);
  const [editing, setEditing] = useState(startEditing);
  const [scene, setScene] = useState(0);
  const [draft, setDraft] = useState(() => rawScenes(SCRIPT_PRESETS[0].script));
  const [isSafeZoneEnabled, setIsSafeZoneEnabled] = useState(true);
  const [variant, setVariant] = useState<ExperimentVariant>("compare");
  const [viewMode, setViewMode] = useState<StudioViewMode>("after");
  const [isCreatorEntitlementVerified, setIsCreatorEntitlementVerified] =
    useState(true);
  const [faultScenario, setFaultScenario] =
    useState<RenderFaultScenario>("none");
  const [labDraft, setLabDraft] = useState<LabSettingsDraft>({
    variant,
    faultScenario,
    isCreatorEntitlementVerified,
  });
  const [activeDialog, setActiveDialog] = useState<DialogPanel>(null);
  const [isCleanPreviewSelected, setIsCleanPreviewSelected] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>("creator");
  const [weeklyUploadCount, setWeeklyUploadCount] = useState(3);
  const [exportProgressPercent, setExportProgressPercent] = useState<
    number | null
  >(null);
  const [exportNotice, setExportNotice] = useState("");
  const [telemetryEvents, setTelemetryEvents] = useState<TelemetryEvent[]>([]);
  const [satisfactionRating, setSatisfactionRating] = useState(0);
  const [pauseTick, setPauseTick] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const isIdle = renderState.status === "idle";
  const isCompleted = renderState.status === "completed";
  const isRendering = renderState.status === "rendering";
  const isWaiting = !isIdle && !isCompleted;
  const currentStage = RENDER_STAGES[renderState.stageIndex];
  const sceneCaptions = useMemo(
    () => (editing ? draft : splitScenesForPreview(scriptText)),
    [editing, draft, scriptText],
  );
  // Preserves H7 eta variant parity: non-control variants keep After export behavior.
  const canCompareWatermark = isCreatorEntitlementVerified && isCompleted;
  const showCleanPreview = canCompareWatermark && isCleanPreviewSelected;
  const isExporting = exportProgressPercent !== null;
  const isTitleValid = isValidTitle(title);

  const recordEvent = (eventName: string, detail = "") => {
    setTelemetryEvents((previous) =>
      [
        createEvent(
          variant === "control" ? "before" : "after",
          eventName,
          variant + " " + detail,
        ),
        ...previous,
      ].slice(0, MAX_TELEMETRY_LOG_ENTRIES),
    );
  };

  const openDialog = (nextDialog: DialogPanel) => {
    if (nextDialog) setPauseTick((tick) => tick + 1);
    setActiveDialog(nextDialog);
  };

  useEffect(() => {
    if (!isRendering || editing || activeDialog) return;
    const timerId = window.setTimeout(() => {
      if (
        renderState.stageIndex === 2 &&
        !renderState.retryCount &&
        faultScenario !== "none"
      ) {
        dispatchRender(
          faultScenario === "stall"
            ? { type: "SIMULATE_STALL" }
            : { type: "SIMULATE_FAIL", reason: "장면 연결에 실패했어요." },
        );
        recordEvent("render_" + faultScenario);
      } else {
        if (renderState.stageIndex === 4) {
          recordEvent("render_complete_seen", "5 credits");
          setResetTick((tick) => tick + 1);
        }
        dispatchRender({ type: "ADVANCE" });
      }
    }, DEMO_STAGE_INTERVAL_MS);
    return () => clearTimeout(timerId);
  }, [
    editing,
    activeDialog,
    renderState.status,
    renderState.stageIndex,
    renderState.retryCount,
    faultScenario,
  ]);

  function selectPreset(preset: ScriptPreset) {
    setActivePresetId(preset.id);
    setTitle(preset.title);
    setScriptText(preset.script);
    recordEvent("preset_selected", preset.id);
  }

  function openLabDialog() {
    setLabDraft({
      variant,
      faultScenario,
      isCreatorEntitlementVerified,
    });
    openDialog("lab");
  }

  function applyLabDraft() {
    setVariant(labDraft.variant);
    setViewMode(labDraft.variant === "control" ? "before" : "after");
    setFaultScenario(labDraft.faultScenario);
    setIsCreatorEntitlementVerified(labDraft.isCreatorEntitlementVerified);
    setIsCleanPreviewSelected(false);
    setActiveDialog(null);
  }

  function switchViewMode(nextMode: StudioViewMode) {
    setViewMode(nextMode);
    if (nextMode === "before") {
      setVariant("control");
      setIsCleanPreviewSelected(false);
      recordEvent("ab_switch", "A_before");
    } else if (nextMode === "after") {
      setVariant("compare");
      recordEvent("ab_switch", "B_after");
    } else {
      recordEvent("ab_switch", "side_by_side");
    }
  }

  function triggerOneClickStallDemo() {
    setViewMode("after");
    setVariant("compare");
    setIsCleanPreviewSelected(false);
    setExportNotice("");
    setActiveDialog(null);
    dispatchRender({ type: "RESET" });
    dispatchRender({ type: "START" });
    dispatchRender({ type: "SIMULATE_STALL" });
    recordEvent("render_stall", "1click_demo_0_credit");
  }

  function openEditor() {
    const lines = rawScenes(scriptText);
    setDraft(Array.from({ length: 4 }, (_, i) => lines[i] ?? ""));
    setScene(0);
    setIsCleanPreviewSelected(false);
    setPauseTick((t) => t + 1);
    setEditing(true);
    recordEvent("edit_open");
  }
  function closeEditor(apply: boolean) {
    if (apply) {
      setScriptText(
        [...draft.map((s) => s.trim()), ...rawScenes(scriptText).slice(4)].join(
          "\n",
        ),
      );
      setIsSafeZoneEnabled(true);
      setExportNotice("");
      setSatisfactionRating(0);
    }
    setEditing(false);
    setResetTick((t) => t + 1);
    recordEvent(
      apply
        ? isCompleted
          ? "export_edit_applied"
          : "wait_edit_applied"
        : "edit_cancelled",
    );
  }
  function resetDemo() {
    setEditing(false);
    dispatchRender({ type: "RESET" });
    setIsCleanPreviewSelected(false);
    setIsSafeZoneEnabled(true);
    setResetTick((tick) => tick + 1);
    setSatisfactionRating(0);
    setExportNotice("");
    setActiveDialog(null);
    recordEvent("new_demo");
  }

  async function exportFreeWebm() {
    if (isExporting) return;
    setExportNotice("");
    setIsCleanPreviewSelected(false);
    setPauseTick((tick) => tick + 1);
    setExportProgressPercent(0);
    recordEvent("free_export_started");
    try {
      await exportSilentPreviewWebm({
        presetId: activePresetId,
        title,
        sceneCaptions,
        isSafeZoneEnabled,
        onProgressPercent: setExportProgressPercent,
      });
      setExportNotice(
        "다운로드를 요청했어요. 브라우저의 다운로드 목록을 확인하세요.",
      );
      recordEvent("free_download_requested");
    } catch {
      setExportNotice(
        "영상을 저장하지 못했어요. Chrome 또는 Edge에서 다시 시도하세요.",
      );
      recordEvent("free_export_error");
    } finally {
      setExportProgressPercent(null);
    }
  }

  const previewBadgeLabel = isIdle
    ? "예시 영상"
    : isWaiting
      ? "편집 미리보기"
      : showCleanPreview
        ? "제거 미리보기"
        : "무료 미리보기";

  const editorHeading = isIdle
    ? "어떤 이야기를 담을까요?"
    : isCompleted
      ? "저장할 영상을 골라 보세요"
      : isRendering
        ? "쇼츠를 만들고 있어요"
        : renderState.status === "stalled"
          ? "예상보다 오래 걸려요"
          : "제작이 중단됐어요";

  return {
    editing,
    scene,
    setScene,
    draft,
    setDraft,
    openEditor,
    closeEditor,
    renderState,
    dispatchRender,
    activePresetId,
    title,
    setTitle,
    scriptText,
    setScriptText,
    isSafeZoneEnabled,
    toggleSafeZone: () => {
      setIsSafeZoneEnabled((prev) => !prev);
      recordEvent("quality_gate_caption_toggle");
    },
    variant,
    viewMode,
    isCreatorEntitlementVerified,
    labDraft,
    setLabDraft,
    activeDialog,
    setActiveDialog,
    selectedPlanId,
    setSelectedPlanId,
    weeklyUploadCount,
    setWeeklyUploadCount,
    exportProgressPercent,
    exportNotice,
    telemetryEvents,
    satisfactionRating,
    setSatisfactionRating: (score: number) => {
      setSatisfactionRating(score);
      if (score > 0) recordEvent("rating", String(score));
    },
    pauseTick,
    resetTick,
    isIdle,
    isCompleted,
    isRendering,
    isWaiting,
    currentStage,
    sceneCaptions,
    canCompareWatermark,
    showCleanPreview,
    isExporting,
    isTitleValid,
    previewBadgeLabel,
    editorHeading,
    recordEvent,
    openDialog,
    openLabDialog,
    selectPreset,
    applyLabDraft,
    switchViewMode,
    triggerOneClickStallDemo,
    resetDemo,
    exportFreeWebm,
    selectFreePreview: () => {
      setIsCleanPreviewSelected(false);
      recordEvent("preview_free");
    },
    selectCleanPreview: () => {
      setIsCleanPreviewSelected(true);
      recordEvent("preview_without_mark");
    },
    openPlansDialog: (source?: string) => {
      setSelectedPlanId(
        recommendPlanByWeeklyUploads(weeklyUploadCount).recommendedPlan,
      );
      openDialog("plan");
      recordEvent("plans_open", source);
    },
    continueFreeFromPlans: () => {
      setIsCleanPreviewSelected(false);
      setActiveDialog(null);
    },
  };
}
