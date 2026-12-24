/**
 * Phòng ốc, bàn ghế và đồ đạc. Món nào cũng có đáy ở (0,0), để lúc dựng cảnh thì đặt
 * thẳng lên mặt bàn hay mặt sàn, không món nào lơ lửng.
 */
import {
  C,
  circle,
  each,
  flame,
  fromBehind,
  g,
  line,
  oval,
  person,
  rect,
  shade,
  shape,
  text,
} from "./kit.mjs";
import { DRINK } from "./suits.mjs";

const PAINT = [C.coral, C.teal, C.yellow, C.blue, C.lilac, "#58ad73"];
export const times = (n, draw) =>
  each(Array.from({ length: n }), (_, i) => draw(i));

/** Đặt một hình có tâm (0,0) và nửa dưới cao `half` đứng lên mặt phẳng y. */
export const on = (x, y, art, s = 1, half = 30, r = 0) =>
  g(x, y - half * s, art, s, r);

/** Một ly nước đặt trên bàn ở độ cao y. */
export const drink = (x, y, kind, s = 1) => on(x, y, DRINK[kind], s, 28);

/** Hình ngọn lửa in trên giấy, trên màn hình: “cháy” deadline. */
export const hot = (x, y, s = 0.3, r = 0) => g(x, y, flame, s, r);

// ---------- Phòng ----------

/** Tường, chân tường và sàn. */
export const walls = (paint, floor, y = 410) =>
  rect(0, 0, 314, y, paint) +
  rect(0, y - 9, 314, 9, shade(paint, -0.14)) +
  rect(0, y, 314, 500 - y, floor);

/** Cửa sổ, góc trên trái của mặt kính ở (x, y); view vẽ theo góc đó. */
export const pane = (x, y, w, h, sky = "#bfe6ff", view = "") =>
  g(
    x,
    y,
    rect(-6, -6, w + 12, h + 12, C.paper, 5) +
      rect(0, 0, w, h, sky, 2) +
      view +
      line(`M${w / 2} 2V${h - 2}`, C.paper, 5) +
      rect(-12, h + 5, w + 24, 8, "#e3dccb", 3),
  );

/** Nhà cao tầng nhìn qua cửa sổ rộng w, chân ở y = h. */
export const skyline = (w, h, fill, lit = C.yellow) => {
  const tall = [0.42, 0.62, 0.5, 0.74, 0.46, 0.58];
  const step = w / tall.length;
  let d = `M0 ${h}`;
  let spots = "";
  tall.forEach((t, i) => {
    const y = Math.round(h * (1 - t));
    d += `V${y}H${Math.round(step * (i + 1))}`;
    spots += `M${Math.round(step * (i + 0.5))} ${y + 9}V${h - 6}`;
  });
  return (
    shape(`${d}V${h}z`, fill) + line(spots, lit, 4, 'stroke-dasharray="0.1 13"')
  );
};

