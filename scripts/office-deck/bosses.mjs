import {
  C,
  CAST,
  banhchung,
  bg,
  blossoms,
  buffalo,
  circle,
  clouds,
  each,
  g,
  hills,
  line,
  lixi,
  nonla,
  oval,
  person,
  phone,
  plant,
  rect,
  shade,
  shape,
  star,
  stars,
  stool,
  text,
} from "./kit.mjs";
import {
  awning,
  board,
  car,
  clock,
  desk,
  drink,
  files,
  hotpot,
  lid,
  on,
  pane,
  pendant,
  plate,
  safe,
  shelf,
  table,
  times,
  wallet,
  walls,
} from "./props.mjs";
import { DRINK, avatar, dong, due, mind, money, piggy, wad } from "./suits.mjs";

/** Tiền ló ra khỏi ví: chỉ thấy mép trên của mấy tờ. */
const notes = (n = 2) =>
  times(n, (i) =>
    g((i - (n - 1) / 2) * 5, -42 - i * 5, money("vnd", { bust: false }), 0.84),
  );

/** Khay hóa đơn của quán. */
const billTray = (inside = "") =>
  rect(-48, -9, 96, 9, "#8a3f3f", 4) + rect(-42, -13, 84, 6, C.ink, 3) + inside;

/** Tờ giấy có con số: thư mời, bảng lương. */
const offer = (w, h) =>
  rect(-w / 2, -h / 2, w, h, C.paper, 3) +
  circle(-w / 2 + 16, -h / 2 + 16, 8, C.coral) +
  line(
    `M${-w / 2 + 32} ${-h / 2 + 13}h${w - 46}M${-w / 2 + 32} ${-h / 2 + 21}h${w - 60}M${-w / 2 + 12} ${-h / 2 + 38}h${w - 24}`,
    C.grey,
    3.6,
  ) +
  rect(-w / 2 + 12, -h / 2 + 48, w - 24, 26, "#d9f0de", 5) +
  g(
    0,
    -h / 2 + 61,
    line("M-24 0h.1M-14 0h.1M-4 0h.1", C.green, 8) +
      g(16, 0, dong(C.green, 3.4), 0.86),
  ) +
  line(`M${-w / 2 + 12} ${h / 2 - 14}h${w * 0.3}`, C.grey, 3.6) +
  g(w / 2 - 20, h / 2 - 18, star(11, C.red));

/** Cây quất trong chậu, đáy chậu ở y = 0. */
const kumquat = (fruit) =>
  line("M0-40V-66", C.brown, 8) +
  circle(0, -104, 44, C.green) +
  circle(-22, -80, 24, C.green) +
  circle(22, -80, 24, "#4a9c68") +
  circle(6, -120, 28, "#4a9c68") +
  each(
    [
      [-24, -120],
      [4, -134],
      [26, -108],
      [-4, -102],
      [-30, -86],
      [14, -78],
      [-10, -72],
      [34, -84],
    ],
    ([x, y], i) => circle(x, y, 7.5, fruit[i % fruit.length]),
  ) +
  shape("M-28-42h56l-8 42h-40z", C.blue) +
  rect(-32, -48, 64, 10, shade(C.blue, 0.24), 4);

