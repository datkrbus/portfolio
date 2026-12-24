/** Đồ vật của bốn chất phụ. Món nào cũng có tâm ở (0,0) và cao chừng 60. */
import {
  C,
  circle,
  each,
  g,
  line,
  oval,
  rect,
  shade,
  shape,
  star,
  text,
} from "./kit.mjs";

const ring = (x, y, r, stroke, w) =>
  circle(x, y, r, "none", `stroke="${stroke}" stroke-width="${w}"`);

// ---------- Deadline (Gậy, lửa): những thứ đang hối ----------

const DUES = {
  // Đồng hồ báo thức
  alarm: (c) =>
    line("M-9-27q9-14 18 0", shade(c, -0.25), 5) +
    line("M-15 19l-7 11M15 19l7 11", C.ink, 6.5) +
    circle(-19, -19, 9.5, shade(c, -0.25)) +
    circle(19, -19, 9.5, shade(c, -0.25)) +
    circle(0, 0, 27, c) +
    circle(0, 0, 20, C.paper) +
    line("M0-15v2M15 0h-2M0 15v-2M-15 0h2", C.grey, 2.6) +
    line("M0 0V-9M0 0l8 5", C.ink, 4),
  // Điện thoại đang réo, đã chín cuộc gọi nhỡ
  phone: (c) =>
    line("M-26-13q-5 13 0 26M26-5q4 9 0 18", c, 3.6) +
    rect(-19, -32, 38, 64, C.ink, 9) +
    rect(-15, -26, 30, 52, "#3d4c94", 5) +
    circle(0, -8, 9.5, C.yellow) +
    circle(0, -11, 3.6, C.ink) +
    shape("M-6-1.500q0-6.500 6-6.500t6 6.500z", C.ink) +
    circle(-7, 15, 5, C.coral) +
    circle(7, 15, 5, "#4fd08a") +
    circle(18, -29, 10.5, C.red) +
    text(18, -25, "9+", 11.5, C.paper),
  // Tờ lịch khoanh đỏ ngày cuối tháng
  calendar: (c) =>
    rect(-27, -25, 54, 55, C.paper, 6) +
    shape("M-27-10v-9q0-6 6-6h42q6 0 6 6v9z", c) +
    line("M-13-31v11M13-31v11", C.ink, 5) +
    text(0, 19, "30", 25, C.ink) +
    line("M14-2c-22-9-40 6-34 17s38 14 41-2c1-8-8-14-20-15", C.red, 3.2),
  // Đồng hồ cát sắp cạn
  sand: (c) =>
    shape(
      "M-17-24h34c0 15-12 18-12 24s12 9 12 24h-34c0-15 12-18 12-24s-12-9-12-24z",
      "#e6f4f8",
    ) +
    shape("M-9-10h18c-2 4-6 6-7 9h-4c-1-3-5-5-7-9z", C.gold) +
    shape("M-14 23c1-9 9-9 14-14c5 5 13 5 14 14z", C.gold) +
    line("M0-2V12", C.gold, 2.6) +
    rect(-25, -32, 50, 10, c, 4) +
    rect(-25, 22, 50, 10, c, 4),
  // Đồng hồ số, còn đúng một phút là hết ngày
  digital: (c) =>
    line("M-22 18v8M22 18v8", C.ink, 7) +
    rect(-36, -21, 72, 42, c, 10) +
    rect(-30, -15, 60, 30, C.ink, 5) +
    text(0, 6.5, "23:59", 19, "#ff8a76"),
  // Thư khẩn
  mail: (c) =>
    rect(-31, -20, 62, 42, C.paper, 5) +
    line("M-29-17L0 6L29-17", shade(c, 0.15), 4) +
    line("M-28 19l19-17M28 19L9 2", C.pale, 3.4) +
    circle(27, -19, 11.5, C.red) +
    text(27, -13, "!", 17, C.paper),
  // Giấy nhớ ghim vội
  memo: (c) =>
    shape("M-25-25h50v36l-15 15h-35z", c) +
    shape("M25 11l-15 15v-15z", shade(c, -0.22)) +
    line("M-15-9h14M-15 3h20", shade(c, -0.35), 4) +
    text(13, 0, "!", 26, C.red) +
    circle(0, -25, 6, C.red),
};