/** Đồng hồ treo tường chỉ h giờ m phút. */
export const clock = (h, m, rim = C.ink) => {
  const at = (deg, r) =>
    `L${(r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(-r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  return (
    circle(0, 0, 25, rim) +
    circle(0, 0, 20, C.paper) +
    line("M0-16v2M16 0h-2M0 16v-2M-16 0h2", C.grey, 2.6) +
    line(
      `M0 0${at((h % 12) * 30 + m / 2, 8.5)}M0 0${at(m * 6, 13.5)}`,
      C.ink,
      3.4,
    )
  );
};

/** Bảng trắng treo tường, góc trên trái ở (x, y). */
export const board = (x, y, w, h, body = "", frame = C.grey) =>
  g(
    x,
    y,
    rect(-6, -6, w + 12, h + 12, frame, 5) +
      rect(0, 0, w, h, C.paper, 2) +
      body +
      rect(w / 2 - 34, h + 5, 68, 6, shade(frame, -0.2), 3),
  );

/** Khung cửa mở, chân ở (0,0); body là thứ thấy bên trong. */
export const doorway = (w, h, inside, body = "", frame = C.wood) =>
  rect(-w / 2 - 9, -h - 9, w + 18, h + 9, frame, 4) +
  rect(-w / 2, -h, w, h, inside) +
  body;

/** Cánh cửa đóng, chân ở (0,0). */
export const door = (w, h, fill = C.wood) =>
  rect(-w / 2 - 8, -h - 8, w + 16, h + 8, shade(fill, -0.3), 4) +
  rect(-w / 2, -h, w, h, fill, 2) +
  rect(-w / 2 + 12, -h + 14, w - 24, h * 0.36, shade(fill, 0.14), 3) +
  circle(w / 2 - 12, -h * 0.46, 5, C.yellow);

/** Thang máy mở cửa, chân ở (0,0). */
export const lift = (w, h, body = "", arrow = "M0-6v9M-5-1l5 5 5-5") =>
  rect(-w / 2 - 22, -h - 14, w + 44, h + 14, "#aab3cf", 4) +
  rect(-w / 2, -h, w, h, "#6f7bb0") +
  rect(-w / 2, -64, w, 64, "#59649a") +
  body +
  rect(-w / 2 - 22, -h - 14, 28, h + 14, "#aab3cf", 4) +
  rect(w / 2 - 6, -h - 14, 28, h + 14, "#aab3cf", 4) +
  rect(-w / 2, -h, 16, h, "#d5daea") +
  rect(w / 2 - 16, -h, 16, h, "#d5daea") +
  rect(-24, -h - 42, 48, 24, C.ink, 5) +
  g(0, -h - 30, line(arrow, C.coral, 4));

/** Đèn thả trần, dây dài l. */
export const pendant = (l, fill = C.coral, lit = true) =>
  line(`M0 0V${l}`, C.ink, 3) +
  (lit ? circle(0, l + 26, 9, C.yellow) : circle(0, l + 26, 9, "#aeb8d8")) +
  shape(`M-10 ${l}h20l14 24h-48z`, fill);

// ---------- Bàn ghế ----------

/** Bàn làm việc nhìn thẳng, rộng hết lá; người ngồi phía sau. */
export const desk = (y, fill = C.wood, drawer = 208) =>
  rect(-6, y + 10, 326, 500 - y, shade(fill, -0.2)) +
  (drawer
    ? rect(drawer, y + 28, 86, 30, shade(fill, -0.32), 4) +
      rect(drawer, y + 64, 86, 60, shade(fill, -0.32), 4) +
      line(
        `M${drawer + 34} ${y + 43}h18M${drawer + 34} ${y + 82}h18`,
        C.yellow,
        5,
      )
    : "") +
  rect(-6, y, 326, 15, fill, 4);

/** Bàn có chân, tâm x, mặt ở y, chân chạm foot. */
export const table = (x, y, w, foot, fill = C.wood) =>
  line(
    `M${x - w / 2 + 16} ${y + 8}L${x - w / 2 + 8} ${foot}M${x + w / 2 - 16} ${y + 8}L${x + w / 2 - 8} ${foot}`,
    shade(fill, -0.26),
    9,
  ) + rect(x - w / 2, y, w, 13, fill, 5);

/** Lưng ghế xoay phía sau người ngồi, đỉnh ghế ở (x, y). */
export const backrest = (x, y, fill = C.ink, w = 92, h = 150) =>
  rect(x - w / 2, y, w, h, shade(fill, -0.12), 24) +
  rect(x - w / 2 + 9, y + 9, w - 18, h, shade(fill, 0.12), 17);

/** Ghế xoay để trống. */
export const chair = (fill = C.red) =>
  rect(-32, -150, 64, 82, C.ink, 20) +
  rect(-24, -142, 48, 64, fill, 14) +
  rect(-41, -64, 82, 20, C.ink, 10) +
  line("M0-44V-14M-31-5L0-17L31-5", C.grey, 8) +
  each([-31, 0, 31], (x) => circle(x, -5, 6, C.ink));

/** Ghế sofa rộng w. */
export const sofa = (w = 230, fill = C.teal) =>
  line(`M${-w / 2 + 22}-10V0M${w / 2 - 22}-10V0`, C.brown, 10) +
  rect(-w / 2 + 12, -118, w - 24, 80, shade(fill, -0.12), 20) +
  rect(-w / 2 + 18, -56, w - 36, 34, shade(fill, 0.14), 10) +
  rect(-w / 2 + 8, -32, w - 16, 24, fill, 6) +
  rect(-w / 2, -78, 30, 70, fill, 13) +
  rect(w / 2 - 30, -78, 30, 70, fill, 13);

/** Kệ gắn tường, mặt kệ ở y. */
export const shelf = (x, y, w, fill = C.wood) =>
  rect(x - w / 2, y, w, 9, fill, 3) +
  line(
    `M${x - w / 2 + 16} ${y + 9}v9M${x + w / 2 - 16} ${y + 9}v9`,
    shade(fill, -0.3),
    5,
  );

// ---------- Đồ trên bàn ----------

/** Laptop nhìn từ phía sau, vì người ngồi quay mặt về mình. */
export const lid = (fill = "#c9d0e6") =>
  rect(-41, -54, 82, 52, fill, 7) +
  circle(0, -28, 6.5, C.paper) +
  rect(-48, -6, 96, 6, shade(fill, -0.24), 3);

/** Laptop mở, thấy màn hình; screen vẽ quanh tâm màn hình. */
export const laptop = (screen = "", glow = C.paper) =>
  rect(-46, -66, 92, 60, C.ink, 7) +
  rect(-41, -61, 82, 49, glow, 3) +
  g(0, -36.5, screen) +
  shape("M-46-6h92l9 6h-110z", "#aab3cf");

/** Màn hình để bàn w×h, thấy mặt trước. */
export const monitor = (w, h, screen = "", glow = C.paper) =>
  rect(-9, -24, 18, 20, C.grey) +
  rect(-30, -6, 60, 6, C.grey, 3) +
  rect(-w / 2, -h - 22, w, h, C.ink, 7) +
  rect(-w / 2 + 6, -h - 16, w - 12, h - 12, glow, 3) +
  g(0, -h / 2 - 22, screen);

/** Chồng hồ sơ n tập. */
export const files = (n, w = 72, seed = 0) =>
  times(n, (i) =>
    g(
      ((i * 5 + seed * 3) % 9) - 4,
      -i * 12,
      rect(-w / 2, -11, w, 11, PAINT[(i + seed) % 6], 3) +
        rect(-w / 2 + 8, -8, w - 8, 5, C.paper),
    ),
  );

/** Dãy bìa hồ sơ dựng đứng, từ x = 0 sang phải. */
export const binders = (n, seed = 0, h = 46) =>
  times(n, (i) => {
    const tall = h - ((i + seed) % 3) * 5;
    return (
      rect(i * 15, -tall, 13.5, tall, PAINT[(i * 2 + seed) % 6], 2) +
      rect(i * 15 + 3.5, -tall + 8, 6.5, 13, C.paper, 1)
    );
  });

/** Tờ giấy tâm (0,0), rộng w cao h, có mấy dòng chữ. */
export const sheet = (w = 44, h = 58, body = "", fill = C.paper) =>
  rect(-w / 2, -h / 2, w, h, fill, 3) +
  (body ||
    line(
      `M${-w / 2 + 8} ${-h / 2 + 13}h${w - 24}M${-w / 2 + 8} ${-h / 2 + 24}h${w - 16}M${-w / 2 + 8} ${-h / 2 + 35}h${w - 16}`,
      C.grey,
      4,
    ));

/** Đèn bàn. */
export const lamp = (fill = C.coral, lit = true) =>
  (lit ? shape("M-4-66L-62 0H26z", "#ffe9a8", 'opacity=".5"') : "") +
  oval(28, -3, 20, 5, C.ink) +
  line("M28-4L38-48L8-82", C.ink, 5) +
  shape("M16-96L-26-74Q-22-54 2-58L24-82z", fill);

/** Điện thoại bàn, ống nghe đang kêu nếu ring. */
export const deskPhone = (fill = C.red, ring = true) =>
  shape("M-26 0l6-26h40l6 26z", fill) +
  line("M-10-14h20M-10-6h20", C.paper, 5, 'stroke-dasharray="0.1 10"') +
  line("M-26-34q26-14 52 0", shade(fill, -0.25), 12) +
  (ring ? line("M-40-46q-8 8-6 20M40-46q8 8 6 20", shade(fill, -0.1), 4) : "");

/** Ví da mở, inside là thứ ló ra khỏi ví. */
export const wallet = (inside = "", fill = "#8a5230") =>
  rect(-40, -44, 80, 42, shade(fill, -0.28), 6) +
  inside +
  shape("M-40-24h80v18q0 6-6 6h-68q-6 0-6-6z", fill) +
  line("M-33-17h66M-33-7h66", shade(fill, 0.3), 2, 'stroke-dasharray="4 5"');

/** Két sắt cửa mở sang trái, rộng 120 cao 128. */
export const safe = (inside = "", fill = "#5a6485") =>
  rect(-60, -136, 120, 130, shade(fill, -0.2), 8) +
  rect(-50, -126, 100, 110, "#2a3150", 3) +
  inside +
  rect(-104, -132, 46, 122, fill, 6) +
  circle(-82, -72, 14, shade(fill, 0.32)) +
  line("M-82-84v24M-94-72h24", C.ink, 4) +
  rect(-46, -8, 16, 8, C.ink) +
  rect(30, -8, 16, 8, C.ink);

/** Nồi lẩu trên bếp ga mini, lửa cháy bên dưới. */
export const hotpot =
  rect(-46, -14, 92, 14, C.ink, 4) +
  each([-24, -8, 8, 24], (x) => g(x, -12, flame, 0.17)) +
  line(
    "M-22-70q8-12 0-24t0-24M4-72q8-12 0-24t0-20M28-70q8-12 0-24t0-22",
    C.paper,
    5,
    'opacity=".7"',
  ) +
  line("M-58-48h116", "#8c96b8", 9) +
  shape("M-48-56h96l-6 32q-2 6-9 6h-66q-7 0-9-6z", "#c3cae0") +
  oval(0, -57, 48, 11, "#8c96b8") +
  oval(0, -57, 42, 8.5, "#ff7a4d") +
  oval(-18, -58, 9, 4, "#8fd93f") +
  oval(12, -56, 10, 4, C.yellow) +
  oval(28, -59, 6, 3, C.paper);

/** Lon sữa đặc, hộp trà: thứ hay để trên kệ bếp. */
export const tin = (fill = C.blue) =>
  rect(-19, -46, 38, 46, "#c3cae0", 4) +
  rect(-19, -37, 38, 28, fill) +
  circle(0, -23, 10, C.paper);

/** Dĩa đồ nhắm. */
export const plate = (dots = ["#d9a45b", "#c98a3c", "#e0b36a"]) =>
  each(dots, (c, i) => circle((i - (dots.length - 1) / 2) * 13, -9, 7.5, c)) +
  shape("M-30-8h60q-4 8-14 8h-32q-10 0-14-8z", C.paper);

/** Gói quà. */
export const gift = (fill = C.coral, bow = C.yellow, w = 50) =>
  rect(-w / 2, -w * 0.72, w, w * 0.72, fill, 4) +
  rect(-5, -w * 0.72, 10, w * 0.72, bow) +
  rect(-w / 2 - 4, -w * 0.86, w + 8, 12, shade(fill, -0.14), 3) +
  line(`M0 ${-w * 0.86}q-16-18-18-4t18 4q16-18 18-4t-18 4`, bow, 4.4);

/** Thùng giấy, đồ bên trong ló lên khỏi miệng thùng. */
export const carton = (inside = "", w = 76, h = 46, fill = C.wood) =>
  inside +
  rect(-w / 2, -h, w, h, fill, 3) +
  rect(-w / 2, -h, w, 10, shade(fill, -0.18), 3) +
  rect(-11, -h + 18, 22, 8, shade(fill, -0.36), 4);

/** Tay ôm thùng đồ ngang bụng: đặt vào `over` của người. */
export const hug = (inside, sleeve, skin = C.skin) =>
  g(0, 88, carton(inside, 74, 46)) +
  line("M-26 20L-50 54L-34 70M26 20L50 54L34 70", sleeve, 17) +
  circle(-34, 70, 9.5, skin) +
  circle(34, 70, 9.5, skin);

// ---------- Ngoài đường ----------

/** Đèn đường. */
export const lamppost = (h = 260, lit = true) =>
  line(`M0 0V${-h}q0-16 18-16h16`, "#3b4470", 7) +
  rect(-9, -10, 18, 10, "#3b4470", 2) +
  (lit ? circle(38, -h - 6, 34, C.yellow, 'opacity=".22"') : "") +
  shape(`M24 ${-h - 18}h28l6 12h-40z`, "#3b4470") +
  oval(38, -h - 6, 13, 6, lit ? C.yellow : C.grey);

/** Đèn giao thông có đếm giây; side: bảng số nằm bên phải (1) hay trái (-1). */
export const signal = (count, h = 250, side = 1) =>
  line(`M0 0V${-h}`, "#3b4470", 9) +
  rect(-20, -h - 104, 40, 104, C.ink, 9) +
  circle(0, -h - 84, 12, "#5c2f3b") +
  circle(0, -h - 52, 12, "#5a4a26") +
  circle(0, -h - 20, 12, "#58d86c") +
  rect(side * 51 - 27, -h - 72, 54, 42, C.ink, 7) +
  text(side * 51, -h - 40, count, 32, "#58d86c");

/** Mái hiên sọc, mép dưới ở y = 0, rộng từ x tới x + n·28. */
export const awning = (x, y, n, a = C.red, b = C.paper) =>
  times(n, (i) =>
    shape(`M${x + i * 28} ${y - 34}h28v34a14 14 0 0 1-28 0z`, i % 2 ? b : a),
  );

/** Xe hơi đen bóng, quay đầu sang trái, dài 230. */
export const car = (fill = C.ink) =>
  shape(
    "M-116-16q-2-26 16-30l44-8q22-34 60-36h34q32 2 50 36l20 6q12 4 10 32z",
    fill,
  ) +
  shape("M-46-54q18-24 44-26h4v26zM12-54v-26h22q22 2 34 26z", "#a9d4f5") +
  line("M-104-34h34M70-34h38", shade(fill, 0.3), 4) +
  shape("M-116-30h16l-4 10h-13z", C.yellow) +
  line("M14-40h14", C.grey, 4) +
  each(
    [-66, 66],
    (x) => circle(x, -16, 20, "#0f1229") + circle(x, -16, 10, "#c3cae0"),
  );

// ---------- Người ----------

/** Người nhìn từ sau lưng, tóc phủ hết mặt. */
export const behind = ({ hat = "", ...who }) =>
  person({
    ...who,
    look: 0,
    glasses: "",
    mood: "smile",
    hat:
      fromBehind(who.hair) +
      (who.cut === "long"
        ? shape("M-34 0h68l4 44q-38 14-76 0z", who.hair)
        : "") +
      hat,
  });
