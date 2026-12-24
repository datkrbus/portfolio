import {
  C,
  CAST,
  banhchung,
  bg,
  blossoms,
  bubble,
  chick,
  circle,
  clouds,
  confetti,
  each,
  g,
  heart,
  helmet,
  hills,
  line,
  lixi,
  oval,
  person,
  phin,
  phone,
  plant,
  rect,
  rider,
  sea,
  shape,
  star,
  stars,
  text,
} from "./kit.mjs";
import {
  backrest,
  behind,
  binders,
  board,
  carton,
  chair,
  clock,
  desk,
  doorway,
  drink,
  gift,
  lamp,
  lid,
  on,
  pane,
  shelf,
  skyline,
  sofa,
  times,
  tin,
  wallet,
  walls,
} from "./props.mjs";
import { DRINK, avatar, due, money, piece, tea } from "./suits.mjs";

const lock = (x, y) =>
  g(
    x,
    y,
    line("M-7-4v-6a7 7 0 0 1 14 0v6", C.ink, 4) +
      rect(-12, -5, 24, 19, C.ink, 4) +
      circle(0, 4, 3, C.yellow),
  );

/** Cuộn dây bỏ quên dưới sàn; tối trời nhìn cứ như con rắn. */
const rope =
  each(
    [
      [24, 40, 13],
      [11, 31, 12],
      [0, 21, 9],
    ],
    ([y, rx, ry]) =>
      oval(0, y + 5, rx, ry, "#8f6b3c") + oval(0, y, rx, ry, "#c9a368"),
  ) +
  line("M6-2C32-8 30-28 10-32S-14-46-2-54", "#c9a368", 13) +
  line(
    "M6-2C32-8 30-28 10-32S-14-46-2-54",
    "#8f6b3c",
    3,
    'stroke-dasharray="1 8"',
  ) +
  rect(-6, -68, 16, 16, C.ink, 4) +
  line("M-2-70v-9M6-70v-9", C.grey, 3.6);

/** Tháp nhỏ giữa hồ, đáy ở y = 0. */
const tower = (fill, lit) =>
  rect(-24, -30, 48, 30, fill) +
  rect(-17, -54, 34, 24, fill) +
  rect(-10, -74, 20, 20, fill) +
  shape("M-14-74h28l-14-14zM-22-54h44l-6-8h-32zM-29-30h58l-6-7h-46z", fill) +
  each([-14, 0, 14], (x) => rect(x - 3.5, -20, 7, 14, lit, 3)) +
  each([-7, 7], (x) => rect(x - 3, -46, 6, 10, lit, 3));

/** Loa thùng, đáy ở y = 0. */
const speaker = (h) =>
  rect(-24, -h, 48, h, C.ink, 6) +
  circle(0, -h + 24, 12, "#4a5480") +
  circle(0, -h + 60, 17, "#4a5480") +
  circle(0, -h + 60, 7, C.ink);

