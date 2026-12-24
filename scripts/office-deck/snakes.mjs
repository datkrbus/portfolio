import {
  C,
  CAST,
  bg,
  bubble,
  circle,
  cloud,
  each,
  g,
  head,
  line,
  noodles,
  oval,
  person,
  phone,
  plant,
  rect,
  shade,
  shape,
  star,
  text,
} from "./kit.mjs";
import {
  behind,
  binders,
  board,
  clock,
  desk,
  doorway,
  drink,
  files,
  hug,
  lamp,
  lid,
  lift,
  monitor,
  on,
  pane,
  pendant,
  sheet,
  skyline,
  table,
  walls,
} from "./props.mjs";
import { DRINK, VENOM, avatar, mind, piece } from "./suits.mjs";

const LEAF = shade(VENOM, -0.24);

/** Mưa ngoài cửa kính. */
const RAIN = line(
  "M18 16l-5 18M44 8l-5 18M72 22l-5 18M30 52l-5 18M62 58l-5 18M90 48l-5 18",
  C.paper,
  3,
  'opacity=".6"',
);

/** Phép tính viết trong bong bóng hay trên bảng. */
const sum = (a, size, fill = C.ink) =>
  text(0, size * 0.35, `1+1=${a}`, size, fill);

/** Hộp bánh kem mở nắp, đã mất một miếng; đáy ở y = 0. */
const cakebox =
  rect(-50, -74, 100, 66, shade(C.paper, -0.1), 4) +
  shape("M-36-10v-22q0-8 8-8h28v30zM12-10v-14l24-10v24z", "#ff9fb3") +
  shape("M-36-10v-12h36v12zM12-10v-7l24-6v13z", C.paper) +
  circle(-20, -44, 5, C.red) +
  rect(-52, -12, 104, 12, C.paper, 3);

/** Bàn cờ đặt trên bàn, nhìn ngang; quân đứng ở y = -12. */
const chessboard = (w, men) =>
  men +
  rect(-w / 2, -12, w, 12, C.ink, 2) +
  line(`M${-w / 2 + 8}-6H${w / 2 - 6}`, C.paper, 6, 'stroke-dasharray="1 15"');