/** Một món hối việc; done: xong rồi thì có dấu tích. */
export const due = (kind, color = C.red, done = false) =>
  DUES[kind](color) +
  (done
    ? circle(19, 18, 13, C.green) + line("M13 18l5 5.500 8-11", C.paper, 4.4)
    : "");

// ---------- Đồng Nghiệp (Cốc, nước): hôm nay uống gì ----------

const ICE = (list) =>
  each(list, ([x, y, r]) =>
    g(x, y, rect(-5.5, -5.5, 11, 11, C.paper, 2.5, 'opacity=".7"'), 1, r),
  );
const GLASS = "#eaf6f7";
const foam = (y, w) =>
  rect(-w, y - 4, w * 2, 10, C.paper, 5) +
  each([-0.62, 0, 0.62], (k) => circle(k * w, y - 4, w * 0.42, C.paper));

/** Ly đá; mặc định là trà đá. */
export const tea = (fill = "#e0a64c") =>
  shape("M-17-24h34l-4 52h-26z", GLASS, 'opacity=".75"') +
  shape("M-16-13h32l-3.500 40h-25z", fill) +
  ICE([
    [-5, -4, 18],
    [5, 8, -14],
  ]) +
  line("M-17-24h34", C.paper, 3.6);

/** Trà sữa trân châu. */
export const boba = (fill = "#e8b98c", straw = C.coral) =>
  line("M4-34l8-20", straw, 6) +
  shape("M-19-28h38l-6 56h-26z", fill) +
  rect(-23, -36, 46, 10, C.paper, 4) +
  each(
    [
      [-8, 16],
      [1, 21],
      [9, 14],
      [-2, 9],
      [-7, 24],
    ],
    ([a, b]) => circle(a, b, 4, C.brown),
  );

/** Thân lon nước cam và thân chai nước ngọt. */
const CAN =
  rect(-13, -30, 26, 58, "#c3cae0", 5) +
  rect(-17, -24, 34, 47, "#ff8a3c", 5) +
  circle(0, -1, 11.5, C.paper) +
  circle(0, -1, 9.5, C.yellow) +
  line("M0-9v16M-7-5l14 8M7-5l-14 8", C.paper, 1.8);
const POP =
  shape(
    "M-6-44h12v12q0 6 6 11q4 4 4 10v33q0 6-6 6h-20q-6 0-6-6v-33q0-6 4-10q6-5 6-11z",
    "#d8465f",
  ) +
  rect(-16, -6, 32, 17, C.paper, 2) +
  circle(0, 2.5, 5, "#d8465f") +
  rect(-7, -46, 14, 5, C.paper, 2) +
  line("M-10 16v5", C.paper, 3, 'opacity=".6"');

