import { useEffect, useRef, useState } from "react";
import { Pause, Play, VolumeX } from "lucide-react";
import {
  PREVIEW_DURATION_SECONDS,
  PREVIEW_HEIGHT,
  PREVIEW_WIDTH,
  renderPreviewFrame,
} from "../media/shortPreviewRenderer";

interface VideoStageProps {
  presetId: string;
  focusScene?: number;
  badgeLabel: string;
  title: string;
  sceneCaptions: string[];
  showWatermark: boolean;
  isSafeZoneEnabled: boolean;
  /** Increment to pause playback from parent actions (e.g. opening a modal or saving). */
  pauseTick: number;
  /** Increment to seek back to the default preview frame (2s) and pause. */
  resetTick: number;
}

const DEFAULT_PREVIEW_TIME = 2;

/**
 * Isolates the 60fps requestAnimationFrame playback loop and canvas rendering
 * so scrubbing/playback never re-renders the surrounding App state tree.
 */
export function VideoStage({
  presetId,
  focusScene,
  badgeLabel,
  title,
  sceneCaptions,
  showWatermark,
  isSafeZoneEnabled,
  pauseTick,
  resetTick,
}: VideoStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(DEFAULT_PREVIEW_TIME);

  useEffect(() => {
    if (pauseTick > 0) setPlaying(false);
  }, [pauseTick]);

  useEffect(() => {
    if (resetTick > 0) {
      setPlaying(false);
      setTime(DEFAULT_PREVIEW_TIME);
    }
  }, [resetTick]);

  useEffect(() => {
    if (focusScene !== undefined) {
      setPlaying(false);
      setTime(5.5 * focusScene + 1);
    }
  }, [focusScene]);
  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    renderPreviewFrame(ctx, {
      timeSeconds: time,
      presetId,
      title,
      sceneCaptions,
      showWatermark,
      isSafeZoneEnabled,
    });
  }, [time, presetId, title, sceneCaptions, showWatermark, isSafeZoneEnabled]);

  useEffect(() => {
    if (!playing) return;
    const startedAt = performance.now() - time * 1000;
    let rafId = 0;
    const tick = () => {
      const next = (performance.now() - startedAt) / 1000;
      setTime(Math.min(next, PREVIEW_DURATION_SECONDS));
      if (next >= PREVIEW_DURATION_SECONDS) {
        setPlaying(false);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const togglePlayback = () => {
    if (time >= PREVIEW_DURATION_SECONDS) setTime(0);
    setPlaying((prev) => !prev);
  };

  return (
    <div className="screen">
      <div className="screenbar">
        <span>
          <span className="dot" /> {badgeLabel}
        </span>
        <span>
          9:16 <i /> 00:22
        </span>
      </div>
      <div className="stage">
        <canvas
          aria-label={
            presetId === "ai-qa-loop"
              ? "테크 브리핑 영상"
              : presetId === "shortus-creator"
                ? "크리에이터 편집 예시 영상"
                : "해안 열차 일러스트 영상"
          }
          width={PREVIEW_WIDTH}
          height={PREVIEW_HEIGHT}
          ref={canvasRef}
        />
        <button
          className={"play " + (playing ? "hide" : "")}
          aria-label={playing ? "일시 정지" : "영상 재생"}
          onClick={togglePlayback}
        >
          {playing ? <Pause fill="white" /> : <Play fill="white" />}
        </button>
      </div>
      <div className="controls">
        <button onClick={togglePlayback} aria-label="재생 전환">
          {playing ? <Pause /> : <Play fill="white" />}
        </button>
        <span>0:{String(Math.floor(time)).padStart(2, "0")}</span>
        <input
          type="range"
          min={0}
          max={PREVIEW_DURATION_SECONDS}
          step={0.05}
          value={time}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value));
          }}
          aria-label="재생 위치"
        />
        <span>0:22</span>
        <VolumeX aria-label="무음 시연" />
      </div>
    </div>
  );
}