/** Chất Rắn Độc (Kiếm, khí): cái đầu tính toán và cái miệng. */
export const snakes = {
  // Ai ăn vụng bánh? Vụn bánh rải tới tận tấm rèm, dưới rèm thò đôi giày.
  swords01: () =>
    walls("#cfc4f2", "#8f7cc8", 410) +
    line("M186 44H304", C.brown, 8) +
    shape(
      "M196 44H296V428q-12 8-24 0t-26 0t-26 0t-24 0V300q-14-40 0-90z",
      LEAF,
    ) +
    line("M220 60V414M246 60V414M272 60V414", shade(LEAF, -0.2), 5) +
    oval(222, 436, 18, 9, C.red) +
    oval(262, 436, 18, 9, C.red) +
    circle(196, 262, 9, C.skin) +
    circle(196, 279, 9, C.skin) +
    table(66, 344, 128, 440, "#a9744f") +
    g(56, 344, cakebox, 0.94) +
    each(
      [
        [112, 338, 4],
        [122, 341, 3],
        [138, 446, 4],
        [158, 458, 5],
        [180, 448, 4],
        [198, 456, 4],
        [116, 456, 5],
      ],
      ([x, y, r]) => circle(x, y, r, "#ffb3c4"),
    ) +
    person({
      ...CAST[7],
      x: 124,
      y: 220,
      s: 1.14,
      shirt: C.navy,
      pants: C.ink,
      mood: "smile",
      look: 8,
      tilt: 7,
      arms: ["hip", "-22 16 -46 40 -42 14"],
      hold: ["", g(4, -26, mind("lens", C.brown), 1, 12)],
    }),

  // Hai bên rỉ tai hai đáp số; người ngồi giữa cầm sẵn máy tính trên tay mà một mắt nhắm một mắt mở.
  swords02: () =>
    walls("#b9c7ee", C.brown, 500) +
    g(74, 104, bubble(112, 58, C.paper, sum(2, 27), -1)) +
    g(242, 104, bubble(112, 58, C.paper, sum(3, 27, C.red), 1)) +
    person({
      ...CAST[8],
      x: 46,
      y: 262,
      s: 1.08,
      mood: "smile",
      look: 9,
      tilt: 8,
      arms: ["hip", "-22 16 -46 34 -32 -18"],
    }) +
    person({
      ...CAST[9],
      x: 268,
      y: 262,
      s: 1.08,
      mood: "smile",
      look: -9,
      tilt: -8,
      arms: ["-22 16 -46 34 -32 -18", "hip"],
    }) +
    person({
      ...CAST[0],
      x: 157,
      y: 278,
      s: 1.3,
      shirt: LEAF,
      legs: "",
      mood: "peek",
      arms: ["-22 16 -52 48 -24 74", "-22 16 -52 48 -24 74"],
      over: g(0, 64, mind("calc"), 1.06),
    }) +
    desk(400, "#8a5a45", 0) +
    g(92, 400, files(3, 60, 1)) +
    drink(238, 400, "tea", 0.9),

  // Mặt thì cười, tay vòng qua ôm; sau lưng đang ghim tấm bia lên áo người ta.
  swords03: () =>
    walls("#aebbe6", "#7f8cc4", 420) +
    pane(24, 60, 100, 96, "#7f8fd0", RAIN) +
    g(
      260,
      104,
      rect(-36, -42, 72, 84, C.brown, 3) +
        rect(-29, -35, 58, 70, C.cream) +
        g(0, 0, mind("mask"), 0.8),
    ) +
    person({
      ...CAST[8],
      x: 194,
      y: 214,
      s: 1.22,
      shirt: C.purple,
      mood: "wink",
      look: -4,
      tilt: -8,
      arms: ["", ""],
    }) +
    behind({
      ...CAST[5],
      x: 132,
      y: 240,
      s: 1.22,
      shirt: C.yellow,
      hair: "#c98a4a",
      cut: "bun",
      arms: ["", ""],
      over: line("M-22 16L-42 44M22 16L40 40", shade(C.yellow, -0.14), 17),
    }) +
    g(
      130,
      316,
      rect(-30, -30, 60, 60, C.paper, 3) +
        circle(0, 2, 21, C.red) +
        circle(0, 2, 14, C.paper) +
        circle(0, 2, 7, C.red) +
        circle(-23, -23, 5, C.blue) +
        circle(23, -23, 5, C.blue),
      1,
      -4,
    ) +
    line("M224 240L226 330L168 344", shade(C.purple, -0.14), 21) +
    line("M158 340L150 338", C.blue, 12) +
    circle(163, 343, 11.5, CAST[8].skin) +
    line("M112 250L100 268", shade(C.purple, -0.14), 21) +
    circle(98, 272, 11.5, CAST[8].skin),

  // Mười hai giờ trưa: tắt đèn, kéo rèm, bung giường xếp ngủ một giấc.
  swords04: () =>
    walls("#7f8bcb", "#59639f", 372) +
    pane(
      30,
      50,
      108,
      110,
      "#aab4e4",
      line(
        "M4 14H104M4 32H104M4 50H104M4 68H104M4 86H104M4 102H104",
        "#dfe5f7",
        9,
        'stroke-linecap="butt"',
      ),
    ) +
    g(176, 96, clock(12, 20)) +
    g(248, 0, pendant(56, "#5a68ad", false)) +
    table(222, 262, 164, 384, "#6d5a78") +
    g(
      196,
      262,
      rect(-42, -8, 84, 8, "#c9d0e6", 3) + g(-4, -20, mind("glasses"), 0.72),
    ) +
    on(272, 262, mind("cube"), 0.76, 32) +
    line("M52 392L34 448M52 392M262 392L280 448M157 396V446", C.ink, 7) +
    rect(18, 378, 278, 18, C.blue, 8) +
    rect(26, 348, 74, 32, C.paper, 13) +
    g(
      74,
      330,
      head({ ...CAST[2], mood: "shut" }) +
        rect(-28, -9, 56, 19, LEAF, 8) +
        line("M-16 0q5 4 10 0M6 0q5 4 10 0", C.ink, 3),
      1.04,
      -90,
    ) +
    shape(
      "M106 380V340Q106 316 134 316H226Q250 316 256 334Q286 322 292 350V380z",
      C.coral,
    ) +
    line("M150 318q-8 30 0 60M212 318q-6 30 2 60", shade(C.coral, -0.14), 5) +
    text(118, 288, "z", 22, C.paper) +
    text(138, 262, "z", 28, C.paper) +
    text(162, 232, "z", 34, C.paper) +
    oval(200, 458, 20, 8, C.ink) +
    oval(236, 464, 20, 8, C.ink),

  // Thắng ván cờ thì cả hội cũng bỏ đi, còn một mình với hộp cơm.
  swords05: () =>
    walls("#c3d9a0", "#86a865", 350) +
    g(74, 350, doorway(112, 256, "#fff0c4", "", "#8a5a45")) +
    each(
      [
        [52, 194, 1],
        [106, 206, 4],
      ],
      ([x, y, who]) =>
        behind({
          ...CAST[who],
          x,
          y,
          s: 0.9,
          legs: "walk",
          arms: ["down", "down"],
        }),
    ) +
    g(258, 92, clock(12, 10)) +
    person({
      ...CAST[2],
      x: 216,
      y: 266,
      s: 1.22,
      mood: "laugh",
      arms: ["-22 16 -52 4 -48 -44", "-22 16 -52 4 -48 -44"],
      hold: [g(0, -24, piece("king", C.paper), 0.74), ""],
    }) +
    desk(394, "#a9744f", 0) +
    g(
      106,
      394,
      chessboard(
        156,
        g(-52, -40, piece("rook", C.paper), 0.86) +
          g(-14, -40, piece("knight", C.paper), 0.86) +
          g(48, -26, piece("king", C.purple), 0.8, 90),
      ),
    ) +
    g(
      258,
      394,
      rect(-36, -24, 72, 24, C.red, 5) +
        rect(-31, -28, 32, 9, C.paper, 4) +
        rect(3, -28, 28, 9, VENOM, 4) +
        line("M34-30L62-46M36-26L66-38", C.brown, 4),
    ),

  // Thang máy khép lại, hai người tử tế ôm đồ đi xuống.
  swords06: () =>
    walls("#a99fdc", "#7a6fb8", 432) +
    g(
      157,
      432,
      lift(
        176,
        318,
        each(
          [
            [-37, -222, 4, "smile"],
            [39, -214, 5, "shut"],
          ],
          ([x, y, who, mood], i) =>
            person({
              ...CAST[who],
              x,
              y,
              s: 1.04,
              mood,
              arms: ["", ""],
              over: hug(
                i
                  ? g(-14, -56, mind("cactus"), 0.66) +
                      g(16, -56, mind("book"), 0.62, 8)
                  : g(-14, -58, mind("cube"), 0.64) +
                      rect(4, -72, 24, 30, C.yellow, 2),
                shade(CAST[who].shirt, -0.14),
                CAST[who].skin,
              ),
            }),
        ),
      ),
    ) +
    rect(282, 262, 22, 44, "#d5daea", 4) +
    shape("M293 270l6 9h-12z", C.grey) +
    shape("M293 298l6-9h-12z", C.coral) +
    g(24, 470, plant(C.coral), 1.1),

  // Người đứng nói thì vẻ vang; người nghĩ ra ngồi dưới, tay còn cầm bản nháp.
  swords07: () =>
    walls("#8f9fe0", "#5d6bb0", 500) +
    board(
      26,
      40,
      180,
      134,
      g(46, 66, mind("bulb"), 1.24) +
        line("M92 104V84M116 104V66M140 104V46M164 104V26", LEAF, 14) +
        line("M84 114h88", C.grey, 4),
      C.ink,
    ) +
    person({
      ...CAST[8],
      x: 246,
      y: 206,
      s: 1.12,
      shirt: C.navy,
      tie: C.red,
      skin: C.skin,
      mood: "laugh",
      arms: ["-22 16 -54 0 -66 -38", "hip"],
      hold: [line("M0 0L-22-24", C.ink, 5), ""],
    }) +
    rect(0, 394, 314, 106, "#4c5a9e") +
    behind({ ...CAST[4], x: 262, y: 414, s: 1.16, legs: "", arms: ["", ""] }) +
    person({
      ...CAST[3],
      x: 112,
      y: 300,
      s: 1.32,
      shirt: C.coral,
      legs: "",
      mood: "yell",
      look: 6,
      arms: ["-22 16 -54 50 -34 84", "-22 16 -50 40 -46 74"],
    }) +
    g(
      112,
      420,
      rect(-50, -38, 100, 82, C.paper, 3) +
        g(-20, 4, mind("bulb"), 0.72) +
        line("M10 28V18M22 28V8M34 28V-4", LEAF, 7),
      1,
      -4,
    ) +
    circle(66, 410, 12.5, CAST[3].skin) +
    circle(172, 398, 12.5, CAST[3].skin),

  // Thấy phép tính sai rành rành, mà lỡ ăn bánh của người ta rồi.
  swords08: () =>
    walls("#c9b9ee", C.brown, 500) +
    board(34, 48, 158, 92, g(79, 46, sum(3, 40, C.red))) +
    person({
      ...CAST[9],
      x: 250,
      y: 226,
      s: 1.14,
      mood: "wink",
      look: -7,
      arms: ["-22 16 -46 40 -10 -8", "hip"],
      hold: [line("M2 0L3-17", CAST[9].skin, 7), ""],
    }) +
    person({
      ...CAST[0],
      x: 112,
      y: 272,
      s: 1.34,
      shirt: C.blue,
      mood: "worry",
      arms: ["-22 16 -50 44 -8 -18", "-22 16 -50 44 -2 -14"],
    }) +
    desk(406, "#8a5a45", 0) +
    g(228, 406, cakebox, 1.06) +
    g(
      92,
      406,
      shape("M-34-7h68q-5 7-14 7h-40q-9 0-14-7z", C.paper) +
        circle(-10, -10, 4, "#ffb3c4") +
        circle(4, -9, 3, "#ffb3c4") +
        line("M14-10L42-22", C.grey, 4),
    ),

  // Ba giờ sáng còn cầm điện thoại, nghĩ mãi về hai chữ và một dấu chấm.
  swords09: () =>
    bg("#2a2f66") +
    pane(232, 52, 58, 92, "#171b3a", circle(38, 28, 12, C.cream)) +
    g(104, 112, cloud(C.paper), [1.5, 1.6]) +
    g(62, 112, avatar(24)) +
    text(130, 128, "Ok.", 46, C.ink) +
    circle(124, 184, 10, C.paper) +
    circle(138, 204, 6, C.paper) +
    rect(28, 236, 214, 170, "#8a5a45", 16) +
    rect(40, 248, 190, 120, "#a9744f", 10) +
    rect(62, 262, 146, 78, C.paper, 24) +
    g(
      136,
      290,
      head({ ...CAST[1], mood: "worry" }) +
        circle(-10, 2, 7, C.paper) +
        circle(10, 2, 7, C.paper) +
        circle(-10, 1, 3.4, C.ink) +
        circle(10, 1, 3.4, C.ink) +
        line("M-16 13q6 4 12 0M4 13q6 4 12 0", "#c98a72", 2.4),
      1.28,
    ) +
    shape("M4 500V372Q136 330 266 372V500z", "#5b6bd0") +
    shape("M4 392V372Q136 330 266 372V392Q136 350 4 392z", "#dfe5f7") +
    line("M96 392Q80 440 88 500M184 392Q204 440 192 500", "#4a58b4", 5) +
    g(136, 392, phone("", C.ink), 0.94) +
    rect(118, 364, 12, 12, "#4a5480", 4) +
    circle(110, 398, 12, C.skin) +
    circle(162, 398, 12, C.skin) +
    rect(258, 372, 56, 128, "#8a5a45", 4) +
    rect(252, 364, 66, 12, "#a9744f", 3) +
    g(
      284,
      364,
      rect(-26, -34, 52, 34, C.ink, 6) + text(0, -9, "3:00", 20, C.coral),
    ),

  // Cà phê đổ lên máy, giấy rơi đầy sàn; được cái trời cũng sắp sáng.
  swords10: () =>
    walls("#5d5a94", "#3d3f74", 430) +
    pane(
      182,
      46,
      108,
      110,
      "#ff9f7a",
      circle(54, 96, 30, C.yellow) + skyline(108, 110, "#6a5a94", "#6a5a94"),
    ) +
    g(66, 92, clock(5, 30)) +
    g(
      92,
      330,
      monitor(126, 92, line("M-20-20L20 20M20-20L-20 20", C.paper, 11), C.red),
    ) +
    person({
      ...CAST[8],
      x: 204,
      y: 236,
      s: 1.16,
      legs: "none",
      mood: "cry",
      arms: ["-22 16 -60 -2 -29 -52", "-22 16 -60 -2 -29 -52"],
    }) +
    rect(-6, 340, 326, 86, "#5a3f52") +
    rect(-6, 328, 326, 15, "#7a566a", 4) +
    g(280, 314, DRINK.coffee, 0.9, 84) +
    shape(
      "M206 328h70q6 0 5 6l-3 40q-6 9-10 0l-3-26h-16l-2 14q-5 8-9 0l-2-16h-30q-10-12 0-18z",
      "#7d4a2c",
    ) +
    each(
      [
        [52, 452, -14],
        [122, 468, 10],
        [196, 456, -6],
        [262, 470, 18],
      ],
      ([x, y, r]) =>
        g(x, y, sheet(56, 34, line("M-18-6h28M-18 5h36", C.grey, 4)), 1, r),
    ),

  // Bên kia vách rủ rỉ, bên này nép tai nghe, tay cầm sẵn hộp bắp rang.
  swords11: () =>
    walls("#bfe0c4", "#7fae8c", 424) +
    g(242, 104, bubble(110, 60, C.paper, text(0, 11, "?!…", 32, C.ink), 1)) +
    person({
      ...CAST[5],
      x: 212,
      y: 230,
      s: 0.96,
      mood: "smile",
      look: 8,
      tilt: 6,
      arms: ["hip", "-22 16 -44 34 -32 -16"],
    }) +
    person({
      ...CAST[6],
      x: 282,
      y: 230,
      s: 0.96,
      mood: "laugh",
      look: -8,
      tilt: -6,
      arms: ["down", "hip"],
    }) +
    rect(148, 150, 18, 296, "#5a68ad", 5) +
    rect(142, 440, 30, 10, C.ink, 3) +
    person({
      ...CAST[2],
      x: 84,
      y: 246,
      s: 1.2,
      shirt: LEAF,
      mood: "smile",
      look: 9,
      tilt: 13,
      arms: ["-22 16 -50 44 -20 62", "-22 16 -46 2 -44 -28"],
      hold: [
        g(
          0,
          2,
          each([-14, -5, 5, 14, -9, 1, 10], (x, i) =>
            circle(x, i < 4 ? -22 : -29, 7, i % 2 ? "#fff3b8" : C.paper),
          ) +
            shape("M-21-20h42l-6 44h-30z", C.red) +
            shape("M-9-20h7l1 44h-5zM5-20h7l-3 44h-5z", C.paper),
        ),
        "",
      ],
    }),

  // Khuya, khoác áo choàng, gõ mười ngón cãi nhau với cả mạng.
  swords12: () =>
    walls("#3a3f7a", C.brown, 500) +
    g(256, 84, clock(23, 0)) +
    g(66, 96, bubble(84, 48, VENOM, text(0, 10, "!!!", 30, C.ink), 1)) +
    g(
      54,
      168,
      bubble(72, 42, C.paper, line("M-22-6h44M-22 6h26", C.grey, 5), 1),
    ) +
    g(262, 172, bubble(80, 46, C.coral, text(0, 10, "???", 27, C.paper), -1)) +
    shape("M126 250Q60 290 34 384H280Q254 290 188 250z", C.red) +
    person({
      ...CAST[2],
      x: 157,
      y: 262,
      s: 1.32,
      shirt: C.blue,
      legs: "",
      mood: "yell",
      arms: ["-22 16 -56 46 -44 86", "-22 16 -56 46 -44 86"],
      over:
        shape("M-24 2Q0 24 24 2L20 16Q0 32-20 16z", C.red) +
        g(0, 46, star(19, C.yellow)),
      hat:
        line("M-33 2Q-34-40 0-40T33 2", C.ink, 6) +
        rect(-40, -6, 13, 24, VENOM, 6) +
        rect(27, -6, 13, 24, VENOM, 6),
    }) +
    desk(394, "#6a4a5a", 0) +
    g(157, 394, lid("#aeb8d8"), 1.12) +
    g(272, 394, noodles, 0.86) +
    drink(40, 394, "soda", 0.96),

  // Lời thì gai như xương rồng, tay thì đưa hộp cơm còn nóng.
  swords13: () =>
    walls("#d9c6f5", C.brown, 500) +
    g(82, 106, bubble(110, 104, C.paper, g(0, 2, mind("cactus"), 1.16), 1)) +
    g(262, 78, clock(12, 0)) +
    person({
      ...CAST[8],
      x: 56,
      y: 296,
      s: 1.06,
      mood: "worry",
      look: 8,
      arms: ["hip", "-22 16 -40 44 -38 58"],
    }) +
    person({
      ...CAST[7],
      x: 210,
      y: 250,
      s: 1.32,
      shirt: C.purple,
      hair: "#5a5f7c",
      look: -6,
      mood: "flat",
      arms: ["-22 16 -52 44 -70 60", "-22 16 -54 34 -46 -14"],
      hold: [
        "",
        line("M2 6L-12-20", C.red, 7) + line("M-12-20l-3-7", C.ink, 4),
      ],
    }) +
    g(
      110,
      336,
      rect(-32, -18, 64, 34, C.coral, 6) +
        rect(-34, -24, 68, 10, shade(C.coral, 0.3), 4) +
        line("M-14-34q6-8 0-16M4-34q6-8 0-16M20-34q6-8 0-16", C.paper, 4),
    ) +
    circle(128, 338, 12, C.skin) +
    circle(94, 350, 10, CAST[8].skin) +
    desk(410, "#8a5a45", 0) +
    g(
      176,
      410,
      rect(-54, -8, 108, 8, C.paper, 2) + line("M-40-4h30M-2-4h34", C.red, 3),
    ) +
    g(262, 410, binders(3, 1, 52)),

  // Sếp chỉ ngẩng lên, chưa nói gì; cái bóng trên tường đã đủ làm cả phòng im.
  swords14: () =>
    walls("#8fb277", C.brown, 500) +
    shape(
      "M157 34C137 34 126 50 122 68C92 78 60 108 58 154C56 200 92 232 106 264C112 280 110 300 110 320V420H204V320C204 300 202 280 208 264C222 232 258 200 256 154C254 108 222 78 192 68C188 50 177 34 157 34z",
      "#6d9158",
    ) +
    line("M138 62l9 5M176 62l-9 5", "#a9cc8f", 5) +
    line(
      "M84 132Q104 112 130 108M230 132Q210 112 184 108M82 164Q100 146 118 142M232 164Q214 146 196 142",
      "#7fa568",
      6,
    ) +
    person({
      ...CAST[4],
      x: 157,
      y: 258,
      s: 1.36,
      shirt: C.ink,
      tie: VENOM,
      legs: "",
      mood: "flat",
      arms: ["-22 16 -54 52 -10 82", "-22 16 -54 52 -10 82"],
    }) +
    desk(396, "#6a4632", 0) +
    g(36, 396, lamp(C.red), [-0.96, 0.96]) +
    on(100, 396, mind("book"), 0.94, 31) +
    on(224, 396, piece("king", C.paper), 1, 32) +
    on(268, 396, piece("knight", C.ink), 0.94, 32),
};
