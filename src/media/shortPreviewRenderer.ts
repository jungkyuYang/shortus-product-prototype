/**
 * Deterministic 4-scene coastal railway canvas renderer (540x960, 22s).
 * Separated from WebM recording and React UI so frames are pure & predictable.
 */
export const PREVIEW_WIDTH = 540;
export const PREVIEW_HEIGHT = 960;
export const PREVIEW_DURATION_SECONDS = 22;
const SCENE_DURATION_SECONDS = 5.5;

export interface PreviewFrameParams {
  presetId: string;
  timeSeconds: number;
  title: string;
  sceneCaptions: string[];
  showWatermark: boolean;
  isSafeZoneEnabled: boolean;
}

const SCENE_PALETTES = [
  ["#4665a8", "#ff9468", "#ffdb93", "#e05d46", "#603951", "#1b2039", "#fff3bd"],
  ["#3c97cc", "#92e6df", "#ffefba", "#0e949b", "#175968", "#102e42", "#fff8db"],
  ["#dd5a48", "#ffa74c", "#ffda8b", "#be5d49", "#663143", "#231f38", "#fff8c2"],
  ["#0c1746", "#354d8b", "#cb89a7", "#334772", "#262a51", "#0a1533", "#ffecda"],
] as const;

const SUN_X_BY_SCENE = [346, 142, 282, 392] as const;
const SUN_Y_BY_SCENE = [446, 354, 488, 331] as const;
const HEADLAND_WIDTH_BY_LAYER = [380, 242, 208, 126] as const;

const backdropCache: HTMLCanvasElement[] = [];

function seededNoise(seed: number): number {
  const value = Math.sin(seed * 212.12) * 34932;
  return value - Math.floor(value);
}

