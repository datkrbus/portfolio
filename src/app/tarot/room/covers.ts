import type { DeckId, Lang } from "../settings";
import { cardNumber, DECKS } from "../decks";
import { TEXT } from "../i18n";
import { RANKS, type MinorSuit, type TarotCard } from "../tarot-data";
import * as P from "./paint";
import { drawFace, FACE_H, FACE_W, type Pic } from "./pics";

/** Màu, biểu tượng, hộp bài, bìa sách và trang sách của ba bộ bài. */

type Ctx = CanvasRenderingContext2D;

export const LOOK: Record<DeckId, { side: string; ink: string }> = {
  rws: { side: "#2c2053", ink: "#e2bd72" },
  marseille: { side: "#6e1c1a", ink: "#f2e2bb" },
  office: { side: "#12343f", ink: "#58d3c2" },
};

/** Biểu tượng của bộ, nằm gọn trong vòng tròn bán kính 80 quanh gốc toạ độ. */
function emblem(c: Ctx, id: DeckId, ink: string, side: string) {
  c.save();
  c.fillStyle = c.strokeStyle = ink;
  if (id === "rws") {
    for (let i = 0; i < 16; i++) {
      c.save();
      c.rotate((i * P.TAU) / 16);
      c.beginPath();
      c.moveTo(0, i % 2 ? -62 : -78);
      c.lineTo(7, -44);
      c.lineTo(-7, -44);
      c.fill();
      c.restore();
    }
    c.beginPath();
    c.arc(0, 0, 38, 0, P.TAU);
    c.fill();
    c.fillStyle = side;
    P.moon(c, 4, 0, 28, 0.7);
  } else if (id === "marseille") {
    c.lineWidth = 3;
    for (let i = -3; i <= 3; i++)
      for (let k = -3; k <= 3; k++) {
        if (Math.abs(i) + Math.abs(k) > 3) continue;
        c.save();
        c.translate((i - k) * 13, (i + k) * 13);
        c.rotate(Math.PI / 4);
        c.strokeRect(-8, -8, 16, 16);
        c.fillRect(-2.5, -2.5, 5, 5);
        c.restore();
      }
  } else {
    // Tách cà phê văn phòng còn bốc khói.
    c.fill(new Path2D("M-48 4H32V34Q32 60 6 60H-22Q-48 60-48 34z"));
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = 9;
    c.stroke(new Path2D("M34 14q22-2 22 14t-24 16"));
    c.lineWidth = 8;
    c.stroke(new Path2D("M-62 74H46"));
    for (const [x, y] of [
      [-30, -12],
      [-8, -18],
      [14, -12],
    ])
      c.stroke(new Path2D(`M${x} ${y}q-13-14 0-28t0-28`));
  }
  c.restore();
}

/** Viết một dòng, tự thu cỡ chữ cho vừa bề ngang. */
function fit(
  c: Ctx,
  text: string,
  x: number,
  y: number,
  w: number,
  px: number,
) {
  do c.font = `700 ${px}px ${P.SERIF_VI}`;
  while (c.measureText(text).width > w && --px > 12);
  c.fillText(text, x, y);
}

/** Mặt trước hộp bài: viền kép, biểu tượng của bộ và tên bộ. */
export function boxArt(id: DeckId, lang: Lang) {
  const { side, ink } = LOOK[id];
  const t = P.paint(256, 416, (c) => {
    P.fill(c, side);
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = 5;
    c.strokeRect(13, 13, 230, 390);
    c.lineWidth = 1.6;
    c.strokeRect(23, 23, 210, 370);
    c.save();
    c.translate(128, 226);
    emblem(c, id, ink, side);
    c.restore();
    c.textAlign = "center";
    c.textBaseline = "middle";
    fit(c, DECKS[id].label[lang], 128, 350, 192, 34);
    c.font = `600 19px ${P.SERIF}`;
    c.letterSpacing = "6px";
    c.fillText("TAROT", 131, 62);
  });
  const { image } = t;
  t.dispose();
  return image as HTMLCanvasElement;
}

/** Bìa sách: rãnh gáy bên trái, khung, biểu tượng và tựa sách. */
export const coverArt = (id: DeckId, lang: Lang) =>
  P.paint(320, 448, (c) => {
    const { side, ink } = LOOK[id];
    P.fill(c, side);
    c.fillStyle = "rgb(0 0 0 / 28%)";
    c.fillRect(15, 0, 8, 448);
    c.fillStyle = "rgb(255 255 255 / 12%)";
    c.fillRect(23, 0, 3, 448);
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = 4;
    c.strokeRect(41, 18, 261, 412);
    c.lineWidth = 1.5;
    c.strokeRect(50, 27, 243, 394);
    c.save();
    c.translate(171, 216);
    c.scale(1.12, 1.12);
    emblem(c, id, ink, side);
    c.restore();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `600 22px ${P.SERIF_VI}`;
    c.fillText(TEXT[lang].allCards, 171, 76);
    fit(c, DECKS[id].label[lang], 171, 364, 214, 40);
  });

// ---------- Trang trong ----------

