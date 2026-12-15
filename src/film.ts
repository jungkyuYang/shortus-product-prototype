// Original four-scene motion poster. Deterministic at any point on the timeline.
type C = CanvasRenderingContext2D;
const palettes = [
  ["#4665a8", "#ff9468", "#ffdb93", "#e05d46", "#603951", "#1b2039", "#fff3bd"],
  ["#3c97cc", "#92e6df", "#ffefba", "#0e949b", "#175968", "#102e42", "#fff8db"],
  ["#dd5a48", "#ffa74c", "#ffda8b", "#be5d49", "#663143", "#231f38", "#fff8c2"],
  ["#0c1746", "#354d8b", "#cb89a7", "#334772", "#262a51", "#0a1533", "#ffecda"],
];
const random = (i: number) => {
  const n = Math.sin(i * 212.12) * 34932;
  return n - Math.floor(n);
};
function backdrop(p: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 540;
  canvas.height = 960;
  const g = canvas.getContext("2d")!,
    c = palettes[p];
  const sky = g.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, c[0]);
  sky.addColorStop(0.65, c[1]);
  sky.addColorStop(1, c[2]);
  g.fillStyle = sky;
  g.fillRect(0, 0, 540, 960);
  for (let i = 0; i < (p === 3 ? 136 : 34); i++) {
    const y = random(i + 11) * 400;
    g.fillStyle = p === 3 ? "#ffffffa0" : "#ffead42d";
    g.fillRect(
      random(i + 44) * 650 - 140,
      y,
      p === 3 ? 2 : 80 + random(i) * 176,
      p === 3 ? 2 : random(i + 6) * 5,
    );
  }
  const sea = g.createLinearGradient(0, 530, 0, 900);
  sea.addColorStop(0, c[2]);
  sea.addColorStop(0.15, c[3]);
  sea.addColorStop(1, c[5]);
  g.fillStyle = sea;
  g.fillRect(0, 530, 540, 430);
  const pixels = g.getImageData(0, 0, 540, 960);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const n = 14 * (random(i) - 0.5);
    for (let j = 0; j < 3; j++) pixels.data[i + j] += n;
  }
  g.putImageData(pixels, 0, 0);
  return canvas;
}
const backs: HTMLCanvasElement[] = [];
function text(
  g: C,
  line: string,
  x: number,
  y: number,
  font: number,
  weight = 800,
) {
  g.font = weight + " " + font + 'px Pretendard, "Malgun Gothic",sans-serif';
  g.fillText(line, x, y, 452);
}
export function frame(
  g: C,
  t: number,
  title: string,
  captions: string[],
  mark: boolean,
  safe: boolean,
) {
  const p = Math.min(3, Math.floor(t / 5.5)),
    u = t - 5.5 * p,
    c = palettes[p],
    sunX = [346, 142, 282, 392][p],
    sunY = [446, 354, 488, 331][p] - u * 4;
  g.save();
  g.drawImage((backs[p] ??= backdrop(p)), 0, 0);
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function circle(x: number, y: number, r: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.save();
  g.beginPath();
  g.rect(0, 0, 540, 530);
  g.clip();
  g.shadowColor = c[2];
  g.shadowBlur = 52;
  circle(sunX, sunY, p === 3 ? 47 : 104, c[6]);
  g.restore();
  for (let i = 0; i < 380; i++) {
    const q = random(i + 12),
      y = 531 + q * 290;
    const x =
      sunX + (random(i * 53) - 0.5) * (190 - 90 * q) + Math.sin(i + u * 2) * 12;
    rect(x, y, random(i) * 35, 1 + q * 3, "#fff4cd73");
    rect(
      random(i + 6) * 540 - 14 + Math.sin(i * 11 + u) * 16,
      y,
      random(i + 77) * 56,
      1 + q,
      "#fffcec38",
    );
  }
  for (let layer = 0; layer < 4; layer++) {
    const right = layer % 2;
    g.save();
    g.globalAlpha = 0.24 + layer * 0.18;
    if (right) {
      g.translate(540, 0);
      g.scale(-1, 1);
    }
    g.fillStyle = layer < 2 ? c[4] : c[5];
    g.beginPath();
    const end = [380, 242, 208, 126][layer] + p * 11 - u * 2;
    const base = 534 + layer * 17;
    g.moveTo(-2, base);
    for (let x = -2; x <= end; x += 3) {
      const h =
        (1 - x / end) *
        (145 +
          45 * Math.cos(layer + p + x * 0.032) +
          15 * Math.sin(x * 0.082 + u * 0.23) +
          6 * random(x));
      g.lineTo(x, base - h);
    }
    g.closePath();
    g.fill();
    g.restore();
  }
  // Lighthouse on the far headland
  const lx = 457 - u * 2,
    ly = 476 + p * 2;
  rect(lx, ly, 15, 60, c[5]);
  rect(lx - 4, ly, 23, 6, c[5]);
  rect(lx, ly - 13, 15, 13, c[5]);
  rect(lx + 3, ly - 10, 9, 7, c[6]);
  rect(lx - 3, ly - 17, 21, 5, c[5]);
  for (let i = 0; i < 5; i++) {
    const x = 35 + i * 58 + u * (13 + i),
      y = 372 + 37 * Math.sin(i * 1.9) - 5 * u;
    g.beginPath();
    g.moveTo(x - 11, y - 5);
    g.quadraticCurveTo(x - 5, y - 6 + 4 * Math.cos(4 * u + i), x, y);
    g.quadraticCurveTo(x + 5, y - 7, x + 13, y - 5);
    g.strokeStyle = c[5];
    g.lineWidth = 2.6;
    g.stroke();
  }
  // A coastal railway, two carriages and parallax poles
  rect(0, 732, 540, 14, c[5]);
  for (let k = 0; k < 6; k++) rect(k * 106 - 20, 746, 19, 160, c[5]);
  g.save();
  g.translate(540 - u * 208, 646);
  for (let j = 0; j < 3; j++) {
    const x = j * 250;
    rect(x, 0, 246, 75, "#f0e1c4");
    rect(x + 5, -5, 235, 6, "#555368");
    rect(x, 52, 246, 15, p === 1 ? "#007580" : "#d74b35");
    rect(x, 69, 246, 6, c[5]);
    for (let k = 0; k < 9; k++) {
      rect(x + 9 + k * 26, 12, 19, 29, c[5]);
      rect(x + 10 + k * 26, 14, 17, 15, k % 4 === 1 ? c[4] : "#ffca72");
    }
    for (const dx of [25, 204]) circle(x + dx, 79, 8, c[5]);
  }
  g.restore();
  for (let j = 0; j < 3; j++) {
    const x = ((j * 355 + u * 32) % 1065) - 135;
    rect(x, 559, 6, 181, c[5]);
    rect(x - 10, 576, 39, 4, c[5]);
  }
  rect(0, 580, 540, 2, c[5]);
  rect(0, 591, 540, 1, c[5]);
  const shade = g.createLinearGradient(0, 730, 0, 890);
  shade.addColorStop(0, "#11173000");
  shade.addColorStop(1, c[5]);
  g.fillStyle = shade;
  g.fillRect(0, 730, 540, 230);
  for (let i = 0; i < 75; i++) {
    const x = ((i * 24 + u * 56) % 670) - 66;
    circle(x, 879 + 32 * Math.sin(i * 0.5), 30 + random(i) * 40, c[5]);
  }
  g.textAlign = "center";
  g.fillStyle = "#fff";
  text(g, "E A S T    C O A S T     /     0 " + (p + 1), 270, 151, 17, 700);
  const first = title.trim() || "제목 없음";
  const words = Array.from(first);
  const cut = words.length < 11 ? words.length : Math.ceil(words.length / 2);
  g.shadowColor = "#11233b60";
  g.shadowBlur = 9;
  g.shadowOffsetY = 3;
  text(g, words.slice(0, cut).join(""), 270, 234, 61, 900);
  if (words.length > cut) text(g, words.slice(cut).join(""), 270, 302, 61, 900);
  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
  const cap = captions[p] ?? "";
  const y = safe ? 808 : 902;
  if (cap) {
    g.font = "bold 28px Pretendard, sans-serif";
    const w = Math.min(492, g.measureText(cap).width + 37);
    rect((540 - w) / 2, y - 35, w, 50, "#111b30c4");
    g.fillStyle = "white";
    text(g, cap, 270, y, 28, 700);
  }
  if (mark) {
    g.textAlign = "right";
    g.fillStyle = "#ffffffec";
    text(g, "▶ ShortUs", 510, 916, 25);
  }
  g.restore();
}
export function scenes(s: string) {
  const parts = s
    .split(/[.!?。\n]+/)
    .map((v) => v.trim())
    .filter(Boolean);
  return Array.from({ length: 4 }, (_, i) => {
    const chars = Array.from(parts[i] || "");
    return chars.slice(0, 23).join("") + (chars.length > 23 ? "…" : "");
  });
}
export async function download(
  title: string,
  caps: string[],
  safe: boolean,
  onProgress: (percent: number) => void,
) {
  const el = document.createElement("canvas");
  el.width = 540;
  el.height = 960;
  const ctx = el.getContext("2d")!;
  const stream = el.captureStream(30);
  const chunks: Blob[] = [];
  try {
    const recorder = new MediaRecorder(stream, {
      mimeType: "video/webm",
      videoBitsPerSecond: 2100000,
    });
    const ready = new Promise<void>((resolve, reject) => {
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("record"));
    });
    recorder.start();
    const start = performance.now();
    while (true) {
      const t = Math.min(22, (performance.now() - start) / 1000);
      frame(ctx, t, title, caps, true, safe);
      onProgress(Math.floor((t / 22) * 100));
      if (t >= 22) break;
      await new Promise((r) => setTimeout(r, 32));
    }
    recorder.stop();
    await ready;
    const blob = new Blob(chunks, { type: "video/webm" });
    if (!blob.size) throw Error("empty");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ShortUs-preview.webm";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}
