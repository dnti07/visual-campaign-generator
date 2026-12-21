// The editor and export share this one canvas at the exact target resolution.
export const sizes = [
  { label: "Poster", width: 1080, height: 1350 },
  { label: "Square", width: 1080, height: 1080 },
  { label: "Story", width: 1080, height: 1920 },
  { label: "Banner", width: 1920, height: 1080 },
];
export const themes = [
  {
    name: "Vermilion",
    colors: ["#270911", "#aa1726", "#ff4118", "#ffb16d", "#fff4d8"],
  },
  {
    name: "Lapis",
    colors: ["#030f38", "#123594", "#356eff", "#a2ffff", "#f1f8ff"],
  },
  {
    name: "Olive",
    colors: ["#0c2117", "#235b35", "#91a536", "#ffff89", "#ffffeb"],
  },
  {
    name: "Iris",
    colors: ["#170c2c", "#5b2575", "#bf65d5", "#ffd1c8", "#fff6ef"],
  },
  {
    name: "Graphite",
    colors: ["#0f0f11", "#2e3035", "#a1a5ab", "#eeeeef", "#ffffff"],
  },
];
export type Artwork = {
  brand: string;
  title: string;
  sub: string;
  foot: string;
  theme: number;
  motif: number;
  size: number;
  phase: number;
  zoom: number;
};
export const initial: Artwork = {
  brand: "MAISON FORME",
  title: "Silk in Motion",
  sub: "A study of light and movement",
  foot: "AUTUMN COLLECTION     /     EDITION 01",
  theme: 0,
  motif: 0,
  size: 0,
  phase: 44,
  zoom: 100,
};
export const motifs = ["Silk", "Eclipse", "Relief"];
type Context = CanvasRenderingContext2D;

function ribbons(
  ctx: Context,
  w: number,
  h: number,
  p: string[],
  angle: number,
) {
  ctx.save();
  ctx.translate(w * 0.5, h * 0.59);
  ctx.rotate((angle - 60) / 130);
  ctx.scale(w, h);
  for (let n = 0; n < 230; n++) {
    const t = n / 230;
    const g = ctx.createLinearGradient(-0.48, 0, 0.5, 0);
    [p[1], p[2], p[3], p[0], p[2], p[3], p[1]].forEach((c, j) =>
      g.addColorStop(j / 6, c),
    );
    ctx.lineWidth = 0.0032;
    ctx.strokeStyle = g;
    ctx.beginPath();
    ctx.moveTo(-0.85, 0.08 - Math.sin(t * 3) * 0.2);
    ctx.bezierCurveTo(
      -0.25,
      -0.67 + t * 0.57,
      0.08,
      0.68 - t * 0.51,
      0.37,
      -0.1 - t * 0.16,
    );
    ctx.bezierCurveTo(0.59, -0.6 + t * 0.6, 0.6, 0.12, 0.79, 0.26);
    ctx.stroke();
    ctx.lineWidth = 0.0015;
    ctx.strokeStyle =
      "rgba(38,8,18," + (0.16 + 0.39 * (1 + Math.cos(t * 17)) * 0.5) + ")";
    ctx.stroke();
  }
  ctx.restore();
}