export const DRINK = {
  tea: tea(),
  boba: boba(),
  // Cà phê sữa đá
  coffee:
    line("M5-20l9-26", C.coral, 5) +
    shape("M-18-28h36l-5 56h-26z", GLASS, 'opacity=".75"') +
    shape("M-17-14h34l-4 41h-26z", C.brown) +
    shape("M-15 11h30l-2 16h-26z", "#e8c79a") +
    ICE([
      [-6, -9, 16],
      [7, -3, -20],
    ]) +
    line("M-18-28h36", C.paper, 4),
  // Lon nước cam
  can: line("M3-28l7-20", C.paper, 4.6) + CAN,
  // Chai nước ngọt cắm ống hút
  soda: line("M0-36l6-20", C.coral, 4.6) + POP,
  // Lon và chai còn trên kệ, chưa cắm ống hút
  canned: CAN,
  bottled: POP,
  // Vại bia
  beer:
    line("M17-12h7q8 0 8 9v10q0 9-8 9h-7", GLASS, 6) +
    rect(-19, -20, 38, 48, "#ffb92e", 6) +
    line("M-9-6v24M0-6v24M9-6v24", "#ffd97a", 4) +
    foam(-22, 20) +
    circle(-14, -10, 5, C.paper),
  // Cốc bia hơi, thủy tinh xanh có gờ
  biahoi:
    shape("M-18-26h36l-5 54h-26z", "#a9d9c8") +
    shape("M-15-14h30l-4 38h-22z", "#ffc64a") +
    line("M-16-4h32M-15 7h30M-14 18h28", "#a9d9c8", 3, 'opacity=".8"') +
    foam(-22, 17),
  // Chai bia
  lager:
    rect(-6, -52, 12, 7, C.gold, 2) +
    shape(
      "M-5.500-46h11v15q0 6 5 10q5 4 5 11v32q0 6-6 6h-19q-6 0-6-6v-32q0-7 5-11q5-4 5-10z",
      "#2f7d52",
    ) +
    rect(-15.5, -8, 31, 22, C.yellow, 2) +
    g(0, 3, star(7.5, C.red)),
  // Chai rượu vang để kệ
  vang:
    rect(-6, -50, 12, 14, "#a8274a", 2) +
    shape(
      "M-5-38h10v12q0 6 5 10q6 4 6 12v26q0 6-6 6h-20q-6 0-6-6v-26q0-8 6-12q5-4 5-10z",
      "#3d2338",
    ) +
    rect(-16, -4, 32, 20, C.paper, 1) +
    line("M-9 3h18M-9 10h11", "#a8274a", 3),
  // Rượu vang
  wine:
    line("M0-4V24", GLASS, 4) +
    oval(0, 26, 14, 3.6, GLASS) +
    shape("M-15-40h30q5 34-15 38q-20-4-15-38z", GLASS, 'opacity=".85"') +
    shape("M-16-24h32q-1 18-16 20q-15-2-16-20z", "#a8274a"),
  // Sâm banh
  bubbly:
    line("M0 0V24", GLASS, 4) +
    oval(0, 26, 13, 3.6, GLASS) +
    shape("M-9-46h18q2 40-9 48q-11-8-9-48z", GLASS, 'opacity=".85"') +
    shape("M-9.500-32h19q-1 28-9.500 32q-8.500-4-9.500-32z", "#ffd45e") +
    each(
      [
        [-2, -10],
        [3, -18],
        [-3, -25],
      ],
      ([x, y]) => circle(x, y, 1.9, C.paper),
    ),
  // Nậm rượu men lam
  jar:
    rect(-5, -46, 10, 9, C.red, 3) +
    shape(
      "M-5-39h10q-2 12 3 16q13 7 13 26q0 25-14 25h-14q-14 0-14-25q0-19 13-26q5-4 3-16z",
      C.paper,
    ) +
    line("M-19-4q19 8 38 0M-19 10q19 8 38 0", C.blue, 3.4) +
    each([-10, 0, 10], (x) => circle(x, 6, 2.4, C.blue)),
  // Nước cam vắt
  juice:
    line("M-2-20l-8-26", C.teal, 5) +
    shape("M-17-28h34l-4 56h-26z", GLASS, 'opacity=".8"') +
    shape("M-16-17h32l-3 44h-26z", "#ffa62e") +
    circle(15, -27, 11, "#ff8a3c") +
    circle(15, -27, 8, "#ffe0a3") +
    line("M15-34v14M9-31l12 8M21-31l-12 8", "#ff8a3c", 1.8),
  // Trái dừa
  coconut:
    line("M3-20l9-28", C.coral, 5) +
    shape("M-24-6q2-20 24-20t24 20q2 34-24 34t-24-34z", "#58ad73") +
    oval(0, -18, 15, 6, C.paper) +
    oval(0, -17, 11, 3.6, "#dfe9d2") +
    line("M-15 0q0 14 7 21M15 0q0 14-7 21", C.green, 3),
  // Nước mía
  cane:
    line("M4-30l8-22", C.green, 5) +
    shape("M-19-26h38l-6 54h-26z", "#d9dd5e") +
    shape("M-19-26q3-14 19-14t19 14z", GLASS) +
    rect(-22, -29, 44, 7, C.paper, 3) +
    ICE([
      [-5, -10, 20],
      [6, 2, -12],
    ]),
};