/** Chất Sếp (Tiền, đất): tiền trong ví, trong két, ở cây ATM, trên khay hóa đơn. */
export const bosses = {
  // Ngồi ở nhà mở thư mời, con số in hẳn hoi; cái ví trên bàn thì vẫn đang mỏng.
  pentacles01: () =>
    walls("#cfe8b8", C.brown, 500) +
    pane(
      28,
      54,
      88,
      104,
      "#cdeaff",
      shape("M0 78Q24 58 48 74T88 66V104H0z", "#8fcf8b"),
    ) +
    shelf(240, 118, 108, "#a9744f") +
    g(206, 108, plant(C.coral), 0.6) +
    g(258, 118, files(2, 50, 2)) +
    person({
      ...CAST[1],
      x: 157,
      y: 250,
      s: 1.3,
      legs: "",
      mood: "laugh",
      arms: ["-22 16 -54 44 -42 74", "-22 16 -54 44 -42 74"],
    }) +
    desk(408, "#b9784a", 0) +
    g(157, 342, offer(112, 124)) +
    circle(102, 346, 12, C.skin) +
    circle(212, 346, 12, C.skin) +
    g(50, 408, wallet(), 0.94) +
    drink(272, 408, "coffee", 1.05),

  // Một cổ đeo hai thẻ, hai tay hai máy, hai sếp cùng gọi.
  pentacles02: () =>
    walls("#ffe0a8", C.brown, 500) +
    g(62, 86, clock(9, 0)) +
    g(252, 84, line("M0-31V-40", C.brown, 4) + due("calendar", C.red)) +
    person({
      ...CAST[8],
      x: 157,
      y: 252,
      s: 1.36,
      shirt: C.paper,
      legs: "",
      mood: "worry",
      arms: ["-22 16 -58 38 -58 -8", "-22 16 -58 38 -58 -8"],
      hold: [C.coral, C.blue].map((c, i) =>
        g(
          i ? 4 : -4,
          -30,
          line("M-31-20q-7 13 0 27M31-20q7 13 0 27", c, 5) +
            phone(
              g(0, -10, avatar(14, i ? { hair: "#8a3a1c", tie: C.blue } : {})) +
                circle(-9, 20, 6, C.coral) +
                circle(9, 20, 6, "#4fd08a"),
              shade(c, -0.35),
            ),
          0.94,
          i ? 5 : -5,
        ),
      ),
      over:
        line("M-16 3L-14 44", C.coral, 5) +
        line("M-6 6L-14 44", C.coral, 5) +
        line("M6 6L14 44M16 3L14 44", C.blue, 5) +
        each(
          [
            [-14, C.coral],
            [14, C.blue],
          ],
          ([x, c]) =>
            rect(x - 11, 44, 22, 28, c, 3) +
            rect(x - 7, 49, 14, 11, C.paper, 2) +
            line(`M${x - 6} 66h12`, C.paper, 3),
        ),
    }) +
    desk(402, "#b9784a", 0) +
    g(62, 402, files(4, 66)) +
    g(157, 402, lid(), 1.06) +
    g(256, 402, files(4, 66, 3)),

  // Ba người ba nghề cúi xuống cùng một bản vẽ, chụm tay ở giữa.
  pentacles03: () =>
    walls("#bfe0c4", C.brown, 500) +
    board(
      64,
      42,
      186,
      96,
      line(
        "M22 76L52 36L82 76zM104 76V28H164V76zM104 44H164M124 28V76M144 28V76",
        C.blue,
        4.5,
      ) + line("M12 84h162", C.grey, 4),
    ) +
    person({
      ...CAST[7],
      x: 157,
      y: 246,
      s: 1.2,
      legs: "",
      mood: "laugh",
      arms: ["hip", "-22 16 -46 40 0 48"],
    }) +
    person({
      ...CAST[6],
      x: 54,
      y: 278,
      s: 1.24,
      shirt: "#ffb35c",
      mood: "smile",
      look: 8,
      tilt: 6,
      arms: ["hip", "-22 16 -44 44 -76 44"],
      hat:
        shape("M-34-8q-2-36 34-36t34 36z", C.yellow) +
        rect(-40, -13, 80, 9, shade(C.yellow, -0.16), 4) +
        rect(-5, -46, 10, 36, shade(C.yellow, -0.16), 4),
    }) +
    person({
      ...CAST[3],
      x: 260,
      y: 278,
      s: 1.24,
      mood: "smile",
      look: -8,
      tilt: -6,
      arms: ["-22 16 -44 44 -76 38", "hip"],
    }) +
    shape("M26 380H288L330 408H-16z", "#cf9160") +
    desk(408, "#b9784a", 0) +
    shape("M66 407L92 383H222L248 407z", C.blue) +
    line("M94 401L106 389H152L160 401zM180 401V389H208L218 401", C.paper, 3) +
    drink(36, 398, "tea", 0.86) +
    g(
      282,
      398,
      line("M0-4V-46", C.yellow, 9) +
        shape("M-4.500-46h9l-4.500-10z", C.wood) +
        rect(-14, -26, 28, 26, C.coral, 4),
    ),

  // Heo ôm trong tay, két mở có mấy cọc, đèn tắt bớt, túi trà phơi lại để mai pha tiếp.
  pentacles04: () =>
    walls("#a8b88a", C.brown, 500) +
    g(56, 0, pendant(44, "#7a8a5e", false)) +
    g(258, 0, pendant(44, "#7a8a5e", false)) +
    line("M8 128H128", C.ink, 3) +
    each(
      [34, 72, 108],
      (x, i) =>
        line(`M${x} 128v16`, C.paper, 2.4) +
        rect(x - 4, 122, 8, 12, C.yellow, 2) +
        shape(`M${x - 11} 150l11-8 11 8v20h-22z`, i ? "#c9a368" : "#dcc394"),
    ) +
    g(
      262,
      388,
      safe(
        g(-22, -34, wad(500, { bust: false }), 0.5) +
          g(22, -34, wad(200, { bust: false }), 0.5) +
          g(0, -62, wad("usd", { bust: false }), 0.5),
      ),
      0.98,
    ) +
    person({
      ...CAST[4],
      x: 130,
      y: 256,
      s: 1.36,
      shirt: C.ink,
      tie: C.red,
      legs: "",
      mood: "flat",
      arms: ["", ""],
    }) +
    g(130, 346, piggy(), 1.3) +
    line(
      "M100 278L64 330L94 368M160 278L196 330L164 372",
      shade(C.ink, 0.1),
      23,
    ) +
    circle(96, 368, 12.5, C.skin) +
    circle(162, 372, 12.5, C.skin) +
    desk(400, "#8a5f3a", 0) +
    on(44, 400, mind("calc"), 0.86, 32) +
    drink(236, 400, "tea", 0.8),

  // Cuối tháng, mở ví ra trống trơn trước cây ATM; ngay cạnh có cửa hàng còn sáng đèn.
  pentacles05: () =>
    bg("#27315f") +
    stars([
      [30, 40, 2],
      [96, 28, 2.5],
      [220, 36, 2],
      [292, 52, 2.5],
    ]) +
    rect(0, 92, 314, 320, "#3a4680") +
    rect(0, 412, 314, 88, "#59649a") +
    // cửa hàng tiện lợi
    rect(172, 168, 142, 244, C.yellow) +
    rect(182, 178, 122, 224, "#fff3cf") +
    each([226, 278, 330], (y) => rect(182, y, 122, 7, C.wood)) +
    each(
      [
        [196, 226, C.coral],
        [222, 226, C.coral],
        [248, 226, C.teal],
        [274, 226, C.teal],
        [198, 278, C.yellow],
        [226, 278, C.lilac],
        [254, 278, C.lilac],
        [282, 278, C.coral],
      ],
      ([x, y, c]) => rect(x - 9, y - 26, 20, 26, c, 3),
    ) +
    awning(166, 166, 6, C.red, C.paper) +
    // cây ATM
    rect(16, 176, 106, 236, "#4a7dff", 8) +
    rect(16, 176, 106, 36, "#2b52c4", 8) +
    text(69, 203, "ATM", 26, C.paper) +
    rect(28, 224, 82, 58, C.ink, 5) +
    text(58, 263, "0", 30, C.coral) +
    g(82, 254, dong(C.coral, 4), 1.05) +
    rect(30, 296, 78, 9, C.ink, 4) +
    person({
      ...CAST[0],
      x: 146,
      y: 262,
      s: 1.2,
      shirt: C.teal,
      mood: "worry",
      arms: ["-22 16 -50 46 -34 62", "-22 16 -50 46 -34 62"],
    }) +
    g(146, 366, wallet(), 1.06) +
    circle(106, 342, 11.5, C.skin) +
    circle(186, 342, 11.5, C.skin),

  // Sếp mở ví đặt tiền lên khay, cả bàn vừa gắp vừa nâng ly cảm ơn.
  pentacles06: () =>
    walls("#ffcf9e", C.brown, 500) +
    g(84, 0, pendant(40, C.red)) +
    g(230, 0, pendant(40, C.red)) +
    person({
      ...CAST[4],
      x: 157,
      y: 206,
      s: 1.3,
      shirt: C.navy,
      tie: C.red,
      legs: "",
      mood: "laugh",
      arms: ["-22 16 -50 44 -14 60", "-22 16 -54 46 -30 74"],
      hold: [g(-4, 20, wallet(notes(2)), 0.72), ""],
    }) +
    person({
      ...CAST[5],
      x: 30,
      y: 300,
      s: 1.08,
      mood: "laugh",
      look: 8,
      arms: ["hip", "-22 16 -48 10 -44 -34"],
      hold: ["", g(0, -8, DRINK.boba, 0.76)],
    }) +
    person({
      ...CAST[2],
      x: 286,
      y: 300,
      s: 1.08,
      mood: "laugh",
      look: -8,
      arms: ["-22 16 -48 10 -44 -34", "hip"],
      hold: [g(0, -8, DRINK.beer, 0.76), ""],
    }) +
    desk(404, "#b9784a", 0) +
    g(
      196,
      404,
      billTray(
        g(0, -26, money("vnd"), 0.9, -4) +
          g(6, -40, money("vnd", { bust: false }), 0.9, 5),
      ),
    ) +
    g(98, 404, hotpot, 0.62) +
    g(276, 404, plate()),

  // Tưới cây quất trên bậu cửa, quả đã bắt đầu chín; tờ lịch vẫn chưa tới ngày.
  pentacles07: () =>
    walls("#cfe8b8", "#8fb277", 430) +
    pane(
      150,
      60,
      132,
      160,
      "#cdeaff",
      clouds([
        [44, 40, 0.42],
        [100, 74, 0.36],
      ]),
    ) +
    g(62, 102, line("M0-31V-40", C.brown, 4) + due("calendar", C.red), 1.1) +
    table(238, 372, 140, 462, "#a9744f") +
    g(242, 372, kumquat(["#ffa62e", "#ffa62e", "#b9d94f"]), 1.12) +
    person({
      ...CAST[7],
      x: 92,
      y: 254,
      s: 1.18,
      shirt: C.coral,
      mood: "smile",
      look: 8,
      arms: ["hip", "-22 16 -46 40 -46 12"],
      hold: [
        "",
        g(
          10,
          6,
          line("M-16-8q-18-2-16 14t18 12", C.teal, 6) +
            rect(-18, -14, 36, 34, C.teal, 5) +
            line("M16 12L38-6", C.teal, 7) +
            line("M33-11l10 10", C.teal, 6),
          1,
          14,
        ),
      ],
    }) +
    line(
      "M196 280q10 8 13 40M190 284q8 8 11 38M202 277q11 8 15 42",
      "#7cc8ee",
      3.6,
    ),

  // Khăn vắt vai, cặm cụi làm từng cái; biểu đồ trên tường mỗi ngày nhích lên một nấc.
  pentacles08: () =>
    walls("#ffd58a", C.brown, 500) +
    board(
      42,
      42,
      230,
      132,
      text(40, 28, "KPI", 24, C.ink) +
        times(8, (i) =>
          rect(
            20 + i * 25,
            116 - (18 + i * 10),
            17,
            18 + i * 10,
            i < 7 ? "#58ad73" : C.coral,
            3,
          ),
        ) +
        line("M12 118h206", C.grey, 4) +
        g(203, 16, star(11, C.gold)),
    ) +
    person({
      ...CAST[8],
      x: 157,
      y: 268,
      s: 1.32,
      shirt: C.blue,
      legs: "",
      mood: "flat",
      arms: ["-22 16 -54 46 -34 84", "-22 16 -54 46 -34 84"],
      over:
        line("M-25 52L-19 7Q0 16 19 7L25 40", C.paper, 15) +
        line("M-31 43h12M20 31h12", C.coral, 4),
    }) +
    line("M108 212q-7 9-2 15q7 5 8-3q0-6-6-12z", "#8fd0ee", 3) +
    desk(402, "#a9744f", 0) +
    g(157, 402, lid(), 1.08) +
    g(48, 402, files(6, 66, 1)) +
    g(262, 402, files(2, 62, 4)) +
    drink(262, 378, "tea", 0.76),

  // Chiều trong vườn nhà mình: ghế mây, trái dừa, túi xách tự mua.
  pentacles09: () =>
    bg("#bfe6ff") +
    circle(48, 74, 26, C.yellow) +
    clouds([[232, 84, 0.7]]) +
    rect(176, 128, 138, 190, "#fff3df") +
    shape("M164 132L245 78L326 132z", C.coral) +
    rect(196, 160, 36, 44, "#8ec8f2", 3) +
    rect(256, 160, 36, 44, "#8ec8f2", 3) +
    rect(222, 232, 46, 86, C.brown, 3) +
    each([18, 58, 98, 138], (x, i) =>
      circle(x, 300, 34, i % 2 ? "#58ad73" : C.green),
    ) +
    rect(0, 306, 314, 194, "#8fcf8b") +
    line("M0 340h314", "#7cc191", 5) +
    // ghế mây lưng tròn
    circle(130, 246, 88, "#d9a06a") +
    circle(130, 246, 72, "#e8bb86") +
    rect(66, 366, 128, 26, "#d9a06a", 12) +
    line("M80 388L70 452M180 388L190 452", "#b9784a", 9) +
    person({
      ...CAST[9],
      x: 130,
      y: 262,
      s: 1.26,
      shirt: C.purple,
      dress: true,
      pants: CAST[9].skin,
      shoes: C.red,
      legs: "sit",
      glasses: "sun",
      mood: "smile",
      arms: ["-22 16 -52 44 -40 84", "-22 16 -52 40 -56 4"],
      hold: ["", g(2, -8, DRINK.coconut, 0.84)],
      over: line("M-13 5Q0 30 13 5", C.yellow, 5) + circle(0, 19, 5, C.gold),
      hat:
        oval(0, -21, 58, 11, "#ecd08f") +
        shape("M-28-22q2-30 28-30t28 30z", "#ecd08f") +
        line("M-27-25q27 8 54 0", C.red, 6),
    }) +
    table(256, 372, 96, 458, "#fffaf0") +
    g(
      252,
      372,
      line("M-16-38q0-26 16-26t16 26", shade(C.red, -0.2), 6) +
        rect(-32, -40, 64, 40, C.red, 7) +
        rect(-6, -26, 12, 10, C.yellow, 2),
    ),

  // Phòng khách ngày Tết: cây mai treo lì xì, ông bà, con, cháu quanh bánh chưng.
  pentacles10: () =>
    walls("#ffe0a8", C.brown, 500) +
    // cây mai trong chậu
    line(
      "M262 330Q258 230 244 176M254 232Q276 190 288 148M250 206Q222 176 214 134M282 170Q292 150 302 146",
      C.brown,
      8,
    ) +
    blossoms([
      [244, 168, 1.2],
      [288, 140, 1.25],
      [212, 126, 1.2],
      [262, 142, 1],
      [234, 134, 0.9],
      [300, 172, 1],
      [226, 160, 0.9],
      [276, 188, 1],
      [246, 206, 0.8],
      [304, 130, 0.8],
    ]) +
    g(222, 186, line("M0-32V-22", C.red, 2.6) + lixi(), 0.72) +
    g(280, 220, line("M0-32V-22", C.red, 2.6) + lixi(), 0.72) +
    rect(42, 44, 78, 78, C.red, 4) +
    g(81, 83, g(0, 0, star(26, C.yellow, 8, 0.7)) + circle(0, 0, 11, C.red)) +
    person({
      ...CAST[5],
      x: 196,
      y: 262,
      s: 1.08,
      shirt: C.coral,
      legs: "",
      mood: "laugh",
      look: -4,
      arms: ["-22 16 -50 34 -51 0", "hip"],
      hold: [g(-1, -18, money("bank"), 0.92), ""],
    }) +
    person({
      x: 66,
      y: 264,
      s: 1.1,
      shirt: "#8a5a45",
      hair: "#eceff8",
      cut: "bun",
      legs: "",
      mood: "laugh",
      look: 6,
      arms: ["hip", "-22 16 -46 46 -44 60"],
      hold: ["", g(2, -20, lixi(), 0.9, 10)],
    }) +
    person({
      ...CAST[2],
      x: 134,
      y: 330,
      s: 0.82,
      shirt: C.yellow,
      legs: "",
      mood: "laugh",
      look: -4,
      arms: ["-22 16 -46 30 -42 -6", "hip"],
    }) +
    shape("M232 330h60l-8 74h-44z", C.blue) +
    desk(400, "#a8623f", 0) +
    g(66, 376, banhchung, 0.92) +
    g(150, 400, plate(["#ffa62e", "#ffa62e", "#ffa62e", "#ffa62e"]), 1.2) +
    g(
      228,
      400,
      line("M-4-6L4-30M8-6L14-28", C.brown, 0.1) + wallet(notes(3), C.red),
      0.86,
    ),

  // Giấy khen treo kín, tay cầm bằng, cổ đeo huy chương, tiền thưởng thì bỏ heo.
  pentacles11: () =>
    walls("#bfe0f5", C.brown, 500) +
    each(
      [58, 157, 256],
      (x, i) =>
        rect(x - 38, 44, 76, 56, C.gold, 4) +
        rect(x - 32, 50, 64, 44, C.paper) +
        line(`M${x - 16} 64h32M${x - 22} 74h44`, C.grey, 3.4) +
        g(x, 86, star(8, [C.red, C.coral, C.red][i])),
    ) +
    shelf(60, 214, 104, "#a9744f") +
    shelf(254, 214, 104, "#a9744f") +
    g(60, 214, cup(C.yellow)) +
    g(254, 214 - 30 * 0.94, piggy(), 0.94) +
    person({
      ...CAST[0],
      x: 157,
      y: 258,
      s: 1.32,
      shirt: C.paper,
      legs: "",
      glasses: "round",
      mood: "smile",
      arms: ["-22 16 -56 48 -46 78", "-22 16 -56 48 -46 78"],
      over:
        line("M-14 4L0 36L14 4", C.red, 6) +
        circle(0, 42, 12, C.yellow) +
        g(0, 42, star(7, C.gold)),
    }) +
    desk(420, "#a9744f", 0) +
    g(
      157,
      370,
      rect(-62, -38, 124, 80, C.gold, 4) +
        rect(-55, -31, 110, 66, C.paper) +
        line("M-24-16h48M-36-2h72M-30 10h60", C.grey, 4) +
        g(34, 22, star(12, C.red)),
    ) +
    circle(94, 366, 12.5, C.skin) +
    circle(220, 366, 12.5, C.skin) +
    g(270, 420, files(3, 58, 2)) +
    g(44, 420, files(2, 58, 4)),

  // Xắn quần đi cày cùng con trâu, luống nào cũng thẳng.
  pentacles12: () =>
    bg("#bfe6ff") +
    circle(254, 78, 28, C.yellow) +
    clouds([[74, 84, 0.7]]) +
    hills(236, "#8fcf8b", "#5cb06c") +
    rect(0, 310, 314, 190, "#a8703f") +
    each([334, 366, 402, 442, 484], (y) =>
      line(`M-10 ${y}q26-9 52 0t52 0t52 0t52 0t52 0t60 0`, "#8f5a30", 6),
    ) +
    line("M108 336L160 316", C.brown, 7) +
    g(196, 282, buffalo(), 0.82) +
    person({
      ...CAST[8],
      x: 62,
      y: 226,
      s: 1.08,
      shirt: C.paper,
      tie: C.red,
      pants: C.navy,
      shoes: CAST[8].skin,
      legs: "walk",
      mood: "smile",
      look: 8,
      arms: ["-22 16 -26 52 26 66", "-22 16 -46 44 -42 62"],
      hat: nonla,
      over: line("M-27 128L-42 150M29 126L30 156", CAST[8].skin, 14),
    }) +
    line("M88 300L116 338L100 372", C.brown, 9) +
    shape("M92 362l30 14q-14 22-36 16z", C.grey) +
    line("M20 392q26-10 52 0t36 4", "#7a4826", 9),

  // Két mở đếm đủ từng cọc, chìa khóa giữ trong tay, ngăn bàn luôn có hộp bánh.
  pentacles13: () =>
    walls("#c3d9a0", C.brown, 500) +
    g(
      252,
      384,
      safe(
        rect(-50, -72, 100, 6, "#59649a") +
          g(-22, -96, wad("usd", { bust: false }), 0.5) +
          g(24, -96, wad(500, { bust: false }), 0.5) +
          g(-22, -34, wad(200, { bust: false }), 0.5) +
          g(24, -34, wad(100, { bust: false }), 0.5),
      ),
      1.12,
    ) +
    g(60, 84, clock(8, 0)) +
    person({
      ...CAST[7],
      x: 112,
      y: 250,
      s: 1.34,
      shirt: C.coral,
      legs: "",
      mood: "smile",
      arms: ["-22 16 -52 46 -30 78", "-22 16 -52 38 -48 0"],
      hold: [
        "",
        circle(0, -14, 13, "none", `stroke="${C.gold}" stroke-width="5"`) +
          each([-24, 0, 24], (r) =>
            g(
              0,
              -4,
              line("M0 6V34M0 26h7M0 33h8", r ? C.gold : C.grey, 5),
              1,
              r,
            ),
          ),
      ],
    }) +
    desk(400, "#a9744f", 0) +
    g(
      56,
      400,
      rect(-44, -8, 88, 8, C.paper, 2) +
        line("M-34-4h26M4-4h28", C.grey, 3) +
        line("M34-12L6-26", C.red, 5),
    ) +
    on(140, 400, mind("calc"), 0.8, 32) +
    g(
      248,
      400,
      circle(-14, -26, 9, "#d9923b") +
        circle(6, -28, 9, "#e0b36a") +
        circle(22, -24, 8, "#d9923b") +
        rect(-34, -24, 68, 24, C.blue, 5) +
        rect(-34, -24, 68, 7, shade(C.blue, 0.3), 3),
    ),

  // Áo ba lỗ, ghế nhựa, ly trà đá; số dư trong máy và chiếc xe đợi sau lưng thì khác.
  pentacles14: () =>
    bg("#ffe0b0") +
    rect(0, 70, 314, 250, "#f2b37a") +
    awning(-10, 96, 12, C.teal, C.paper) +
    rect(0, 320, 314, 180, "#a9b2cc") +
    rect(0, 312, 314, 10, "#8b93b5") +
    g(214, 318, car(C.ink), 1.02) +
    person({
      ...CAST[6],
      x: 60,
      y: 206,
      s: 0.72,
      shirt: C.ink,
      pants: C.ink,
      shoes: C.ink,
      mood: "smile",
      tie: C.paper,
      arms: ["down", "down"],
      hat:
        shape("M-33-14q0-24 33-24t33 24z", C.ink) +
        rect(-36, -16, 72, 7, C.grey, 3),
    }) +
    g(150, 426, stool(C.blue), 1.24) +
    person({
      x: 150,
      y: 300,
      s: 1.24,
      shirt: C.paper,
      pants: "#5a68ad",
      shoes: C.brown,
      hair: "#5d6378",
      legs: "sit",
      mood: "smile",
      glasses: "round",
      arms: ["", ""],
      over:
        line("M-24 20L-52 48L-44 14M24 20L52 48L42 6", C.skin, 15) +
        line("M-30 128L-36 146M30 128L36 146", C.skin, 15),
    }) +
    g(94, 304, g(0, -8, DRINK.tea, 0.96)) +
    circle(95, 316, 11.5, C.skin) +
    g(
      206,
      288,
      phone(
        text(0, -8, "99", 17, C.green) +
          text(0, 9, "999", 17, C.green) +
          g(0, 22, dong(C.green, 3.4), 0.6),
        "#dff3e4",
      ),
      0.96,
    ) +
    circle(202, 308, 11.5, C.skin) +
    table(264, 420, 76, 486, C.red) +
    drink(248, 420, "tea", 0.72) +
    on(282, 420, money("qr"), 0.72, 31),
};

/** Cúp vàng, đáy ở y = 0. */
function cup(fill) {
  return (
    line(
      "M-14-56q-18 0-12 18t18 12M14-56q18 0 12 18t-18 12",
      shade(fill, -0.16),
      5,
    ) +
    shape("M-18-64h36q2 38-14 44v10h-8v-10q-16-6-14-44z", fill) +
    rect(-16, -11, 32, 11, C.brown, 3) +
    g(0, -46, star(8, C.paper))
  );
}