function eclipse(
  ctx: Context,
  w: number,
  h: number,
  p: string[],
  angle: number,
) {
  ctx.save();
  ctx.translate(w * 0.54, h * 0.58);
  const r = Math.min(w, h) * 0.33;
  const g = ctx.createRadialGradient(-r * 0.46, -r * 0.55, 10, 0, 0, r);
  g.addColorStop(0, p[4]);
  g.addColorStop(0.43, p[3]);
  g.addColorStop(0.86, p[2]);
  g.addColorStop(1, p[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate((angle - 47) / 85);
  for (let i = 0; i < 23; i++) {
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = i % 4 ? p[3] : p[4];
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.64, r * (0.12 + i * 0.017), 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function relief(
  ctx: Context,
  w: number,
  h: number,
  p: string[],
  angle: number,
) {
  ctx.save();
  ctx.translate(w * 0.5, h * 0.61);
  const r = Math.min(w, h) * 0.29;
  for (let i = 0; i < 76; i++) {
    ctx.rotate(0.004 + angle / 4000);
    const a = i / 76;
    const gradient = ctx.createLinearGradient(-r, 0, r, 0);
    gradient.addColorStop(0, p[1]);
    gradient.addColorStop(0.4, p[3]);
    gradient.addColorStop(1, p[2]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    for (let j = 0; j <= 200; j++) {
      const t = (j / 200) * Math.PI * 2;
      const radius =
        r *
        (1.35 - a) *
        (0.92 + 0.2 * Math.sin(4 * t + 0.6) + 0.1 * Math.sin(2 * t));
      ctx.lineTo(radius * Math.cos(t), radius * Math.sin(t));
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function text(
  ctx: Context,
  value: string,
  x: number,
  y: number,
  width: number,
  size: number,
  family: string,
) {
  if (!value.trim()) return;
  ctx.font = size + "px " + family;
  const desired = Math.min(
    size,
    (size * width) / Math.max(1, ctx.measureText(value).width),
  );
  ctx.font = desired + "px " + family;
  ctx.fillText(value, x, y, width);
}

export function draw(
  canvas: HTMLCanvasElement,
  art: Artwork,
  image: HTMLImageElement | null,
) {
  const ctx = canvas.getContext("2d")!;
  const { width: w, height: h } = sizes[art.size];
  canvas.width = w;
  canvas.height = h;
  const p = themes[art.theme].colors;
  const m = Math.min(w, h);
  const g = ctx.createLinearGradient(w * 0.8, 0, w * 0.25, h);
  g.addColorStop(0, p[0]);
  g.addColorStop(0.54, p[1]);
  g.addColorStop(1, p[0]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (image) {
    const scale =
      (Math.max(w / image.naturalWidth, h / image.naturalHeight) * art.zoom) /
      100;
    const iw = image.naturalWidth * scale,
      ih = image.naturalHeight * scale;
    ctx.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih);
    const overlay = ctx.createLinearGradient(0, 0, 0, h);
    overlay.addColorStop(0, "#000000b3");
    overlay.addColorStop(0.5, "#0000000a");
    overlay.addColorStop(1, "#000000b3");
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, w, h);
  } else [ribbons, eclipse, relief][art.motif](ctx, w, h, p, art.phase);
  ctx.fillStyle = p[4];
  ctx.strokeStyle = p[4];
  ctx.lineWidth = 2;
  ctx.textAlign = "center";
  const edge = 0.065 * m;
  ctx.strokeRect(edge * 0.55, edge * 0.55, w - edge * 1.1, h - edge * 1.1);
  ctx.letterSpacing = m * 0.005 + "px";
  text(
    ctx,
    art.brand.toUpperCase(),
    w / 2,
    h * 0.098,
    w - edge * 2,
    m * 0.025,
    "Inter, sans-serif",
  );
  ctx.letterSpacing = "0px";
  ctx.save();
  ctx.shadowBlur = 18;
  ctx.shadowColor = "#140a122e";
  text(
    ctx,
    art.title,
    w / 2,
    h * 0.278,
    w - edge * 2,
    m * 0.174,
    "Instrument, Georgia, serif",
  );
  ctx.restore();
  text(
    ctx,
    art.sub,
    w / 2,
    h * 0.86,
    w - edge * 2,
    m * 0.044,
    "Instrument, Georgia, serif",
  );
  ctx.letterSpacing = m * 0.003 + "px";
  text(
    ctx,
    art.foot.toUpperCase(),
    w / 2,
    h * 0.931,
    w - edge * 2,
    m * 0.021,
    "Plex, monospace",
  );
}