// ---------- Rắn Độc (Kiếm, khí): đồ nghề của cái đầu ----------

export const VENOM = "#8fd93f";

/** Đầu quân mã, nhìn sang trái. */
export const HORSE =
  "M-14 27V21C-14 8-3 5-1-6C-7-3-13-1-17 2C-21 4-26-1-24-6C-21-13-16-19-9-23L-8-34L1-27C15-26 21-11 19 3C18 11 15 15 15 21V27z";

/** Quân cờ: phần trên của từng quân, còn chân đế thì giống nhau, lót nỉ xanh. */
const TOPS = {
  king: (c) =>
    line("M0-40v16M-7-33h14", c, 5.5) +
    shape("M-15-6q-5-20 15-20t15 20z", c) +
    shape("M-11-4h22q-2 13 3 25h-28q5-12 3-25z", c),
  rook: (c) =>
    shape("M-17-31h9v7h5v-7h6v7h5v-7h9v17l-5 6h-24l-5-6z", c) +
    shape("M-11-6h22q-1 14 3 27h-28q4-13 3-27z", c),
  knight: (c) =>
    shape(HORSE, c) +
    line("M5-19q8 6 7 18M-2-22q3 1 5 3", shade(c, -0.24), 3.2) +
    circle(-8, -14, 2.6, C.ink),
};
export const piece = (kind, c = C.paper) =>
  TOPS[kind](c) +
  rect(-18, 19, 36, 8, shade(c, -0.2), 3) +
  rect(-21, 26, 42, 6, kind === "knight" ? C.paper : VENOM, 3);

