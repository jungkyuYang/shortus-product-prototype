import {
  PREVIEW_DURATION_SECONDS,
  PREVIEW_HEIGHT,
  PREVIEW_WIDTH,
  renderPreviewFrame,
} from "./shortPreviewRenderer";

export interface SilentWebmExportParams {
  presetId: string;
  title: string;
  sceneCaptions: string[];
  isSafeZoneEnabled: boolean;
  onProgressPercent: (percent: number) => void;
}

/**
 * Records a 22-second 540x960 silent WebM preview directly in the browser
 * with zero external API calls.
 */
export async function exportSilentPreviewWebm({
  presetId,
  title,
  sceneCaptions,
  isSafeZoneEnabled,
  onProgressPercent,
}: SilentWebmExportParams): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = PREVIEW_WIDTH;
  canvas.height = PREVIEW_HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const stream = canvas.captureStream(30);
  const chunks: Blob[] = [];

  try {
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm",
      videoBitsPerSecond: 2_100_000,
    });
    const recordingCompleted = new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("WebM recording failed"));
    });
    recorder.start();
    const startedAtMs = performance.now();
    while (true) {
      const elapsedSeconds = Math.min(
        PREVIEW_DURATION_SECONDS,
        (performance.now() - startedAtMs) / 1000,
      );
      renderPreviewFrame(ctx, {
        timeSeconds: elapsedSeconds,
        presetId,
        title,
        sceneCaptions,
        showWatermark: true,
        isSafeZoneEnabled,
      });
      onProgressPercent(
        Math.floor((elapsedSeconds / PREVIEW_DURATION_SECONDS) * 100),
      );
      if (elapsedSeconds >= PREVIEW_DURATION_SECONDS) break;
      await new Promise((resolve) => setTimeout(resolve, 32));
    }
    recorder.stop();
    await recordingCompleted;

    const videoBlob = new Blob(chunks, { type: "video/webm" });
    if (!videoBlob.size) throw new Error("Empty WebM output");
    const downloadLink = document.createElement("a");
    downloadLink.href = URL.createObjectURL(videoBlob);
    downloadLink.download = "ShortUs-preview.webm";
    downloadLink.click();
    setTimeout(() => URL.revokeObjectURL(downloadLink.href), 30_000);
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}
