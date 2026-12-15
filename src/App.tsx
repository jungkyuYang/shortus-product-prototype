import {
  BadgeCheck,
  CircleHelp,
  Clapperboard,
  Film,
  Layers,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { CaptionEditor } from "./components/CaptionEditor";
import { AppDialogs } from "./components/AppDialogs";
import { ExperimentComparePanel } from "./components/ExperimentComparePanel";
import { ExperimentModeBar } from "./components/ExperimentModeBar";
import { ExportDecisionPanel } from "./components/ExportDecisionPanel";
import { RenderProgressPanel } from "./components/RenderProgressPanel";
import { ScriptEditorPanel } from "./components/ScriptEditorPanel";
import { StudioHeader } from "./components/StudioHeader";
import { VideoStage } from "./components/VideoStage";
import { useStudioController } from "./hooks/useStudioController";

export function App() {
  const studio = useStudioController();

  return (
    <>
      <StudioHeader
        remainingCredits={studio.renderState.remainingCredits}
        isLabDisabled={studio.editing || studio.isExporting || studio.isWaiting}
        onOpenInfo={() => studio.openDialog("info")}
        onOpenLab={studio.openLabDialog}
      />
      <main>
        <div className="project">
          <div>
            <Film />내 작업 <i>/</i> <b>{studio.title || "제목 없음"}</b>
          </div>
          <div className="project-actions">
            {studio.isCompleted && !studio.editing && (
              <button
                type="button"
                className="stall-trigger"
                disabled={studio.isExporting}
                onClick={studio.triggerOneClickStallDemo}
              >
                <TriangleAlert size={15} />
                68% 정체·0차감 시연
              </button>
            )}
            {!studio.isIdle && (
              <button
                type="button"
                disabled={studio.isExporting}
                onClick={() => studio.openDialog("new")}
              >
                <Plus />새 영상
              </button>
            )}
          </div>
        </div>

        <ExperimentModeBar
          viewMode={studio.viewMode}
          variant={studio.variant}
          isLocked={studio.editing || studio.isExporting || studio.isWaiting}
          onSelectViewMode={studio.switchViewMode}
        />

        {studio.viewMode === "sideBySide" ? (
          <ExperimentComparePanel
            onOpenPlans={() => studio.openPlansDialog("from_ab_compare")}
            onTryControlMode={() => studio.switchViewMode("before")}
            onTryCompareMode={() => studio.switchViewMode("after")}
          />
        ) : (
          <section className="studio">
            <VideoStage
              presetId={studio.activePresetId}
              focusScene={studio.editing ? studio.scene : undefined}
              badgeLabel={
                studio.editing ? "자막 미리보기" : studio.previewBadgeLabel
              }
              title={studio.title}
              sceneCaptions={studio.sceneCaptions}
              showWatermark={!studio.showCleanPreview}
              isSafeZoneEnabled={studio.isSafeZoneEnabled}
              pauseTick={studio.pauseTick}
              resetTick={studio.resetTick}
            />
            <div className="editor">
              <div
                className={
                  studio.isWaiting && !studio.isRendering
                    ? "status warning"
                    : "status"
                }
              >
                {studio.isIdle ? (
                  <Clapperboard />
                ) : studio.isCompleted ? (
                  <BadgeCheck />
                ) : studio.isRendering ? (
                  <Layers />
                ) : (
                  <TriangleAlert />
                )}
                {studio.isIdle
                  ? "새 프로젝트"
                  : studio.isCompleted
                    ? "제작 완료"
                    : studio.isRendering
                      ? studio.currentStage.label
                      : "확인 필요"}
                <i />
                {studio.isCompleted
                  ? "5크레딧 사용"
                  : studio.isIdle
                    ? "50크레딧 보유"
                    : "아직 차감되지 않았어요"}
              </div>
              <h1>
                {studio.editing ? "장면별 자막 편집" : studio.editorHeading}
              </h1>
              {!studio.editing &&
                !studio.isIdle &&
                (studio.isCompleted ||
                  (studio.isRendering &&
                    studio.renderState.stageIndex < 3 &&
                    !studio.renderState.retryCount)) && (
                  <button
                    className="cut-trigger"
                    disabled={studio.isExporting || !studio.isTitleValid}
                    onClick={studio.openEditor}
                  >
                    {studio.isCompleted
                      ? "장면별 자막 수정"
                      : "완성 전에 미리 보고 편집"}{" "}
                    <span>→</span>
                  </button>
                )}
              {studio.editing ? (
                <CaptionEditor studio={studio} />
              ) : studio.isIdle ? (
                <ScriptEditorPanel
                  activePresetId={studio.activePresetId}
                  title={studio.title}
                  scriptText={studio.scriptText}
                  titleValid={studio.isTitleValid}
                  saving={studio.isExporting}
                  onSelectPreset={studio.selectPreset}
                  onTitleChange={studio.setTitle}
                  onTitleBlur={() => studio.recordEvent("title_edit")}
                  onScriptChange={studio.setScriptText}
                  onStart={() => {
                    studio.dispatchRender({ type: "START" });
                    studio.recordEvent("render_started");
                  }}
                />
              ) : studio.isWaiting ? (
                <RenderProgressPanel
                  state={studio.renderState}
                  stage={studio.currentStage}
                  variant={studio.variant}
                  title={studio.title}
                  titleValid={studio.isTitleValid}
                  saving={studio.isExporting}
                  onTitleChange={studio.setTitle}
                  onTitleBlur={() => studio.recordEvent("wait_title_edit")}
                  onRetry={() => {
                    studio.dispatchRender({ type: "RETRY" });
                    studio.recordEvent("render_retry");
                  }}
                />
              ) : (
                <ExportDecisionPanel
                  mode={studio.variant}
                  verified={studio.isCreatorEntitlementVerified}
                  canCompare={studio.canCompareWatermark}
                  showClean={studio.showCleanPreview}
                  saving={studio.isExporting}
                  progress={studio.exportProgressPercent}
                  notice={studio.exportNotice}
                  title={studio.title}
                  body={studio.scriptText}
                  actualDeducted={studio.renderState.actualDeducted}
                  titleValid={studio.isTitleValid}
                  safe={studio.isSafeZoneEnabled}
                  captionValid={studio.isSafeZoneEnabled}
                  rating={studio.satisfactionRating}
                  onSelectFree={studio.selectFreePreview}
                  onSelectClean={studio.selectCleanPreview}
                  onOpenPlans={() => studio.openPlansDialog()}
                  onSaveFree={studio.exportFreeWebm}
                  onTitleChange={studio.setTitle}
                  onTitleBlur={() => studio.recordEvent("title_edit")}
                  onToggleSafe={studio.toggleSafeZone}
                  onRate={studio.setSatisfactionRating}
                />
              )}
            </div>
          </section>
        )}
        <footer>
          <span>프로토타입 시연 · 540 × 960 · 무음 WebM</span>
          <button onClick={() => studio.openDialog("info")}>
            <CircleHelp />
            시연 범위와 요금 기준
          </button>
        </footer>
      </main>
      <AppDialogs
        panel={studio.activeDialog}
        isCompleted={studio.isCompleted}
        draft={studio.labDraft}
        events={studio.telemetryEvents}
        selectedPlanId={studio.selectedPlanId}
        weeklyUploadCount={studio.weeklyUploadCount}
        onClose={() => studio.setActiveDialog(null)}
        onReset={studio.resetDemo}
        onUpdateDraft={studio.setLabDraft}
        onApplyAndReset={() => {
          studio.applyLabDraft();
          studio.resetDemo();
        }}
        onApplyCurrent={studio.applyLabDraft}
        onWeeklyUploadChange={studio.setWeeklyUploadCount}
        onSelectPlan={studio.setSelectedPlanId}
        onProceedConfirm={() => {
          studio.recordEvent("billing_cta_click", studio.selectedPlanId);
          studio.setActiveDialog("confirm");
        }}
        onContinueFree={studio.continueFreeFromPlans}
        onCompleteCheckout={() => {
          studio.recordEvent("simulated_checkout", studio.selectedPlanId);
          studio.setActiveDialog("paid");
        }}
        onBackToPlans={() => studio.setActiveDialog("plan")}
      />
    </>
  );
}