const MIND = {
  // Bóng đèn: ý tưởng
  bulb: (c = C.yellow) =>
    shape("M-10 14Q-10 5-17-1A22 22 0 1 1 17-1Q10 5 10 14z", c) +
    line("M-4 13L-7-5L0 1L7-5L4 13", shade(c, -0.36), 2.8) +
    line("M-13-18q3-8 10-10", C.paper, 4) +
    rect(-10, 13, 20, 14, C.grey, 3) +
    line("M-10 20h20", C.ink, 2) +
    rect(-5, 26, 10, 5, C.ink, 2),
  // Kính lúp
  lens: (c = C.purple, inside = line("M-11-3q2-9 10-10", C.paper, 4.4)) =>
    line("M0 9V29", c, 10) +
    line("M0 9V14", C.gold, 8) +
    circle(0, -12, 22, C.gold) +
    circle(0, -12, 17, "#cfe6f5") +
    g(0, -12, inside),
  // Cặp kính cận
  glasses: (c = C.ink) =>
    each(
      [-17, 17],
      (x) =>
        circle(x, 0, 14, "#d9f3b8", `stroke="${c}" stroke-width="5"`) +
        line(`M${x - 6}-3q2-5 6-5`, C.paper, 3),
    ) + line("M-4-2q4-5 8 0M-31-3l-5-6M31-3l5-6", c, 4.4),
  // Khối rubik xoay dở
  cube: () =>
    shape("M0-31L27-16L0-1L-27-16z", C.yellow) +
    shape("M-27-16L0-1V31L-27 16z", C.coral) +
    shape("M27-16L0-1V31L27 16z", C.blue) +
    shape(
      "M0-31L9-26L0-21L-9-26zM9-16L18-11L9-6L0-11zM-18-21L-9-16L-18-11L-27-16z",
      VENOM,
    ) +
    shape(
      "M-27-16L-18-11V-0.300L-27-5.300zM-9 4.700L0 9.700V20.300L-9 15.300zM18-11L27-16V-5.300L18-0.300zM9 4.700L18-0.300V10.300L9 15.300z",
      C.paper,
    ) +
    line(
      "M-18-21L9-6M-9-26L18-11M18-21L-9-6M9-26L-18-11M-18-11V21M-9-6V26M18-11V21M9-6V26M-27-5.300L0 9.700L27-5.300M-27 5.300L0 20.300L27 5.300",
      C.ink,
      1.8,
    ) +
    line("M0-31L27-16V16L0 31L-27 16V-16zM-27-16L0-1L27-16M0-1V31", C.ink, 2.8),
  // Máy tính bỏ túi
  calc: (c = "#5a68a8") =>
    rect(-21, -32, 42, 64, c, 7) +
    rect(-15, -26, 30, 15, VENOM, 3) +
    line("M2-18.500h8", C.ink, 3.4) +
    line(
      "M-11-2h22M-11 9.500h22M-11 21h11",
      C.paper,
      8,
      'stroke-dasharray="0 11"',
    ) +
    circle(11, 21, 4.4, C.coral),
  // Sách luật
  book: (c = C.purple) =>
    shape("M6 24h10v18l-5-5-5 5z", VENOM) +
    rect(-24, -31, 48, 62, c, 5) +
    rect(-24, -31, 10, 62, shade(c, -0.25), 4) +
    rect(-19, 22, 43, 6, C.paper, 2) +
    text(5, 7, "§", 34, C.yellow),
  // Xương rồng để bàn, đụng vào là nhói
  cactus: (pot = C.coral) =>
    line("M0 10V-20", shade(VENOM, -0.24), 21) +
    line("M-4 0h-13v-10M4 6h14v-14", shade(VENOM, -0.24), 10) +
    line("M-4-22v28M5-24v28", C.paper, 2.2, 'stroke-dasharray="1 7"') +
    circle(2, -33, 5.5, "#ff8fae") +
    shape("M-15 12h30l-5 20h-20z", pot) +
    rect(-18, 8, 36, 8, shade(pot, -0.16), 3),
  // Mặt nạ hai mặt
  mask: (c = C.lilac) =>
    shape("M-25-26Q0-16 25-26Q31 20 0 31Q-31 20-25-26z", C.paper) +
    shape("M0-21Q14-21 25-26Q31 20 0 31z", c) +
    line("M-17-5q5-6 10 0M8-7q5 6 10 0", C.ink, 4) +
    line("M-13 11Q-6 20 0 15Q7 9 13 15", C.ink, 4),
  // La bàn
  compass: (c = C.gold) =>
    rect(-5, -35, 10, 9, c, 3) +
    circle(0, 1, 28, c) +
    circle(0, 1, 22, C.paper) +
    line("M0-16v3M17 1h-3M0 18v-3M-17 1h3", C.grey, 3) +
    g(
      0,
      1,
      shape("M0-16L6 0H-6z", C.red) + shape("M0 16L6 0H-6z", VENOM),
      1,
      38,
    ) +
    circle(0, 1, 2.6, C.ink),
};

/** Một món của cái đầu, tâm (0,0), cao chừng 60. */
export const mind = (kind, ...look) => MIND[kind](...look);

/** Cặp mắt đang hóng. */
export const eyes = each(
  [-11, 11],
  (x) =>
    oval(x, 0, 9, 11.5, C.paper, `stroke="${C.ink}" stroke-width="2.600"`) +
    circle(x - 3, 2, 4.6, C.ink),
);

// ---------- Sếp (Tiền, đất): tiền Việt, đô la, tài khoản ----------

