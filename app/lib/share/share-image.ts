import { LEVELS } from "@/lib/fitness";
import type { ShareImageInput } from "./share.types";

const WIDTH = 1080;
const HEIGHT = 1350;
const CENTER = WIDTH / 2;
const FIGURE_SIZE = 400;
const TITLE_SIZE = 112;
const TITLE_WIDTH = 860;

// Gaya dari level-figure.css yang harus ikut ditulis di gambar, karena gambar SVG tidak membaca CSS halaman.
const FIGURE_STYLES = [
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "opacity",
  "transform",
  "transform-origin",
  "transform-box",
];

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

/** Mengubah figur level di halaman jadi gambar, dengan pose diamnya. */
function figureToImage(figure: SVGSVGElement) {
  const copy = figure.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("data-still", "");
  copy.style.position = "absolute";
  figure.after(copy);
  const styles = [copy, ...copy.querySelectorAll<SVGElement>("*")].map((element) => {
    const computed = getComputedStyle(element);
    return { element, css: FIGURE_STYLES.map((name) => `${name}:${computed.getPropertyValue(name)}`).join(";") };
  });
  copy.remove();
  for (const { element, css } of styles) element.setAttribute("style", css);
  copy.setAttribute("width", String(FIGURE_SIZE));
  copy.setAttribute("height", String(FIGURE_SIZE));
  return loadImage(`data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = `${lines[lines.length - 1]} ${word}`.trim();
    if (ctx.measureText(line).width > maxWidth) lines.push(word);
    else lines[lines.length - 1] = line;
  }
  return lines;
}

/** Kartu 1080x1350 (4:5) untuk dibagikan, dengan warna sesuai tampilan terang atau malam yang sedang dipakai. */
export async function createShareImage(input: ShareImageInput) {
  const { figure, eyebrow, title, lines, ladder, footer, fileName } = input;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");

  const { fontFamily } = getComputedStyle(document.body);
  const [figureImage, logo] = await Promise.all([
    figureToImage(figure),
    loadImage("/icon.svg"),
    document.fonts.load(`800 40px ${fontFamily}`),
  ]);

  const root = getComputedStyle(document.documentElement);
  const color = (name: string) => root.getPropertyValue(`--${name}`).trim();
  const levelColor = getComputedStyle(figure).color;
  const softColor = figure.parentElement ? getComputedStyle(figure.parentElement).backgroundColor : color("sunken");

  const box = (x: number, y: number, width: number, height: number, radius: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  };
  const circle = (x: number, y: number, radius: number, fill: string) =>
    box(x - radius, y - radius, radius * 2, radius * 2, radius, fill);
  const text = (value: string, x: number, y: number, size: number, weight: number, fill: string) => {
    ctx.font = `${weight} ${size}px ${fontFamily}`;
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y);
  };

  ctx.fillStyle = color("bg");
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  box(60, 60, WIDTH - 120, HEIGHT - 120, 64, color("surface"));

  // Nama aplikasi
  ctx.textBaseline = "middle";
  ctx.font = `800 44px ${fontFamily}`;
  const brandWidth = 72 + 20 + ctx.measureText("Menjadi Sehat").width;
  ctx.drawImage(logo, CENTER - brandWidth / 2, 124, 72, 72);
  text("Menjadi Sehat", CENTER - brandWidth / 2 + 92, 162, 44, 800, color("brand"));

  // Figur level
  circle(CENTER, 480, 230, softColor);
  ctx.drawImage(figureImage, CENTER - FIGURE_SIZE / 2, 480 - FIGURE_SIZE / 2, FIGURE_SIZE, FIGURE_SIZE);

  // Judul dan keterangan. Judul panjang, misal nama kegiatan kardio, dikecilkan supaya muat.
  ctx.textAlign = "center";
  text(eyebrow, CENTER, 776, 40, 600, color("muted"));
  ctx.font = `800 ${TITLE_SIZE}px ${fontFamily}`;
  const titleSize = TITLE_SIZE * Math.min(1, TITLE_WIDTH / ctx.measureText(title).width);
  text(title, CENTER, 864, titleSize, 800, levelColor);
  ctx.font = `600 38px ${fontFamily}`;
  for (const [i, line] of lines.flatMap((line) => wrapText(ctx, line, 780)).entries()) {
    text(line, CENTER, 970 + i * 54, 38, 600, color("ink"));
  }

  // Tangga level
  for (const { number } of ladder ? LEVELS : []) {
    const x = CENTER + (number - 3) * 104;
    const isReached = number <= (ladder ?? 0);
    circle(x, 1130, 34, isReached ? levelColor : color("sunken"));
    text(String(number), x, 1132, 34, 800, color(isReached ? "on-accent" : "muted"));
  }

  text(footer, CENTER, 1222, 32, 600, color("muted"));

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Gambar gagal dibuat");
  return new File([blob], fileName, { type: "image/png" });
}
