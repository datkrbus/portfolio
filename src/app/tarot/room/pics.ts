import type { Lang } from "../settings";
import { cardContent } from "../decks";
import type { Draw } from "../draw";
import { SERIF_VI } from "./paint";

type Ctx = CanvasRenderingContext2D;

export const FACE_W = 448;
export const FACE_H = 768;
export const NAME_FONT = (px: number) => `700 ${px}px system-ui, sans-serif`;

/** Ngắt tên thành nhiều dòng vừa bề ngang cho trước. */
function wrap(c: Ctx, text: string, max: number) {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && c.measureText(`${last} ${word}`).width <= max)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Vẽ mặt trước một lá vào khung FACE_W × FACE_H, tính từ gốc toạ độ hiện tại. */
export function drawFace(
  c: Ctx,
  d: Pick<Draw, "deck" | "card" | "reversed">,
  lang: Lang,
  img: Pic | null,
) {
  const [w, h] = [FACE_W, FACE_H];
  c.save();
  if (d.reversed) {
    c.translate(w, h);
    c.rotate(Math.PI);
  }
  c.fillStyle = d.deck === "marseille" ? "#f3eee4" : "#efe6cf";
  c.fillRect(0, 0, w, h);
  const name = cardContent(d.deck, d.card).name[lang];
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (img) {
    const { width: iw, height: ih } = img;
    // Lá Marseille hẹp hơn: hiện trọn lá để không cắt mất số và tên in trên bài.
    const fit = d.deck === "marseille" ? Math.min : Math.max;
    const k = fit(w / iw, h / ih);
    c.drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
    if (d.deck === "office") {
      // Tranh bộ này chừa dải trống ở đáy, vì tên lá đổi theo ngôn ngữ. Tên dài thì
      // thu chữ lại cho vừa một dòng.
      c.font = NAME_FONT(34);
      const long = c.measureText(name).width / (w * 0.9);
      c.font = NAME_FONT(34 / Math.max(1, long));
      c.fillStyle = "#1d2340";
      c.fillText(name, w / 2, h * 0.93);
    }
  } else {
    c.strokeStyle = "rgb(90 60 25 / 45%)";
    c.lineWidth = 3;
    c.strokeRect(22, 22, w - 44, h - 44);
    c.fillStyle = "#3b2d17";
    c.font = `600 40px ${SERIF_VI}`;
    const lines = wrap(c, name, w * 0.76);
    lines.forEach((l, i) =>
      c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 50),
    );
  }
  // Viền giấy mảnh quanh lá.
  c.strokeStyle = "rgb(90 60 25 / 40%)";
  c.lineWidth = 3;
  c.strokeRect(1.5, 1.5, w - 3, h - 3);
  c.restore();
}

export type Pic = ImageBitmap | HTMLImageElement;

/** Trả lại ngay bộ nhớ của tranh đã dùng xong hoặc không cần nữa. */
export const free = (pic: Pic | null) => {
  if (pic instanceof ImageBitmap) pic.close();
};

const files = new Map<string, Promise<Blob | HTMLImageElement>>();

/** Tải trước file tranh, để lát nữa cần là có ngay. */
function preload(url: string) {
  let file = files.get(url);
  if (!file) {
    file = url.endsWith(".svg") ? loadTag(url) : loadBlob(url);
    // Mất mạng thì lần sau thử lại.
    file.catch(() => files.delete(url));
    files.set(url, file);
  }
  return file;
}

/**
 * Tải tranh của một lá và dựng thành điểm ảnh sẵn ở luồng nền, để lúc tô lên mặt
 * bài không khựng. Tranh vector thì trình duyệt chỉ nhận qua thẻ ảnh.
 */
export async function loadImage(url: string): Promise<Pic> {
  const got = await preload(url);
  if (got instanceof Blob) return createImageBitmap(got);
  const size = { resizeWidth: FACE_W, resizeHeight: FACE_H };
  return createImageBitmap(got, size).catch(() => got);
}

/**
 * Một điểm ảnh mang hồ sơ màu gamma 1.8 như ảnh quét Rider–Waite. Tô thử nó lúc
 * trang còn đang tải, để card đồ hoạ chuẩn bị sẵn bước quy đổi màu; không thì lá
 * đầu tiên lên bàn sẽ khựng.
 */
export const SAMPLE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAABGdBTUEAANkE3LLaAgAAACBjSFJNAAB6JgAAgIQAAPQkAACE0AAAbWAAAOhsAAA8jAAAG1hi6jxrAAAADElEQVR42mM4MS0FAAPsAcM0yMLuAAAAAElFTkSuQmCC";

async function loadBlob(url: string) {
  const r = await fetch(url, { referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.blob();
}

function loadTag(url: string) {
  return new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = url;
  });
}