/** Nửa người sếp, đặt vừa vòng tròn bán kính 25. */
const portrait = ({ hair = "#5d6378", tie = C.red, mood = "flat" } = {}) =>
  shape("M-18 18Q-15 7 0 7T18 18A25.5 25.5 0 0 1-18 18z", C.navy) +
  shape("M-6 7L0 14L6 7L0 5z", C.paper) +
  shape("M-2.600 11h5.200l1.600 11-4.200 3.600-4.200-3.600z", tie) +
  circle(-11.5, -4, 2.8, C.skin) +
  circle(11.5, -4, 2.8, C.skin) +
  circle(0, -5, 12, C.skin) +
  shape(
    "M-12.600-5C-15-23 15-23 12.600-5C10-11 6-13 1-13C-4-10-9-11-12.600-5z",
    hair,
  ) +
  ring(-4.6, -4, 3.7, C.ink, 1.6) +
  ring(4.6, -4, 3.7, C.ink, 1.6) +
  line("M-1-4h2", C.ink, 1.6) +
  circle(-4.6, -4, 1.3, C.ink) +
  circle(4.6, -4, 1.3, C.ink) +
  line(mood === "smile" ? "M-4 2q4 3.600 8 0" : "M-3.400 3h6.800", C.ink, 1.7);

/** Ảnh đại diện của sếp trong khung chat. */
export const avatar = (r = 14, who = {}) =>
  g(
    0,
    0,
    circle(0, 0, 30, C.coral) + circle(0, 0, 25.5, C.yellow) + portrait(who),
    +(r / 30).toFixed(3),
  );

/** Dấu đồng (₫), cao chừng 24; vẽ nét để máy nào cũng giống nhau. */
export const dong = (stroke, w = 3) =>
  line("M5-11V6M5 0a5.500 5.500 0 1 1 0-.1M0-7h9M-6 11h12", stroke, w);

const NOTE = { 500: "#2f9fb0", 200: "#cc6650", 100: "#4fa463", 50: "#bd62a0" };

const MONEY = {
  // Tờ polymer in mặt sếp (vẽ kiểu hoạt hình, không chép mẫu tiền thật)
  vnd: ({ value = 500, bust = true, ...who } = {}) => {
    const c = NOTE[value];
    return (
      rect(-39, -20, 78, 40, c, 4) +
      rect(-35, -16, 70, 32, shade(c, 0.66), 2.5) +
      line(
        "M-34 9q8-8 16 0t16 0t16 0t16 0M-34 13q8-8 16 0t16 0t16 0t16 0",
        shade(c, 0.36),
        1.8,
      ) +
      text(-13, 0, `${value}K`, 16, shade(c, -0.42)) +
      circle(-27, 9, 5, C.paper) +
      oval(21, 0, 12, 14.5, shade(c, 0.9)) +
      (bust ? g(21, 0.5, portrait(who), 0.52) : "")
    );
  },
  // Tờ đô la
  usd: ({ value = 100, bust = true, ...who } = {}) =>
    rect(-39, -18, 78, 36, "#4c8a5e", 4) +
    rect(-35, -14, 70, 28, "#dcebcd", 2.5) +
    line("M-32-10h12M-32 10h12M32-10h-12M32 10h-12", "#8fbf8f", 2.4) +
    oval(0, 0, 13, 13.5, "#f5f9e8") +
    ring(0, 0, 13.3, "#4c8a5e", 1.8) +
    (bust ? g(0, 0, portrait(who), 0.5) : "") +
    text(-24, 5.5, "$", 17, "#2f6b45") +
    text(24, 4.5, value, value > 9 ? 12 : 17, "#2f6b45"),
  // Ứng dụng ngân hàng vừa báo tiền về
  bank: ({ fill = C.purple } = {}) =>
    rect(-20, -33, 40, 66, C.ink, 9) +
    rect(-16, -27, 32, 54, C.paper, 5) +
    shape("M-16-9v-13q0-5 5-5h22q5 0 5 5v13z", fill) +
    line("M-10-18h13", C.paper, 3.4) +
    circle(0, -3, 10.5, "#35b36b") +
    g(-0.5, -3, dong(C.paper, 3), 0.62) +
    line("M-9 17h18M-5 23h10", "#35b36b", 3.4),
  // Thẻ ATM
  card: ({ fill = C.navy } = {}) =>
    rect(-34, -21, 68, 42, fill, 7) +
    shape("M34-6V14q0 7-7 7H-8Q20 16 34-6z", shade(fill, 0.22)) +
    rect(-26, -8, 14, 11, C.yellow, 2.5) +
    line("M-26-2.500h14", shade(C.gold, -0.2), 1.6) +
    line("M20-14q4 5 0 10M26-17q6 8 0 16", C.paper, 2.6) +
    line("M-25 12h8M-12 12h8M1 12h8M14 12h8", C.paper, 3.4),
  // Mã QR nhận tiền
  qr: ({ fill = C.red } = {}) =>
    rect(-25, -29, 50, 60, fill, 7) +
    rect(-20, -24, 40, 40, C.paper, 3) +
    each(
      [
        [-16, -20],
        [6, -20],
        [-16, 2],
      ],
      ([x, y]) =>
        rect(x, y, 10, 10, C.ink, 1.5) +
        rect(x + 2.5, y + 2.5, 5, 5, C.paper, 1),
    ) +
    shape(
      "M-3-20h4v5h-4zM-3-12h4v3h-4zM12-6h4v5h-4zM5-7h4v4h-4zM-16-7h5v4h-5zM-4 5h5v3h-5zM4 3h4v5h-4zM11 6h5v6h-5zM-3 10h9v3h-9z",
      C.ink,
    ) +
    circle(0, -4, 6.5, "#35b36b") +
    g(-0.3, -4, dong(C.paper, 3.6), 0.38) +
    line("M-11 23.500h22", C.paper, 3.4),
};
export const money = (kind, options) => MONEY[kind](options);