function buildSceneBackdrop(sceneIndex: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = PREVIEW_WIDTH;
  canvas.height = PREVIEW_HEIGHT;
  const ctx = canvas.getContext("2d")!;
  const palette = SCENE_PALETTES[sceneIndex];

  const skyGradient = ctx.createLinearGradient(0, 0, 0, 560);
  skyGradient.addColorStop(0, palette[0]);
  skyGradient.addColorStop(0.65, palette[1]);
  skyGradient.addColorStop(1, palette[2]);
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);

  const isNightScene = sceneIndex === 3;
  for (let i = 0; i < (isNightScene ? 136 : 34); i++) {
    const y = seededNoise(i + 11) * 400;
    ctx.fillStyle = isNightScene ? "#ffffffa0" : "#ffead42d";
    ctx.fillRect(
      seededNoise(i + 44) * 650 - 140,
      y,
      isNightScene ? 2 : 80 + seededNoise(i) * 176,
      isNightScene ? 2 : seededNoise(i + 6) * 5,
    );
  }

  const seaGradient = ctx.createLinearGradient(0, 530, 0, 900);
  seaGradient.addColorStop(0, palette[2]);
  seaGradient.addColorStop(0.15, palette[3]);
  seaGradient.addColorStop(1, palette[5]);
  ctx.fillStyle = seaGradient;
  ctx.fillRect(0, 530, PREVIEW_WIDTH, 430);

  const imageData = ctx.getImageData(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);
  for (let i = 0; i < imageData.data.length; i += 4) {
    const grain = 14 * (seededNoise(i) - 0.5);
    for (let channel = 0; channel < 3; channel++) {
      imageData.data[i + channel] += grain;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function drawRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  fontSizePx: number,
  fontWeight = 800,
): void {
  ctx.font = `${fontWeight} ${fontSizePx}px Pretendard, "Malgun Gothic", sans-serif`;
  ctx.fillText(line, x, y, 452);
}

export function renderPreviewFrame(
  ctx: CanvasRenderingContext2D,
  params: PreviewFrameParams,
): void {
  const {
    timeSeconds,
    title,
    sceneCaptions,
    showWatermark,
    isSafeZoneEnabled,
  } = params;

  const sceneIndex = Math.min(
    3,
    Math.floor(timeSeconds / SCENE_DURATION_SECONDS),
  );
  const sceneElapsed = timeSeconds - SCENE_DURATION_SECONDS * sceneIndex;
  const palette = SCENE_PALETTES[sceneIndex];
  const sunX = SUN_X_BY_SCENE[sceneIndex];
  const sunY = SUN_Y_BY_SCENE[sceneIndex] - sceneElapsed * 4;

  ctx.save();
  if (params.presetId !== "east-coast-train") {
    drawBriefing(
      ctx,
      params.presetId === "ai-qa-loop",
      sceneIndex,
      sceneElapsed,
    );
  } else {
    ctx.drawImage(
      (backdropCache[sceneIndex] ??= buildSceneBackdrop(sceneIndex)),
      0,
      0,
    );

    // Sun / Moon clipped above horizon
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, PREVIEW_WIDTH, 530);
    ctx.clip();
    ctx.shadowColor = palette[2];
    ctx.shadowBlur = 52;
    drawCircle(ctx, sunX, sunY, sceneIndex === 3 ? 47 : 104, palette[6]);
    ctx.restore();

    // Shimmering ocean reflections
    for (let i = 0; i < 380; i++) {
      const depth = seededNoise(i + 12);
      const y = 531 + depth * 290;
      const x =
        sunX +
        (seededNoise(i * 53) - 0.5) * (190 - 90 * depth) +
        Math.sin(i + sceneElapsed * 2) * 12;
      drawRect(ctx, x, y, seededNoise(i) * 35, 1 + depth * 3, "#fff4cd73");
      drawRect(
        ctx,
        seededNoise(i + 6) * PREVIEW_WIDTH -
          14 +
          Math.sin(i * 11 + sceneElapsed) * 16,
        y,
        seededNoise(i + 77) * 56,
        1 + depth,
        "#fffcec38",
      );
    }

    // Layered coastal headlands
    for (let layer = 0; layer < 4; layer++) {
      const isRightSide = layer % 2 === 1;
      ctx.save();
      ctx.globalAlpha = 0.24 + layer * 0.18;
      if (isRightSide) {
        ctx.translate(PREVIEW_WIDTH, 0);
        ctx.scale(-1, 1);
      }
      ctx.fillStyle = layer < 2 ? palette[4] : palette[5];
      ctx.beginPath();
      const spanX =
        HEADLAND_WIDTH_BY_LAYER[layer] + sceneIndex * 11 - sceneElapsed * 2;
      const baseY = 534 + layer * 17;
      ctx.moveTo(-2, baseY);
      for (let x = -2; x <= spanX; x += 3) {
        const ridgeHeight =
          (1 - x / spanX) *
          (145 +
            45 * Math.cos(layer + sceneIndex + x * 0.032) +
            15 * Math.sin(x * 0.082 + sceneElapsed * 0.23) +
            6 * seededNoise(x));
        ctx.lineTo(x, baseY - ridgeHeight);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Lighthouse on far headland
    const lighthouseX = 457 - sceneElapsed * 2;
    const lighthouseY = 476 + sceneIndex * 2;
    drawRect(ctx, lighthouseX, lighthouseY, 15, 60, palette[5]);
    drawRect(ctx, lighthouseX - 4, lighthouseY, 23, 6, palette[5]);
    drawRect(ctx, lighthouseX, lighthouseY - 13, 15, 13, palette[5]);
    drawRect(ctx, lighthouseX + 3, lighthouseY - 10, 9, 7, palette[6]);
    drawRect(ctx, lighthouseX - 3, lighthouseY - 17, 21, 5, palette[5]);

    // Seabirds
    for (let i = 0; i < 5; i++) {
      const x = 35 + i * 58 + sceneElapsed * (13 + i);
      const y = 372 + 37 * Math.sin(i * 1.9) - 5 * sceneElapsed;
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 5);
      ctx.quadraticCurveTo(
        x - 5,
        y - 6 + 4 * Math.cos(4 * sceneElapsed + i),
        x,
        y,
      );
      ctx.quadraticCurveTo(x + 5, y - 7, x + 13, y - 5);
      ctx.strokeStyle = palette[5];
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Coastal railway viaduct & passing train carriages
    drawRect(ctx, 0, 732, PREVIEW_WIDTH, 14, palette[5]);
    for (let pillar = 0; pillar < 6; pillar++) {
      drawRect(ctx, pillar * 106 - 20, 746, 19, 160, palette[5]);
    }
    ctx.save();
    ctx.translate(PREVIEW_WIDTH - sceneElapsed * 208, 646);
    for (let car = 0; car < 3; car++) {
      const carX = car * 250;
      drawRect(ctx, carX, 0, 246, 75, "#f0e1c4");
      drawRect(ctx, carX + 5, -5, 235, 6, "#555368");
      drawRect(
        ctx,
        carX,
        52,
        246,
        15,
        sceneIndex === 1 ? "#007580" : "#d74b35",
      );
      drawRect(ctx, carX, 69, 246, 6, palette[5]);
      for (let win = 0; win < 9; win++) {
        drawRect(ctx, carX + 9 + win * 26, 12, 19, 29, palette[5]);
        drawRect(
          ctx,
          carX + 10 + win * 26,
          14,
          17,
          15,
          win % 4 === 1 ? palette[4] : "#ffca72",
        );
      }
      for (const wheelOffset of [25, 204]) {
        drawCircle(ctx, carX + wheelOffset, 79, 8, palette[5]);
      }
    }
    ctx.restore();

    // Parallax overhead power poles
    for (let pole = 0; pole < 3; pole++) {
      const x = ((pole * 355 + sceneElapsed * 32) % 1065) - 135;
      drawRect(ctx, x, 559, 6, 181, palette[5]);
      drawRect(ctx, x - 10, 576, 39, 4, palette[5]);
    }
    drawRect(ctx, 0, 580, PREVIEW_WIDTH, 2, palette[5]);
    drawRect(ctx, 0, 591, PREVIEW_WIDTH, 1, palette[5]);

    // Foreground foliage vignette
    const bottomShade = ctx.createLinearGradient(0, 730, 0, 890);
    bottomShade.addColorStop(0, "#11173000");
    bottomShade.addColorStop(1, palette[5]);
    ctx.fillStyle = bottomShade;
    ctx.fillRect(0, 730, PREVIEW_WIDTH, 230);
    for (let i = 0; i < 75; i++) {
      const x = ((i * 24 + sceneElapsed * 56) % 670) - 66;
      drawCircle(
        ctx,
        x,
        879 + 32 * Math.sin(i * 0.5),
        30 + seededNoise(i) * 40,
        palette[5],
      );
    }
  }
  // Title & scene counter overlay
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  drawText(
    ctx,
    (params.presetId === "ai-qa-loop"
      ? "Q A    L A B"
      : params.presetId === "shortus-creator"
        ? "C U T    S T U D I O"
        : "E A S T    C O A S T") +
      "     /     0 " +
      (sceneIndex + 1),
    270,
    151,
    17,
    700,
  );
  const normalizedTitle = title.trim() || "제목 없음";
  const titleChars = Array.from(normalizedTitle);
  const mid = Math.ceil(titleChars.length / 2);
  const spaces = titleChars
    .map((ch, i) => (ch === " " ? i : -1))
    .filter((i) => i > 0 && Math.abs(i - mid) < 4);
  const lineSplitIndex =
    titleChars.length < 11
      ? titleChars.length
      : (spaces.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0] ??
        mid);
  ctx.shadowColor = "#11233b60";
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 3;
  drawText(
    ctx,
    titleChars.slice(0, lineSplitIndex).join(""),
    270,
    234,
    61,
    900,
  );
  if (titleChars.length > lineSplitIndex) {
    drawText(
      ctx,
      titleChars.slice(lineSplitIndex).join("").trim(),
      270,
      302,
      61,
      900,
    );
  }
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Subtitle pill (respects YouTube/TikTok Safe-Zone toggle)
  const caption = sceneCaptions[sceneIndex] ?? "";
  const captionBaselineY = isSafeZoneEnabled ? 808 : 902;
  if (caption) {
    ctx.font = "bold 28px Pretendard, sans-serif";
    const boxWidth = Math.min(492, ctx.measureText(caption).width + 37);
    drawRect(
      ctx,
      (PREVIEW_WIDTH - boxWidth) / 2,
      captionBaselineY - 35,
      boxWidth,
      50,
      "#111b30c4",
    );
    ctx.fillStyle = "white";
    drawText(ctx, caption, 270, captionBaselineY, 28, 700);
  }

  // Watermark badge
  if (showWatermark) {
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffffffec";
    drawText(ctx, "▶ ShortUs", 510, 916, 25);
  }
  ctx.restore();
}

function drawBriefing(
  c: CanvasRenderingContext2D,
  tech: boolean,
  idx: number,
  t: number,
) {
  const gradient = c.createLinearGradient(0, 0, 390, 960);
  gradient.addColorStop(0, tech ? "#173356" : "#702449");
  gradient.addColorStop(0.62, tech ? "#11253b" : "#37203f");
  gradient.addColorStop(1, "#101429");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 540, 960);
  const accent = tech ? "#74f4cc" : "#ffb777";
  for (let i = 0; i < 150; i++)
    drawCircle(
      c,
      25 + (i % 10) * 54,
      330 + Math.floor(i / 10) * 32,
      1.4,
      "#ffffff2c",
    );
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  c.save();
  c.translate(0, 5 * Math.sin(t * 1.6));
  const labels = tech
    ? ["CHECK THE OUTPUT", "SET EXPECTATIONS", "VERIFY DATA", "TEST FAILURE"]
    : ["OPENING", "PROGRESS", "EDIT TITLE", "COMPARE"];
  box(48, 350, 444, 362, 28, "#040b1e65");
  box(48, 340, 444, 356, 28, tech ? "#1d4262" : "#663d61");
  box(52, 344, 436, 348, 25, "#10182a");
  for (let i = 0; i < 3; i++)
    drawCircle(c, 82 + 22 * i, 378, 6, ["#ff817a", "#ffd086", "#6bdcbb"][i]);
  c.textAlign = "right";
  c.fillStyle = accent;
  drawText(c, labels[idx], 454, 384, 16);
  if (tech) {
    const tests = ["INPUT", "ASSERT", "FETCH", "REPLAY"];
    for (let i = 0; i < 4; i++) {
      const y = 418 + i * 58;
      box(80, y, 380, 46, 10, i === idx ? "#214657" : "#19273e");
      c.fillStyle = i <= idx ? accent : "#8391ad";
      c.textAlign = "left";
      drawText(c, tests[i], 100, y + 30, 17);
      box(206, y + 19, 162, 8, 4, "#39495d");
      box(
        206,
        y + 19,
        i < idx ? 162 : i === idx ? Math.min(162, 35 + t * 35) : 8,
        8,
        4,
        accent,
      );
      c.fillStyle = accent;
      drawText(
        c,
        i < idx || (i === idx && t > 3.7) ? "✓" : i === idx ? "…" : "·",
        410,
        y + 32,
        21,
      );
    }
  } else {
    box(81, 410, 378, 139, 14, "#372642");
    for (let i = 0; i < 41; i++) {
      const h =
        12 +
        Math.abs(Math.sin(i * 0.43 + t * 3)) *
          65 *
          (1 - (0.6 * Math.abs(i - 20)) / 20);
      box(
        106 + 8 * i,
        480 - h / 2,
        5,
        h,
        2,
        i / 41 < (idx + t / 5.5) / 4 ? accent : "#a0658d",
      );
    }
    for (let j = 0; j < 4; j++) {
      box(81 + 96 * j, 568, 90, 62, 8, j === idx ? accent : "#473255");
      c.fillStyle = j === idx ? "#351b38" : "#eed9ff";
      c.textAlign = "center";
      drawText(c, "0" + (j + 1), 126 + 96 * j, 607, 22);
    }
    drawRect(c, 81 + (idx + t / 5.5) * 96, 556, 3, 96, "white");
  }
  c.restore();
}