/** Dấu của bốn chất, tô theo luật chẵn lẻ. */
const SIGNS: Record<MinorSuit, string> = {
  wands:
    "M-4-30h8v60h-8zM4-16c9-10 17-9 21-6c-4 11-13 14-21 11zM-4 2c-9-10-17-9-21-6c4 11 13 14 21 11z",
  cups: "M-21-27h42c0 20-7 31-17 34v13h12v8h-32v-8h12v-13c-10-3-17-14-17-34z",
  swords: "M0-32l5 9v32h13v6h-13v11a5 5 0 0 1-10 0v-11h-13v-6h13v-32z",
  pentacles:
    "M0-29a29 29 0 1 0 .1 0zM0-21l5.200 14.200h15l-12 9.200 4.400 14.600-12.600-8.800-12.600 8.800 4.400-14.600-12-9.200h15z",
};

/** Bộ Công Sở: ngọn lửa, ly nước, dao rọc giấy, tờ tiền. */
const OFFICE_SIGNS: Record<MinorSuit, string> = {
  wands:
    "M2-32c3 15 21 21 21 40a23 23 0 0 1-46 0c0-9 3-18 9-24c0 6 3 9 6 9c5-5 3-15 10-25z",
  cups: "M-22-14h44l-7 46h-30zM-16-5h32l-1 5h-30zM3-14l8-20 6 3-7 17z",
  swords:
    "M-14 26V20C-14 7-3 4-1-7C-7-4-13-2-17 1C-21 3-26-2-24-7C-21-14-16-20-9-24L-8-35L1-28C15-27 21-12 19 2C18 10 15 14 15 20V26zM-8-17a4 4 0 1 0 .1 0zM-20 28h40v7h-40z",
  pentacles:
    "M-33-20h66v40h-66zM-28-15h56v30h-56zM0-10a10 10 0 1 0 .1 0zM-22-3h7v6h-7zM15-3h7v6h-7z",
};

/** Khổ một trang sách theo nét vẽ; tờ đôi là hai trang liền nhau. */
export const PAGE = { w: 512, h: 716 };
/** Tranh trong sách: một lá bài thu nhỏ nằm giữa trang. */
const PLATE = { x: 81, y: 58, w: 350, h: 600 };

/**
 * Vẽ hai trang đang mở, phủ kín canvas dù canvas to hay nhỏ. Trang tranh nằm bên
 * phải, bên trái là số và chất của lá; `card` để trống là trang tựa, có mặt lưng của
 * bộ (`back`) ở bên trái.
 */
export function drawSpread(
  c: Ctx,
  deck: DeckId,
  card: TarotCard | null,
  lang: Lang,
  img: Pic | null,
  back: CanvasImageSource,
) {
  const { side } = LOOK[deck];
  const { w, h } = PAGE;
  const k = c.canvas.width / (w * 2);
  c.save();
  c.setTransform(k, 0, 0, k, 0, 0);
  c.fillStyle = "#f1e8d2";
  c.fillRect(0, 0, w * 2, h);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = c.strokeStyle = side;

  // Trang trái.
  if (!card)
    c.drawImage(back, 0, 0, FACE_W, FACE_H, PLATE.x, PLATE.y, PLATE.w, PLATE.h);
  else {
    const n = cardNumber(deck, card);
    const minor = card.suit === "major" ? null : card.suit;
    const text = n || (minor && RANKS[Number(card.id.slice(-2)) - 1][lang]);
    c.save();
    c.translate(w / 2, minor ? 226 : h / 2);
    if (minor) {
      const sign = (deck === "office" ? OFFICE_SIGNS : SIGNS)[minor];
      c.scale(2.3, 2.3);
      c.fill(new Path2D(sign), "evenodd");
    } else if (text) for (const y of [-130, 130]) P.spark(c, 0, y, 26);
    else emblem(c, deck, side, "#f1e8d2");
    c.restore();
    if (text) fit(c, text, w / 2, minor ? 424 : h / 2, 380, 150);
  }

  // Trang phải.
  c.translate(w, 0);
  if (card) {
    c.save();
    c.translate(PLATE.x, PLATE.y);
    c.scale(PLATE.w / FACE_W, PLATE.h / FACE_H);
    drawFace(c, { deck, card, reversed: false }, lang, img);
    c.restore();
  } else {
    c.save();
    c.translate(w / 2, 320);
    c.scale(1.5, 1.5);
    emblem(c, deck, side, "#f1e8d2");
    c.restore();
    c.font = `600 34px ${P.SERIF_VI}`;
    c.fillText(TEXT[lang].allCards, w / 2, 112);
    fit(c, DECKS[deck].label[lang], w / 2, 560, 380, 66);
  }

  // Mép giấy, và chỗ giấy võng xuống về phía gáy.
  c.strokeStyle = "rgb(90 60 25 / 35%)";
  c.lineWidth = 3;
  c.strokeRect(1 - w, 1, w * 2 - 2, h - 2);
  c.fillStyle = P.stops(c.createLinearGradient(-90, 0, 90, 0), [
    [0, "rgb(74 44 12 / 0%)"],
    [0.38, "rgb(74 44 12 / 16%)"],
    [0.5, "rgb(50 26 4 / 58%)"],
    [0.62, "rgb(74 44 12 / 16%)"],
    [1, "rgb(74 44 12 / 0%)"],
  ]);
  c.fillRect(-90, 0, 180, h);
  c.restore();
}