/** 22 lá chính: một năm đi làm, từ ngày đầu tới chuyến xe về quê. */
export const majors = {
  // Ngày đầu: mắt nhìn trời, chân sắp bước vào chỗ sàn còn ướt.
  m00: () =>
    bg("#ffe3a8") +
    circle(62, 92, 38, C.yellow) +
    clouds([[116, 70, 0.62]]) +
    rect(176, 40, 138, 370, "#5b86d6") +
    each([0, 1, 2], (r) =>
      each([0, 1], (c) =>
        rect(
          194 + c * 58,
          60 + r * 44,
          40,
          28,
          r === 1 && c ? C.yellow : "#bfe0fa",
          3,
        ),
      ),
    ) +
    g(246, 410, doorway(96, 206, "#fff3cf", "", "#3f64ad")) +
    rect(0, 410, 314, 90, "#c9b38c") +
    oval(236, 456, 72, 13, "#9bd3ea") +
    line("M196 454h26M246 460h34", C.paper, 4) +
    rect(70, 246, 48, 78, C.coral, 16) +
    rect(75, 278, 34, 34, C.red, 8) +
    line("M78 312v10", C.ink, 2.6) +
    g(78, 338, chick, 0.44) +
    person({
      ...CAST[2],
      x: 126,
      y: 236,
      s: 1.16,
      shirt: C.teal,
      legs: "walk",
      look: 5,
      tilt: -10,
      mood: "laugh",
      lanyard: true,
      arms: ["-22 16 -46 42 -30 64", "-22 16 -48 34 -56 -4"],
      hold: ["", g(0, -8, DRINK.boba, 0.86)],
    }) +
    g(
      258,
      462,
      shape("M-24 0L-13-68h26L24 0z", C.yellow) +
        shape("M0-54L13-28h-26z", C.ink) +
        line("M0-46v8M0-33v.1", C.yellow, 3.6) +
        line("M-14-14h28", C.ink, 4),
    ),

  // Bảng tính trên màn hình lớn, gõ một công thức là cả bảng tự chạy.
  m01: () =>
    walls("#ffd9a0", C.brown, 500) +
    board(
      26,
      40,
      262,
      150,
      rect(0, 0, 262, 26, C.green) +
        text(24, 19, "fx", 18, C.paper) +
        rect(44, 6, 206, 14, "#d9efe0", 3) +
        times(16, (i) =>
          rect(
            5 + (i % 4) * 64,
            31 + Math.floor(i / 4) * 30,
            60,
            26,
            ["#e3f3e6", "#fff1c9", "#e3f3e6", "#ffdcd5", "#dfe5f7"][
              (i * 3) % 5
            ],
            2,
          ),
        ) +
        rect(
          197,
          121,
          60,
          26,
          "#8fdba5",
          2,
          `stroke="${C.green}" stroke-width="3.5"`,
        ) +
        text(227, 141, "Σ", 20, C.ink),
      C.ink,
    ) +
    person({
      ...CAST[0],
      x: 140,
      y: 276,
      s: 1.28,
      shirt: C.purple,
      legs: "",
      glasses: "round",
      mood: "laugh",
      arms: ["-22 16 -54 48 -40 84", "-22 16 -56 16 -64 -30"],
      hold: [
        "",
        line("M-2 8L10-22", C.ink, 7) + line("M10-22l3-8", C.coral, 5),
      ],
      hat:
        shape("M-42-14Q-10-30-8-84Q22-46 42-14Q0-2-42-14z", C.navy) +
        g(6, -34, star(8)) +
        g(-10, -48, star(4.5)) +
        g(-16, -24, star(5)),
    }) +
    desk(404, "#a8623f", 0) +
    g(140, 404, lid(), 1.06) +
    g(34, 404 - 27 * 0.92, due("alarm", C.red), 0.86) +
    drink(76, 404, "coffee", 0.86) +
    on(220, 404, piece("knight", C.paper), 0.92, 32) +
    g(272, 404, wallet(g(0, -40, money("vnd", { bust: false }), 0.86)), 0.8),

  // Hai tủ hồ sơ đen trắng khóa kín, rèm khép, tay để lên môi.
  m02: () =>
    walls("#c9c3ee", C.purple, 424) +
    line("M80 52H234", C.brown, 7) +
    rect(88, 52, 138, 372, "#e7a3b5") +
    line("M112 62V424M140 62V424M174 62V424M202 62V424", "#d98aa0", 5) +
    each(
      [18, 226],
      (x, i) =>
        rect(x, 104, 70, 336, i ? C.paper : C.ink, 6) +
        each(
          [0, 1, 2, 3],
          (r) =>
            rect(x + 8, 114 + r * 80, 54, 68, i ? C.pale : "#39427a", 5) +
            rect(x + 24, 136 + r * 80, 22, 7, i ? C.grey : C.yellow, 3),
        ),
    ) +
    lock(53, 156) +
    lock(261, 156) +
    person({
      ...CAST[1],
      x: 157,
      y: 216,
      s: 1.24,
      shirt: C.blue,
      dress: true,
      pants: CAST[1].skin ?? C.skin,
      shoes: C.navy,
      glasses: "round",
      mood: "smile",
      lanyard: false,
      arms: ["front", "-22 16 -50 40 -6 -8"],
      hold: ["", line("M-1 0L-3-17", C.skin, 7)],
      over: g(
        -2,
        60,
        rect(-34, -22, 68, 48, C.yellow, 5) +
          rect(-34, -28, 30, 12, C.yellow, 4) +
          text(0, 12, "???", 23, C.ink),
      ),
    }),

  // Gom đơn cho cả phòng: ly nào cũng dúi tận tay từng người.
  m03: () =>
    walls("#ffd3da", C.brown, 500) +
    shelf(60, 116, 100, "#e08fa0") +
    shelf(256, 116, 100, "#e08fa0") +
    g(38, 104, plant(C.teal), 0.64) +
    g(80, 104, plant(C.yellow), 0.54) +
    g(234, 104, plant(C.yellow), 0.54) +
    g(276, 104, plant(C.teal), 0.64) +
    each(
      [
        [36, 0, 8],
        [278, 6, -8],
      ],
      ([x, who, look]) =>
        person({
          ...CAST[who],
          x,
          y: 292,
          s: 1.06,
          mood: "laugh",
          look,
          arms:
            look > 0
              ? ["hip", "-22 16 -46 44 -42 8"]
              : ["-22 16 -46 44 -42 8", "hip"],
        }),
    ) +
    person({
      ...CAST[5],
      x: 157,
      y: 236,
      s: 1.36,
      shirt: C.yellow,
      mood: "laugh",
      arms: ["-22 16 -50 40 -52 32", "-22 16 -50 40 -52 32"],
      hold: [g(0, -10, DRINK.boba, 0.76), g(0, -10, DRINK.boba, 0.76)],
      hat:
        line("M-31-9Q0-40 31-9", C.red, 6) +
        blossoms(
          [
            [-18, -26, 0.9],
            [0, -32, 1.1],
            [18, -26, 0.9],
          ],
          C.coral,
        ),
    }) +
    desk(406, "#d98f7a", 0) +
    each(
      [
        [40, "boba"],
        [92, "tea"],
        [157, "boba"],
        [222, "coffee"],
        [274, "boba"],
      ],
      ([x, kind]) => drink(x, 406, kind, 0.98),
    ),

  // Ghế da lưng cao, cả thành phố ngoài cửa kính, cầm con dấu trong tay.
  m04: () =>
    walls("#c9593f", C.brown, 500) +
    pane(
      24,
      40,
      266,
      156,
      "#ffc58a",
      circle(210, 52, 24, C.yellow) + skyline(266, 156, "#e07a4f", "#ffe3a8"),
    ) +
    backrest(157, 136, C.ink, 158, 280) +
    person({
      x: 157,
      y: 256,
      s: 1.38,
      shirt: C.navy,
      tie: C.red,
      hair: "#c8ccda",
      mood: "flat",
      glasses: "round",
      legs: "",
      arms: ["-22 16 -58 44 -56 6", "-22 16 -54 50 -34 86"],
      hold: [
        g(
          0,
          -4,
          line("M0 4V-20", C.wood, 13) +
            circle(0, -26, 12, C.wood) +
            rect(-20, 8, 40, 12, C.red, 3),
        ),
        "",
      ],
    }) +
    desk(396, "#7a3f2a") +
    g(
      92,
      396,
      rect(-52, -7, 104, 7, C.paper, 2) + line("M-42-3h34M0-3h20", C.grey, 3),
    ) +
    g(
      226,
      396,
      rect(-40, -24, 80, 24, C.gold, 3) + line("M-28-12h56", C.brown, 5),
    ) +
    drink(290, 396, "tea", 0.9),

  // Bậc lão làng bên ấm trà, mở cuốn quy trình dày cộp kể cho hai lính mới.
  m05: () =>
    walls("#e8cfa0", C.brown, 500) +
    rect(20, 40, 274, 160, "#8a5236", 5) +
    rect(28, 48, 258, 144, "#5f3522", 3) +
    rect(28, 114, 258, 8, "#8a5236") +
    g(36, 114, binders(5, 0, 54)) +
    g(196, 114, binders(5, 2, 54)) +
    g(36, 192, binders(4, 4, 56)) +
    g(212, 192, binders(4, 1, 56)) +
    person({
      x: 157,
      y: 208,
      s: 1.3,
      shirt: "#7f9a6a",
      hair: "#eceff8",
      glasses: "round",
      mood: "smile",
      legs: "",
      arms: ["-22 16 -56 34 -60 -8", "-22 16 -54 50 -26 82"],
      hold: [
        g(
          -2,
          -4,
          shape("M0 8L-40-22A50 50 0 0 1 32-34z", C.paper) +
            line(
              "M0 8L-40-22M0 8L-24-36M0 8L-2-42M0 8L18-41M0 8L32-34",
              C.wood,
              3.5,
            ),
          0.92,
          -14,
        ),
        "",
      ],
      hat:
        shape("M-20 15Q0 26 20 15Q18 44 0 52Q-18 44-20 15z", "#eceff8") +
        line("M-9 12q9-6 18 0", "#eceff8", 6),
    }) +
    desk(346, "#a8623f", 0) +
    g(
      166,
      346,
      shape(
        "M-52-6Q-26-20 0-6Q26-20 52-6V-12Q26-28 0-13Q-26-28-52-12z",
        C.paper,
      ) + rect(-56, -6, 112, 6, C.red, 2),
    ) +
    g(
      66,
      346,
      shape("M-20 0q-8-28 8-34h24q16 6 8 34z", C.paper) +
        line("M22-22l14-10M-20-26q-16 2-12 16", C.paper, 6) +
        circle(0, -38, 5, C.blue) +
        line("M-16-14q16 8 32 0", C.blue, 3),
    ) +
    drink(256, 346, "tea", 0.8) +
    behind({
      ...CAST[2],
      x: 74,
      y: 438,
      s: 1.22,
      legs: "",
      arms: ["hip", "hip"],
    }) +
    behind({
      ...CAST[3],
      x: 240,
      y: 438,
      s: 1.22,
      legs: "",
      arms: ["hip", "hip"],
    }),

  // Gặp nhau ở bình nước, ai cũng nghĩ tới người kia mà không dám nói.
  m06: () =>
    walls("#ffd6cf", "#e58f8a", 412) +
    each(
      [
        [84, -1],
        [230, 1],
      ],
      ([x, k]) =>
        g(x, 96, bubble(60, 52, C.paper, g(0, 3, heart(C.coral), 0.46), -k)),
    ) +
    rect(126, 318, 62, 112, C.paper, 8) +
    rect(136, 342, 42, 28, C.pale, 4) +
    rect(145, 346, 8, 12, C.red, 2) +
    rect(161, 346, 8, 12, C.blue, 2) +
    shape("M130 318v-52q0-16 16-20v-12h22v12q16 4 16 20v52z", "#8ec8f2") +
    circle(148, 294, 5, C.paper) +
    circle(163, 278, 4, C.paper) +
    circle(170, 302, 3, C.paper) +
    each(
      [
        [68, 0, 7, "smile"],
        [246, 3, -7, "shut"],
      ],
      ([x, who, look, mood]) =>
        person({
          ...CAST[who],
          x,
          y: 244,
          s: 1.16,
          lanyard: true,
          look,
          mood,
          arms:
            look > 0
              ? ["-22 16 -46 6 -30 -34", "-22 16 -44 42 -38 14"]
              : ["-22 16 -44 42 -38 14", "down"],
          hold: [0, 1].map((side) =>
            side === (look > 0 ? 1 : 0)
              ? g(
                  0,
                  -8,
                  shape("M-10-13h20l-4 26h-12z", C.blue) +
                    rect(-11, -15, 22, 5, C.paper, 2),
                )
              : "",
          ),
        }),
    ),

  // Mũ còn trên đầu, bánh mì còn trên tay, chạm được vân tay lúc 8:29.
  m07: () =>
    walls("#a9dfe8", "#6fb7bd", 414) +
    g(66, 414, doorway(104, 290, "#fff0c4", "")) +
    line("M4 210h46M-4 246h38M8 330h30M-4 366h42", C.paper, 6, 'opacity=".8"') +
    rect(192, 92, 108, 150, C.ink, 12) +
    rect(202, 102, 88, 52, "#0c0f24", 6) +
    text(246, 141, "8:29", 34, "#58d86c") +
    circle(246, 200, 26, "#39427a") +
    line("M234 206q-2-18 12-18t12 18M241 210q-1-14 5-14t5 14", "#58d86c", 3.4) +
    person({
      ...CAST[8],
      x: 112,
      y: 250,
      s: 1.2,
      r: 8,
      shirt: C.paper,
      tie: C.red,
      legs: "walk",
      look: 8,
      mood: "laugh",
      arms: ["-22 16 -52 34 -62 2", "-22 16 -62 0 -100 -24"],
      hold: [
        g(
          -2,
          -6,
          oval(0, 0, 32, 12, "#d9923b") +
            line("M-17-4l7 7M-4-5l7 8M9-4l7 7", "#fbe2b0", 4) +
            line("M-24 6q24 8 48 0", C.green, 4),
          1,
          -34,
        ),
        "",
      ],
      hat: helmet(C.teal),
    }) +
    line("M52 176q-8 10-3 17q8 5 9-4q0-6-6-13z", "#6fc3ea", 3),

  // Khách đập bàn quát, người trực vẫn cười và rót mời ly nước.
  m08: () =>
    walls("#ffe08a", C.brown, 500) +
    g(238, 82, bubble(118, 64, C.red, text(0, 13, "#?!", 38, C.paper), 1)) +
    g(62, 88, clock(11, 40)) +
    each(
      Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6),
      (a) =>
        circle(
          +(240 + 40 * Math.cos(a)).toFixed(1),
          +(212 + 40 * Math.sin(a)).toFixed(1),
          17,
          "#c9701f",
        ),
    ) +
    person({
      x: 240,
      y: 254,
      s: 1.24,
      shirt: "#ffb35c",
      skin: "#ef9a7a",
      hair: "#c9701f",
      mood: "yell",
      look: -7,
      arms: ["-22 16 -52 34 -62 10", "-22 16 -54 50 -40 96"],
      hold: [line("M0 0L-14-6", "#ef9a7a", 8), ""],
    }) +
    person({
      ...CAST[1],
      x: 82,
      y: 262,
      s: 1.3,
      shirt: C.blue,
      mood: "smile",
      look: 7,
      arms: ["hip", "-22 16 -48 52 -56 60"],
      hold: ["", g(0, -8, tea("#8fd0ee"), 0.84)],
      hat:
        line("M-33 2Q-34-40 0-40T33 2", C.ink, 5) +
        rect(-39, -5, 12, 22, C.coral, 6) +
        rect(27, -5, 12, 22, C.coral, 6) +
        line("M-33 14q4 14 18 12", C.ink, 3.4),
    }) +
    desk(402, "#a9744f", 0) +
    g(
      264,
      402,
      rect(-34, -48, 68, 48, C.ink, 5) +
        rect(-29, -43, 58, 38, C.paper, 2) +
        g(-15, -24, star(8, C.gold)) +
        g(2, -24, star(8, "#d5daea")) +
        g(19, -24, star(8, "#d5daea")),
    ),

  // Cả tầng tắt đèn, còn mỗi một bàn sáng.
  m09: () =>
    bg("#1b2350") +
    rect(18, 40, 278, 176, "#2d3a78", 6) +
    circle(74, 82, 22, C.cream) +
    circle(66, 75, 19, "#2d3a78") +
    g(18, 96, skyline(278, 120, "#1f2a5c", "#ffd76a")) +
    line("M157 40V216", "#141b40", 7) +
    rect(0, 340, 314, 160, "#151b3f") +
    each(
      [40, 276],
      (x) =>
        rect(x - 34, 268, 68, 46, "#121838", 5) +
        rect(x - 5, 314, 10, 14, "#121838") +
        rect(x - 52, 328, 104, 9, "#2f3a70", 3),
    ) +
    circle(157, 300, 134, C.yellow, 'opacity=".14"') +
    circle(157, 306, 92, C.yellow, 'opacity=".2"') +
    person({
      ...CAST[4],
      x: 157,
      y: 264,
      s: 1.28,
      shirt: C.purple,
      legs: "",
      mood: "smile",
      arms: ["-22 16 -54 46 -40 84", "-22 16 -50 44 -20 0"],
      hat:
        line("M-33 2Q-34-40 0-40T33 2", C.coral, 6) +
        rect(-40, -6, 13, 24, C.coral, 6) +
        rect(27, -6, 13, 24, C.coral, 6),
    }) +
    desk(390, "#7a5136", 0) +
    g(152, 390, lid("#aeb8d8"), 1.06) +
    g(48, 390, lamp(C.red), [-1.06, 1.06]) +
    drink(258, 390, "tea", 1),

  // Lên sân khấu quay số, quà xếp sẵn dưới chân.
  m10: () =>
    bg("#7cc8bf") +
    shape("M0 0h64q-4 74-64 108zM314 0h-64q4 74 64 108z", C.coral) +
    confetti([
      [84, 40],
      [226, 44],
      [276, 140],
      [22, 150],
      [246, 104],
      [290, 212],
    ]) +
    rect(0, 420, 314, 80, "#b9784a") +
    rect(0, 420, 314, 12, "#d49a68") +
    shape("M126 220L70 430h22l34-128 34 128h22z", C.brown) +
    circle(126, 200, 114, C.ink) +
    circle(126, 200, 104, C.paper) +
    each([C.coral, C.yellow, C.teal, C.lilac, C.blue, "#8fcf8b"], (c, i) =>
      g(
        126,
        200,
        shape("M0 0L-49-84.900A98 98 0 0 1 49-84.900z", c) +
          g(
            0,
            -66,
            [
              g(0, 0, lixi(), 0.74),
              text(0, 12, "?", 34, C.ink),
              g(0, 4, DRINK.boba, 0.54),
              g(0, 0, star(18, C.yellow)),
              g(0, 2, money("vnd", { bust: false }), 0.56),
              text(0, 12, "?", 34, C.ink),
            ][i],
          ),
        1,
        i * 60,
      ),
    ) +
    circle(126, 200, 26, C.ink) +
    circle(126, 200, 19, C.yellow) +
    shape(
      "M126 108l-15-32h30z",
      C.red,
      `stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"`,
    ) +
    person({
      ...CAST[1],
      x: 246,
      y: 270,
      s: 1.14,
      shirt: C.red,
      mood: "laugh",
      look: -8,
      arms: ["-22 16 -46 6 -30 -36", "-22 16 -48 0 -44 -48"],
    }) +
    g(48, 470, gift(C.coral, C.yellow, 62)) +
    g(116, 476, gift(C.blue, C.paper, 48)),

  // Bỏ phiếu kín vào thùng, trên tường sao của ai người nấy đếm được.
  m11: () =>
    walls("#d9c6f5", C.brown, 500) +
    board(
      34,
      42,
      246,
      136,
      each(
        [0, 1, 2],
        (r) =>
          g(
            26,
            24 + r * 44,
            circle(0, 0, 17, [C.coral, C.teal, C.yellow][r]) +
              circle(0, -4, 7, C.skin) +
              shape("M-11 11q0-10 11-10t11 10z", C.navy),
          ) +
          times(5, (i) =>
            g(
              66 + i * 38,
              24 + r * 44,
              star(14, i < 5 - r ? C.gold : "#d5daea"),
            ),
          ),
      ),
    ) +
    person({
      ...CAST[7],
      x: 72,
      y: 272,
      s: 1.18,
      shirt: C.navy,
      mood: "smile",
      look: 7,
      arms: ["-22 16 -46 48 -14 56", "-22 16 -50 46 -28 62"],
      over: g(
        2,
        50,
        rect(-24, -28, 48, 58, C.wood, 4) +
          rect(-19, -20, 38, 46, C.paper, 2) +
          rect(-9, -32, 18, 9, C.grey, 3) +
          line("M-12-8h24M-12 4h24M-12 16h14", C.grey, 3.6),
      ),
    }) +
    person({
      ...CAST[8],
      x: 236,
      y: 262,
      s: 1.22,
      mood: "smile",
      look: -7,
      arms: ["-22 16 -48 32 -58 20", "hip"],
      hold: [
        g(
          -4,
          12,
          rect(-17, -24, 34, 44, C.paper, 3) +
            line("M-9-6l6 7 11-14", C.green, 4.6),
          1,
          5,
        ),
        "",
      ],
    }) +
    desk(412, "#8a5a45", 0) +
    g(
      157,
      412,
      rect(-54, -78, 108, 78, C.blue, 7) +
        rect(-26, -80, 52, 8, C.ink, 3) +
        g(0, -34, star(22, C.yellow)),
    ),

  // Vắt chân lên lưng ghế, đầu thòng xuống sàn, đợi nốt một phần trăm.
  m12: () =>
    walls("#a9dfd8", "#6fb8ae", 408) +
    g(256, 92, clock(16, 20)) +
    pane(28, 50, 74, 84, "#cdeaff", clouds([[38, 40, 0.38]])) +
    g(136, 412, sofa(252, C.coral), 1.1) +
    person({
      ...CAST[8],
      x: 112,
      y: 372,
      s: 1.14,
      r: 180,
      shirt: C.yellow,
      pants: C.navy,
      mood: "shut",
      tie: C.teal,
      arms: ["-22 16 -52 -6 -50 -44", "-22 16 -50 36 -18 44"],
    }) +
    g(
      240,
      472,
      rect(-58, -82, 116, 76, C.ink, 8) +
        rect(-52, -76, 104, 64, C.paper, 3) +
        times(8, (i) =>
          g(
            0,
            -54,
            rect(
              -2.5,
              -15,
              5,
              9,
              C.coral,
              2,
              `opacity="${(0.3 + i * 0.1).toFixed(1)}"`,
            ),
            1,
            i * 45,
          ),
        ) +
        rect(-40, -32, 80, 13, C.pale, 6) +
        rect(-40, -32, 74, 13, C.teal, 6) +
        text(0, -21.5, "99%", 11, C.ink) +
        shape("M-58-6h116l10 8h-136z", "#aab3cf"),
    ),

  // Gỡ tấm thẻ tên khỏi chỗ cũ, dán sang ô mới; chiếc ghế trống chờ người.
  m13: () =>
    walls("#f9cdb0", "#c9714a", 418) +
    board(
      30,
      38,
      254,
      170,
      line("M126 44V66M46 88V66H206V88M46 118V132M206 118V132", C.navy, 4.5) +
        rect(94, 12, 64, 32, "#ffd3da", 5) +
        circle(126, 28, 8, C.coral) +
        rect(14, 88, 64, 32, "#d5efe9", 5) +
        circle(46, 104, 8, C.teal) +
        rect(
          94,
          88,
          64,
          32,
          "none",
          5,
          `stroke="${C.grey}" stroke-width="3" stroke-dasharray="6 5"`,
        ) +
        line("M126 66V86", C.grey, 4.5) +
        rect(174, 88, 64, 32, "#e2d8ff", 5) +
        circle(206, 104, 8, C.lilac) +
        rect(14, 132, 64, 28, "#fff1c9", 5) +
        circle(46, 146, 7, C.yellow),
    ) +
    person({
      ...CAST[7],
      x: 96,
      y: 266,
      s: 1.2,
      shirt: C.navy,
      look: 6,
      mood: "smile",
      arms: ["hip", "-22 16 -56 6 -84 -30"],
      hold: [
        "",
        g(
          16,
          -14,
          rect(-32, -16, 64, 32, "#cfe0ff", 5) + circle(0, 0, 8, C.blue),
          1,
          -8,
        ),
      ],
    }) +
    g(240, 478, chair(C.red), 1.1) +
    g(
      240,
      408,
      carton(
        g(-12, -46, plant(C.teal), 0.5) + rect(8, -66, 18, 24, C.paper, 2),
        72,
        42,
      ),
    ),

  // Rót cà phê phin qua ly đá đã có sữa, tay thong thả.
  m14: () =>
    walls("#9fd3e8", C.brown, 500) +
    shelf(76, 112, 118, "#5a86a8") +
    shelf(250, 112, 96, "#5a86a8") +
    drink(40, 112, "jar", 0.7) +
    g(80, 112, tin(C.coral), 0.76) +
    g(114, 112, tin(C.yellow), 0.76) +
    g(236, 112, phin, 0.86) +
    g(276, 100, plant(C.coral), 0.6) +
    person({
      ...CAST[3],
      x: 150,
      y: 246,
      s: 1.36,
      shirt: C.paper,
      mood: "shut",
      arms: ["-22 16 -56 42 -30 20", "-22 16 -52 50 -46 74"],
      over:
        shape("M-22 32h44l8 62h-60z", C.teal) +
        line("M-22 34L-12 2M22 34L12 2", C.teal, 5),
    }) +
    g(
      122,
      266,
      line("M-15-10q-20 2-12 24", C.grey, 6) +
        shape("M-17-22h36l-4 44h-28z", "#c3cae0") +
        shape("M-17-22h36l-1 8h-34z", C.brown),
      0.96,
      62,
    ) +
    circle(110, 274, 12.5, "#f8c9a4") +
    line("M147 273Q184 270 199 308", C.brown, 6.5) +
    g(204, 336, DRINK.coffee, 1.1) +
    circle(213, 347, 12.5, "#f8c9a4") +
    desk(408, "#8a5a45", 0) +
    g(52, 408, tin()) +
    g(
      118,
      408,
      g(
        0,
        -2,
        shape("M-17-30h34l-4 30h-26z", "#eaf6f7", 'opacity=".85"') +
          shape("M-14-9h28l-2 9h-24z", C.brown),
      ) + g(0, -30, phin, 0.84),
    ) +
    g(
      268,
      408,
      shape("M-32-46h64l-8 46h-48z", "#c3cae0") +
        rect(-35, -52, 70, 10, C.grey, 4) +
        each([-18, 0, 17], (x, i) =>
          g(x, -57, rect(-8, -8, 16, 16, C.paper, 3), 1, i * 25 - 20),
        ),
    ),

  // Quẹt một cái là hóa đơn chạy ra không dứt, quấn luôn người mua.
  m15: () =>
    walls("#7a3a5c", "#4a2340", 420) +
    g(82, 100, star(66, C.yellow, 14, 0.82) + text(0, 16, "0%", 46, C.red)) +
    rect(196, 44, 94, 118, C.ink, 10) +
    rect(204, 52, 78, 102, "#ffd3da", 5) +
    g(243, 100, phone(g(0, 0, star(13, C.yellow)), C.blue), 0.8) +
    person({
      ...CAST[5],
      x: 122,
      y: 232,
      s: 1.22,
      shirt: C.teal,
      mood: "worry",
      arms: ["-22 16 -50 46 -46 78", "-22 16 -46 38 -42 -4"],
      hold: [
        g(
          -2,
          26,
          rect(-22, -12, 44, 50, C.coral, 4) +
            line("M-9-12q9-22 18 0", C.paper, 4) +
            g(0, 14, star(9, C.paper)),
        ),
        g(0, -18, phone("", C.blue), 0.66),
      ],
    }) +
    line(
      "M88 268Q122 288 160 268M84 304Q122 326 162 302M84 344Q122 364 164 342M96 388Q124 402 150 386",
      C.paper,
      19,
    ) +
    line(
      "M96 268Q122 281 152 268M94 305Q122 320 154 303M94 345Q122 358 156 343",
      C.grey,
      3,
      'stroke-dasharray="8 6"',
    ) +
    rect(196, 344, 118, 156, "#5f2c4a") +
    rect(188, 334, 130, 14, "#a8623f", 4) +
    line("M162 342Q190 380 214 340T244 296", C.paper, 19) +
    g(
      252,
      334,
      rect(-26, -56, 52, 56, C.ink, 7) +
        rect(-19, -49, 38, 18, "#9ad7f2", 3) +
        each([0, 1, 2, 3, 4, 5], (i) =>
          circle(-12 + (i % 3) * 12, -22 + Math.floor(i / 3) * 12, 4, C.grey),
        ),
    ) +
    g(252, 270, money("card", { fill: C.blue }), 0.62, -8),

  // Đang chiếu màn hình thì tin nhắn than sếp hiện lên cho cả phòng đọc.
  m16: () =>
    walls("#5b4a9e", "#3a2f6e", 500) +
    board(
      24,
      40,
      202,
      178,
      rect(0, 0, 202, 178, C.pale, 2) +
        rect(0, 0, 202, 32, C.teal, 2) +
        g(20, 16, avatar(12)) +
        rect(40, 11, 74, 9, C.paper, 4) +
        rect(56, 44, 134, 52, C.coral, 12) +
        text(122, 81, "#@!?", 34, C.paper) +
        line("M168 106l5 6 10-13M160 106l5 6 10-13", C.blue, 3.4) +
        g(28, 146, avatar(19)) +
        rect(56, 128, 76, 36, C.paper, 13) +
        each([76, 94, 112], (x) => circle(x, 146, 5.5, C.grey)),
      C.ink,
    ) +
    person({
      ...CAST[0],
      x: 236,
      y: 232,
      s: 1.24,
      shirt: "#ffb35c",
      mood: "worry",
      arms: ["-22 16 -58 0 -30 -48", "-22 16 -58 0 -30 -48"],
    }) +
    rect(0, 400, 314, 100, "#2f2660") +
    each(
      [
        [52, 418, 1],
        [148, 408, 7],
        [252, 420, 2],
      ],
      ([x, y, who]) =>
        behind({
          ...CAST[who],
          x,
          y,
          s: 1.16,
          legs: "",
          arms: ["down", "down"],
        }),
    ),

  // Năm giờ chiều thứ sáu: gập máy, ra bờ hồ ngồi nhìn sao lên.
  m17: () =>
    bg("#4a4f9c") +
    rect(0, 150, 314, 80, "#7a62ac") +
    rect(0, 206, 314, 80, "#c9789d") +
    g(214, 82, star(34, C.yellow, 8, 0.5)) +
    stars([
      [40, 60, 3],
      [96, 104, 2.5],
      [148, 44, 2.5],
      [276, 150, 3],
      [290, 44, 2.5],
      [120, 156, 2],
    ]) +
    rect(0, 270, 314, 110, "#6f8fd0") +
    line(
      "M30 300h50M120 322h70M226 306h60M60 346h40M210 350h70",
      "#a9bdf0",
      5,
    ) +
    g(244, 284, tower("#3f3a63", "#ffd76a")) +
    rect(0, 372, 314, 128, "#3f7f6b") +
    line("M36 404V204", C.ink, 7) +
    g(36, 178, clock(17, 0), 1.24) +
    // ghế đá
    rect(74, 322, 210, 18, "#d5daea", 5) +
    rect(74, 372, 210, 18, "#eef1fb", 5) +
    rect(90, 390, 20, 58, "#b9c2dc") +
    rect(248, 390, 20, 58, "#b9c2dc") +
    line("M92 330V376M266 330V376", "#b9c2dc", 9) +
    person({
      ...CAST[5],
      x: 158,
      y: 272,
      s: 1.18,
      legs: "sit",
      mood: "shut",
      tilt: -5,
      arms: ["-22 16 -50 36 -68 46", "-22 16 -46 44 -36 14"],
      hold: ["", g(0, -8, DRINK.tea, 0.86)],
    }) +
    g(
      248,
      372,
      rect(-30, -44, 60, 44, C.navy, 6) +
        line("M-11-44v-9h22v9", C.navy, 5) +
        line("M-30-24h60", "#4a5480", 4),
    ),

  // Hành lang tối, tiếng thì thầm sau cửa; rọi đèn xuống mới biết là cuộn dây.
  m18: () =>
    walls("#3a457f", "#262e5c", 386) +
    pane(
      170,
      54,
      98,
      116,
      "#1b2350",
      circle(52, 48, 27, C.cream) + circle(42, 40, 22, "#1b2350"),
    ) +
    g(70, 386, doorway(96, 262, "#0f1430", "", "#59649a")) +
    each(
      [
        [54, 240, 5, 8, 6],
        [92, 226, 6, -7, -6],
      ],
      ([x, y, who, look, tilt]) =>
        person({
          ...CAST[who],
          x,
          y,
          s: 0.84,
          mood: "smile",
          look,
          tilt,
          arms: look > 0 ? ["down", "-22 16 -44 34 -32 -16"] : ["down", "down"],
        }),
    ) +
    shape("M22 124L-6 108V404L22 386z", "#7f8cc4") +
    text(150, 214, "?", 30, C.lilac) +
    text(134, 160, "…", 30, C.lilac) +
    shape("M206 330L74 414Q110 474 214 456z", "#ffe9a8", 'opacity=".5"') +
    g(128, 422, rope, 0.86) +
    person({
      ...CAST[0],
      x: 246,
      y: 268,
      s: 1.18,
      shirt: C.coral,
      mood: "worry",
      look: -7,
      arms: ["-22 16 -44 40 -32 52", "chin"],
      hold: [
        g(-4, 0, rect(-14, -7, 28, 15, C.ink, 4) + circle(-14, 0, 5, C.yellow)),
        "",
      ],
    }),

  // Đếm một hai ba, cả đội áo đỏ nhảy lên chụp hình.
  m19: () =>
    bg("#8fdcf2") +
    circle(157, 104, 62, C.yellow, 'opacity=".35"') +
    circle(157, 104, 46, C.yellow) +
    clouds([
      [44, 84, 0.56],
      [272, 66, 0.62],
    ]) +
    sea(284, "#6fa2ff") +
    sea(320, C.blue) +
    shape("M0 500v-134q157-34 314 0v134z", "#ffe0a3") +
    each([62, 157, 252], (x, i) =>
      oval(x + 4, i === 1 ? 452 : 446, 38, 7, "#e3bf7e"),
    ) +
    each(
      [
        [62, 268, 9],
        [252, 268, 2],
        [157, 252, 4],
      ],
      ([x, y, who]) =>
        person({
          ...CAST[who],
          x,
          y,
          s: 1,
          shirt: C.red,
          pants: C.navy,
          legs: "jump",
          mood: "laugh",
          arms: ["high", "high"],
          over: g(0, 44, star(12)),
        }),
    ) +
    g(
      40,
      486,
      rect(-32, -34, 64, 34, C.teal, 5) +
        rect(-35, -42, 70, 12, C.paper, 4) +
        line("M-12-18h24", C.paper, 5),
    ) +
    g(
      272,
      480,
      g(
        0,
        -20,
        circle(0, 0, 21, C.paper) +
          shape("M0-21A21 21 0 0 1 18-10L0 0z", C.coral) +
          shape("M18 10A21 21 0 0 1 0 21L0 0z", C.yellow) +
          shape("M-18 10A21 21 0 0 1-18-10L0 0z", C.blue),
      ),
    ),

  // Trên sân khấu đọc tên từng phòng, người được gọi đứng bật dậy.
  m20: () =>
    walls("#8fb6ea", "#5f7fc4", 500) +
    shape("M0 0h54q-6 90-54 130zM314 0h-54q6 90 54 130z", C.red) +
    board(
      74,
      36,
      166,
      106,
      times(5, (i) =>
        rect(
          18 + i * 28,
          92 - (24 + i * 12),
          18,
          24 + i * 12,
          [C.teal, C.yellow, C.lilac, C.blue, C.coral][i],
          3,
        ),
      ) + line("M10 94h146", C.grey, 4),
      C.ink,
    ) +
    person({
      ...CAST[7],
      x: 157,
      y: 222,
      s: 1.06,
      shirt: C.navy,
      mood: "laugh",
      arms: ["-22 16 -50 14 -66 -18", "-22 16 -46 44 -20 40"],
      hold: [
        "",
        g(
          0,
          0,
          rect(-15, -20, 30, 38, C.paper, 2) +
            line("M-8-10h16M-8-1h16M-8 8h9", C.grey, 3),
          1,
          6,
        ),
      ],
    }) +
    line("M137 330V232", C.ink, 5) +
    line("M137 232l6-8", C.ink, 5) +
    oval(145, 222, 7, 9, C.grey) +
    rect(0, 322, 314, 178, "#a8623f") +
    rect(0, 316, 314, 14, "#c98a5a") +
    g(34, 316, speaker(92)) +
    g(280, 316, speaker(92)) +
    behind({
      ...CAST[2],
      x: 56,
      y: 434,
      s: 1.1,
      legs: "",
      arms: ["down", "down"],
    }) +
    behind({
      ...CAST[1],
      x: 258,
      y: 434,
      s: 1.1,
      legs: "",
      arms: ["down", "down"],
    }) +
    behind({
      ...CAST[5],
      x: 157,
      y: 392,
      s: 1.22,
      legs: "",
      arms: ["-22 16 -50 -8 -46 -58", "-22 16 -50 -8 -46 -58"],
    }),

  // Xe chở cành đào, bánh chưng, quà cáp; đầu làng có người đứng đợi cơm.
  m21: () =>
    bg("#ffe3b0") +
    circle(70, 84, 32, C.yellow) +
    clouds([[232, 70, 0.6]]) +
    hills(212, "#b9dc8f", "#8fcf8b") +
    // nhà ở quê
    rect(188, 206, 108, 76, C.paper) +
    shape("M174 210L242 160L310 210z", C.coral) +
    rect(230, 232, 26, 50, C.brown, 2) +
    rect(200, 226, 20, 20, C.yellow, 2) +
    rect(266, 226, 20, 20, C.yellow, 2) +
    line("M278 170q10-14 0-26t6-24", C.paper, 6) +
    g(172, 254, elder("#8a5a45", "bun"), 0.4) +
    g(208, 256, elder("#5b6bd0", "short"), 0.4) +
    shape("M0 330Q120 268 250 282L262 282Q300 320 314 350V500H0z", "#c9a55b") +
    shape("M0 372Q150 300 256 284Q300 330 314 420V500H0z", "#d9b978") +
    g(
      282,
      470,
      shape("M-22 0v-46q0-18 22-18t22 18v46z", C.paper) +
        shape("M-22-40v-6q0-18 22-18t22 18v6z", C.red) +
        text(0, -14, "0", 24, C.ink),
    ) +
    g(
      138,
      372,
      line(
        "M-66-14Q-92-70-80-136M-74-60Q-104-84-112-116M-80-90Q-64-116-46-128",
        C.brown,
        6,
      ) +
        blossoms(
          [
            [-80, -140, 1.2],
            [-112, -120, 1.1],
            [-46, -132, 1.1],
            [-94, -90, 1],
            [-62, -106, 1],
            [-100, -142, 0.9],
            [-62, -152, 0.9],
            [-92, -64, 0.9],
          ],
          "#f28aa5",
        ) +
        g(-62, -14, gift(C.red, C.yellow, 44)) +
        g(-60, -66, banhchung, 0.62) +
        rider({
          body: C.teal,
          shirt: C.yellow,
          pants: C.navy,
          hair: "#2b2038",
          mood: "laugh",
          armUp: "-22 16 2 52 54 64",
          hat: helmet(C.coral),
        }),
      1.08,
    ),
};

/** Người nhà đứng vẫy đầu ngõ. */
function elder(shirt, cut) {
  return person({
    x: 0,
    y: -170,
    shirt,
    cut,
    hair: "#eceff8",
    mood: "laugh",
    look: -6,
    arms: ["-22 16 -50 0 -46 -48", "down"],
  });
}