/** Cọc tiền mới cứng, bó đai giấy; value "usd" là cọc đô la. */
export const wad = (value = 500, who) => {
  const c = NOTE[value] ?? "#4c8a5e";
  return (
    each([0, 1, 2, 3], (i) =>
      rect(-39, 14 - i * 6, 78, 9, shade(c, i % 2 ? -0.24 : 0.24), 3),
    ) +
    g(
      0,
      -18,
      (NOTE[value] ? MONEY.vnd({ value, ...who }) : MONEY.usd(who)) +
        rect(-6, -20, 11, 40, C.paper),
    ) +
    rect(-6, 2, 11, 21, C.pale)
  );
};

/** Heo đất. */
export const piggy = (fill = "#f191aa") =>
  line("M27 2q10-2 8-10t-8 0", shade(fill, -0.2), 4) +
  each([-15, 13], (x) => rect(x - 5, 16, 11, 14, shade(fill, -0.2), 4)) +
  oval(0, 2, 30, 22, fill) +
  shape("M-22-15l-3-15 16 8z", shade(fill, -0.2)) +
  oval(-29, 4, 7, 9.5, shade(fill, 0.28)) +
  circle(-30, 1, 1.7, C.brown) +
  circle(-30, 7, 1.7, C.brown) +
  circle(-17, -4, 3, C.ink) +
  line("M-3-18h16", C.brown, 4.4) +
  g(9, 5, dong(C.paper, 3.4), 0.72);

// ---------- Dấu nhỏ của chất, cao 18, đặt cạnh số trên đỉnh lá ----------

export const MARK = {
  wands:
    shape(
      "M0-9c1 5 7 6 7 12a7 7 0 0 1-14 0c0-3 1-5 3-7c0 2 1 3 2 3c2-2 0-5 2-8z",
      C.coral,
    ) +
    shape(
      "M0 9.500a3.400 3.400 0 0 1-3-5c1-2 2-2 3-4c1 2 3 3 3 5a3.200 3.200 0 0 1-3 4z",
      C.yellow,
    ),
  cups:
    line("M1-6l4-5", C.coral, 2.4) +
    shape("M-7-7h14l-2 16.500h-10z", GLASS) +
    shape("M-6.400-2h12.800l-1.400 11.500h-10z", C.teal),
  swords: g(
    0,
    0.5,
    shape(HORSE, VENOM) +
      circle(-8, -13, 4, C.ink) +
      rect(-20, 25, 40, 7, C.paper, 3),
    0.33,
  ),
  pentacles: rect(-11, -6.5, 22, 13, "#5cc07f", 2.5) + circle(0, 0, 4, C.paper),
};
