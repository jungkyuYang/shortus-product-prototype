import { useEffect, useMemo, useReducer, useState } from "react";
import {
  BadgeCheck,
  CircleHelp,
  Clapperboard,
  Coins,
  Film,
  FlaskConical,
  Layers,
  Play,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { download, scenes } from "./film";
import type { PlanId } from "./domain/plans";
import { SCRIPT_PRESETS, type ScriptPreset } from "./domain/presets";
import {
  createInitialRenderState,
  RENDER_STAGES,
  runQualityGate,
  transitionRenderState,
} from "./domain/renderMachine";
import { createEvent, type TelemetryEvent } from "./domain/telemetry";
import type {
  IssueScenario,
  LabDraft,
  Panel,
  Variant,
} from "./types";
import { VideoStage } from "./components/VideoStage";
import { ScriptEditorPanel } from "./components/ScriptEditorPanel";
import { RenderProgressPanel } from "./components/RenderProgressPanel";
import { ExportDecisionPanel } from "./components/ExportDecisionPanel";
import { AppDialogs } from "./components/AppDialogs";
import { ExperimentComparePanel } from "./components/ExperimentComparePanel";

type ViewMode = "before" | "after" | "sideBySide";

function createCompletedExample() {
  return transitionRenderState(
    transitionRenderState(createInitialRenderState(), { type: "START" }),
    { type: "COMPLETE", actualCredits: 5 },
  );
}

export function App() {
  const [state, dispatch] = useReducer(
    transitionRenderState,
    undefined,
    createCompletedExample,
  );
  const [activePresetId, setActivePresetId] = useState(SCRIPT_PRESETS[0].id);
  const [title, setTitle] = useState(SCRIPT_PRESETS[0].title);
  const [body, setBody] = useState(SCRIPT_PRESETS[0].script);
  const [safe, setSafe] = useState(true);
  const [mode, setMode] = useState<Variant>("compare");
  const [viewMode, setViewMode] = useState<ViewMode>("after");
  const [verified, setVerified] = useState(true);
  const [issue, setIssue] = useState<IssueScenario>("none");
  const [draft, setDraft] = useState<LabDraft>({ mode, issue, verified });
  const [panel, setPanel] = useState<Panel>(null);
  const [preview, setPreview] = useState(false);
  const [activePlan, setActivePlan] = useState<PlanId>("creator");
  const [frequency, setFrequency] = useState(3);
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [rating, setRating] = useState(0);
  const [pauseTick, setPauseTick] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const idle = state.status === "idle";
  const ready = state.status === "completed";
  const running = state.status === "rendering";
  const waiting = !idle && !ready;
  const stage = RENDER_STAGES[state.stageIndex];
  const clips = useMemo(() => scenes(body), [body]);
  const canCompare = verified && mode !== "control" && ready;
  const showClean = canCompare && preview;
  const saving = progress !== null;
  const [titleCheck, captionCheck] = runQualityGate(title, safe);

  const log = (event: string, detail = "") =>
    setEvents((old) =>
      [
        createEvent(
          mode === "control" ? "before" : "after",
          event,
          mode + " " + detail,
        ),
        ...old,
      ].slice(0, 50),
    );

  const openPanel = (next: Panel) => {
    if (next) setPauseTick((n) => n + 1);
    setPanel(next);
  };

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      if (state.stageIndex === 2 && !state.retryCount && issue !== "none") {
        dispatch(
          issue === "stall"
            ? { type: "SIMULATE_STALL" }
            : { type: "SIMULATE_FAIL", reason: "장면 연결에 실패했어요." },
        );
        log("render_" + issue);
      } else {
        if (state.stageIndex === 4) {
          log("render_complete_seen", "5 credits");
          setResetTick((n) => n + 1);
        }
        dispatch({ type: "ADVANCE" });
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [state.status, state.stageIndex, state.retryCount, issue]);

  function handleSelectPreset(preset: ScriptPreset) {
    setActivePresetId(preset.id);
    setTitle(preset.title);
    setBody(preset.script);
    log("preset_selected", preset.id);
  }

  function applySettings() {
    setMode(draft.mode);
    setViewMode(draft.mode === "control" ? "before" : "after");
    setIssue(draft.issue);
    setVerified(draft.verified);
    setPreview(false);
    setPanel(null);
  }

  function switchView(next: ViewMode) {
    setViewMode(next);
    if (next === "before") {
      setMode("control");
      setPreview(false);
      log("ab_switch", "A_before");
    } else if (next === "after") {
      setMode("compare");
      log("ab_switch", "B_after");
    } else {
      log("ab_switch", "side_by_side");
    }
  }

  function triggerStallDemo() {
    setViewMode("after");
    setMode("compare");
    setPreview(false);
    setNotice("");
    setPanel(null);
    dispatch({ type: "RESET" });
    dispatch({ type: "START" });
    dispatch({ type: "SIMULATE_STALL" });
    log("render_stall", "1click_demo_0_credit");
  }

  function resetDemo() {
    dispatch({ type: "RESET" });
    setPreview(false);
    setSafe(true);
    setResetTick((n) => n + 1);
    setRating(0);
    setNotice("");
    setPanel(null);
    log("new_demo");
  }

  async function saveFreeVideo() {
    if (saving) return;
    setNotice("");
    setPreview(false);
    setPauseTick((n) => n + 1);
    setProgress(0);
    log("free_export_started");
    try {
      await download(title, clips, safe, setProgress);
      setNotice(
        "다운로드를 요청했어요. 브라우저의 다운로드 목록을 확인하세요.",
      );
      log("free_download_requested");
    } catch {
      setNotice(
        "영상을 저장하지 못했어요. Chrome 또는 Edge에서 다시 시도하세요.",
      );
      log("free_export_error");
    } finally {
      setProgress(null);
    }
  }

  const badgeLabel = idle
    ? "예시 영상"
    : waiting
      ? "편집 미리보기"
      : showClean
        ? "제거 미리보기"
        : "무료 미리보기";

  const heading = idle
    ? "어떤 이야기를 담을까요?"
    : ready
      ? "저장할 영상을 골라 보세요"
      : running
        ? "쇼츠를 만들고 있어요"
        : state.status === "stalled"
          ? "예상보다 오래 걸려요"
          : "제작이 중단됐어요";

  return (
    <>
      <header>
        <div className="head">
          <div className="logo">
            <span>
              <Play size={17} fill="white" />
            </span>
            ShortUs
          </div>
          <div className="beta">프로토타입</div>
          <div className="tools">
            <button
              type="button"
              className="credit"
              onClick={() => openPanel("info")}
            >
              <Coins />
              {state.remainingCredits}
              <span> 크레딧</span>
            </button>
            <button
              type="button"
              className="lab"
              onClick={() => {
                setDraft({ mode, issue, verified });
                openPanel("lab");
              }}
              disabled={saving || waiting}
            >
              <FlaskConical />
              시연 설정
            </button>
          </div>
        </div>
        <nav className="subnav" aria-label="프로토타입 시연 메뉴">
          <div className="subnav-inner">
            <a className="active" aria-current="page" href="./">
              00 · 스튜디오 · 요금 · 정체 복구
            </a>
            <a href="./occlusion-demo/index.html">
              01 · 390px 요금표 가림 검증
            </a>
            <a href="./occlusion-demo/wait.html">
              02 · 1524px 대기 스위치 검증
            </a>
            <a href="./occlusion-demo/evidence.html">03 · 실측 데이터</a>
            <a
              className="repo-link"
              href="https://github.com/jungkyuYang/shortus-product-prototype"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          </div>
        </nav>
      </header>
      <main>
        <div className="project">
          <div>
            <Film />내 작업 <i>/</i> <b>{title || "제목 없음"}</b>
          </div>
          <div className="project-actions">
            {ready && (
              <button
                type="button"
                className="stall-trigger"
                disabled={saving}
                onClick={triggerStallDemo}
              >
                <TriangleAlert size={15} />
                68% 정체·0차감 시연
              </button>
            )}
            {!idle && (
              <button
                type="button"
                disabled={saving}
                onClick={() => openPanel("new")}
              >
                <Plus />새 영상
              </button>
            )}
          </div>
        </div>

        <div className="ab-bar" role="tablist" aria-label="A/B 비교 모드">
          <div className="ab-tabs">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "before"}
              className={viewMode === "before" ? "active before" : ""}
              disabled={saving || waiting}
              onClick={() => switchView("before")}
            >
              <span className="dot" />A · 현재 쇼더스 (Before)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "after"}
              className={viewMode === "after" ? "active after" : ""}
              disabled={saving || waiting}
              onClick={() => switchView("after")}
            >
              <span className="dot" />B · 개선안 (After)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "sideBySide"}
              className={viewMode === "sideBySide" ? "active split" : ""}
              disabled={saving || waiting}
              onClick={() => switchView("sideBySide")}
            >
              A vs B 나란히 비교 · 가드레일
            </button>
          </div>
          <span className="ab-hint">
            {viewMode === "before"
              ? "현재 화면: Creator 8,900원·무료 재제작 조건·품질 검수가 보이지 않습니다."
              : viewMode === "after"
                ? mode === "eta"
                  ? "개선 화면(H7 보류안 단계별 예상 시간 포함): 최소 요금·0차감 재제작 조건·4항목 품질 검수를 통합했습니다."
                  : "개선 화면: 최소 요금·0차감 재제작 조건·4항목 품질 검수를 통합했습니다."
                : "이전/이후 화면 차이, 실험 지표(14일 ITT), 매출 역전 가드레일을 한눈에 비교합니다."}
          </span>
        </div>

        {viewMode === "sideBySide" ? (
          <ExperimentComparePanel
            onOpenPlans={() => {
              setActivePlan("creator");
              openPanel("plan");
              log("plans_open", "from_ab_compare");
            }}
            onTryControlMode={() => switchView("before")}
            onTryCompareMode={() => switchView("after")}
          />
        ) : (
        <section className="studio">
          <VideoStage
            badgeLabel={badgeLabel}
            title={title}
            clips={clips}
            showWatermark={!showClean}
            safe={safe}
            pauseTick={pauseTick}
            resetTick={resetTick}
          />
          <div className="editor">
            <div className={waiting && !running ? "status warning" : "status"}>
              {idle ? (
                <Clapperboard />
              ) : ready ? (
                <BadgeCheck />
              ) : running ? (
                <Layers />
              ) : (
                <TriangleAlert />
              )}
              {idle
                ? "새 프로젝트"
                : ready
                  ? "제작 완료"
                  : running
                    ? stage.label
                    : "확인 필요"}
              <i />
              {ready
                ? "5크레딧 사용"
                : idle
                  ? "50크레딧 보유"
                  : "아직 차감되지 않았어요"}
            </div>
            <h1>{heading}</h1>
            {idle ? (
              <ScriptEditorPanel
                activePresetId={activePresetId}
                title={title}
                body={body}
                titleValid={titleCheck.passed}
                saving={saving}
                onSelectPreset={handleSelectPreset}
                onTitleChange={setTitle}
                onTitleBlur={() => log("title_edit")}
                onBodyChange={setBody}
                onStart={() => {
                  dispatch({ type: "START" });
                  log("render_started");
                }}
              />
            ) : waiting ? (
              <RenderProgressPanel
                state={state}
                stage={stage}
                mode={mode}
                title={title}
                titleValid={titleCheck.passed}
                saving={saving}
                onTitleChange={setTitle}
                onTitleBlur={() => log("wait_title_edit")}
                onRetry={() => {
                  dispatch({ type: "RETRY" });
                  log("render_retry");
                }}
              />
            ) : (
              <ExportDecisionPanel
                mode={mode}
                verified={verified}
                canCompare={canCompare}
                showClean={showClean}
                saving={saving}
                progress={progress}
                notice={notice}
                title={title}
                body={body}
                actualDeducted={state.actualDeducted}
                titleValid={titleCheck.passed}
                safe={safe}
                captionValid={captionCheck.passed}
                rating={rating}
                onSelectFree={() => {
                  setPreview(false);
                  log("preview_free");
                }}
                onSelectClean={() => {
                  setPreview(true);
                  log("preview_without_mark");
                }}
                onOpenPlans={() => {
                  setActivePlan("creator");
                  openPanel("plan");
                  log("plans_open");
                }}
                onSaveFree={saveFreeVideo}
                onTitleChange={setTitle}
                onTitleBlur={() => log("title_edit")}
                onToggleSafe={() => {
                  setSafe((prev) => !prev);
                  log("quality_gate_caption_toggle");
                }}
                onRate={(n) => {
                  setRating(n);
                  if (n > 0) log("rating", String(n));
                }}
                onSwitchToCompare={() => switchView("sideBySide")}
              />
            )}
          </div>
        </section>
        )}
        <footer>
          <span>프로토타입 시연 · 540 × 960 · 무음 WebM</span>
          <button onClick={() => openPanel("info")}>
            <CircleHelp />
            시연 범위와 요금 기준
          </button>
        </footer>
      </main>
      <AppDialogs
        panel={panel}
        ready={ready}
        draft={draft}
        events={events}
        activePlan={activePlan}
        frequency={frequency}
        onClose={() => setPanel(null)}
        onReset={resetDemo}
        onUpdateDraft={setDraft}
        onApplyAndReset={() => {
          applySettings();
          resetDemo();
        }}
        onApplyCurrent={applySettings}
        onFrequencyChange={setFrequency}
        onSelectPlan={setActivePlan}
        onProceedConfirm={() => {
          log("billing_cta_click", activePlan);
          setPanel("confirm");
        }}
        onContinueFree={() => {
          setPreview(false);
          setPanel(null);
        }}
        onCompleteCheckout={() => {
          log("simulated_checkout", activePlan);
          setPanel("paid");
        }}
        onBackToPlans={() => setPanel("plan")}
      />
    </>
  );
}
