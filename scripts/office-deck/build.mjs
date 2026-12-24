/**
 * Bộ bài "Công Sở": tranh gốc vẽ bằng SVG, mỗi lá một file trong public/tarot-office/.
 * Chạy: node scripts/office-deck/build.mjs
 *
 * Khung lá 350×600 (7:12). Tranh nằm trong vùng 314×500; dải dưới để trống cho tên
 * lá, vì tên đổi theo ngôn ngữ nên trang web tự viết đè lên. Số của lá nằm ở đỉnh,
 * lá phụ có thêm dấu của chất để bộ bài giữ đúng thứ tự như bộ gốc.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp"; // đi kèm Next.js
import { bosses } from "./bosses.mjs";
import { colleagues } from "./colleagues.mjs";
import { deadline } from "./deadline.mjs";
import { C, circle, each, g, line, rect, shape, text } from "./kit.mjs";
import { majors } from "./majors.mjs";
import { snakes } from "./snakes.mjs";
import { HORSE, MARK } from "./suits.mjs";

const OUT = path.join(import.meta.dirname, "../../public/tarot-office");
const art = { ...majors, ...deadline, ...colleagues, ...snakes, ...bosses };

const ROMAN =
  "0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI".split(
    " ",
  );
const RANK = "A 2 3 4 5 6 7 8 9 10 P N Q K".split(" ");

function card(id) {
  const n = Number(id.slice(-2));
  const suit = MARK[id.slice(0, -2)];
  const mark = suit ? RANK[n - 1] : ROMAN[n];
  const w = 26 + mark.length * 12 + (suit ? 24 : 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 600" width="350" height="600"><defs><clipPath id="p"><rect width="314" height="500" rx="16"/></clipPath></defs>${rect(0, 0, 350, 600, C.cream)}<g transform="translate(18 18)" clip-path="url(#p)">${art[id]()}</g><rect x="18" y="18" width="314" height="500" rx="16" fill="none" stroke="${C.ink}" stroke-width="4"/>${rect(175 - w / 2, 4, w, 30, C.ink, 15)}${text(175 - (suit ? 12 : 0), 26, mark, 20, C.cream)}${suit ? g(175 + w / 2 - 20, 19, suit) : ""}</svg>`;
}

/** Mặt lưng: bốn chất xếp quanh mặt đồng hồ; xoay ngược vẫn y như cũ. */
function back() {
  const [base, dim, gold] = ["#12343f", "#2b6f70", C.yellow];
  const icon = [
    (c) =>
      shape(
        "M0-10c1 5 8 7 8 13a8 8 0 0 1-16 0c0-3 1-6 3-8c0 2 1 3 2 3c2-2 1-5 3-8z",
        c,
      ),
    (c) => shape("M-8-6h16l-2.500 16h-11z", c) + line("M2-7l3-5", c, 2.6),
    (c) => g(0, 1, shape(HORSE, c) + rect(-20, 25, 40, 7, c, 3), 0.34),
    (c) => rect(-11, -7, 22, 14, c, 2.5) + circle(0, 0, 3.8, base),
  ];
  const spots = [];
  for (let row = 0; row < 7; row++)
    for (let i = 0; i < 7; i++) {
      const x = -138 + i * 46;
      const y = -258 + row * 43;
      if (Math.hypot(x, y) > 116 && !(row === 6 && x > 0))
        spots.push([x, y, (i + row * 2) % 4]);
    }
  const half =
    each(spots, ([x, y, k]) => g(x, y, icon[k](dim), 1.05)) +
    each([C.coral, "#6fd6c6", "#a5e35c", C.yellow], (c, k) =>
      g(0, 0, g(0, -66, icon[k](c), 1.55), 1, k * 45 - 67.5),
    ) +
    each([-150, -120, -90, -60, -30], (deg) =>
      g(0, 0, line("M30 0H36", base, 3.4), 1, deg),
    ) +
    line("M0 0L-11-21", base, 6);
  const frame = (inset, w) =>
    `<rect x="${inset}" y="${inset}" width="${350 - inset * 2}" height="${600 - inset * 2}" rx="18" fill="none" stroke="${gold}" stroke-width="${w}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 600" width="350" height="600">${rect(0, 0, 350, 600, base)}${g(175, 300, circle(0, 0, 98, "none", `stroke="${gold}" stroke-width="4"`) + circle(0, 0, 90, "none", `stroke="${gold}" stroke-width="1.6"`) + circle(0, 0, 42, C.paper))}${g(175, 300, half)}${g(175, 300, half, 1, 180)}${circle(175, 300, 5, C.coral)}${frame(12, 4)}${frame(20, 1.6)}</svg>`;
}

const ids = [
  ...ROMAN.map((_, i) => `m${String(i).padStart(2, "0")}`),
  ...Object.keys(MARK).flatMap((s) =>
    RANK.map((_, i) => s + String(i + 1).padStart(2, "0")),
  ),
];
const missing = ids.filter((id) => !art[id]);
if (missing.length) console.warn("Chưa vẽ:", missing.join(" "));

fs.mkdirSync(OUT, { recursive: true });
for (const id of ids)
  if (art[id]) {
    const svg = card(id);
    if (/NaN|undefined/.test(svg)) console.warn("Tranh hỏng:", id);
    fs.writeFileSync(path.join(OUT, `${id}.svg`), svg);
  }
// Mặt lưng nằm trên cả 78 lá cùng lúc: dùng ảnh điểm để máy không phải vẽ lại SVG.
await sharp(Buffer.from(back()), { density: 144 })
  .resize(420, 720)
  .webp({ quality: 88 })
  .toFile(path.join(OUT, "back.webp"));
console.log(`${ids.length - missing.length} lá + mặt lưng → ${OUT}`);
