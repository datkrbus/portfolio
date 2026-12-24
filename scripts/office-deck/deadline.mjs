import {
  C,
  CAST,
  bg,
  circle,
  confetti,
  each,
  flame,
  g,
  helmet,
  line,
  oval,
  person,
  phone,
  plant,
  rect,
  rider,
  sea,
  shade,
  shape,
  text,
} from "./kit.mjs";
import {
  backrest,
  behind,
  board,
  clock,
  desk,
  deskPhone,
  door,
  drink,
  files,
  hot,
  hotpot,
  lamp,
  laptop,
  lid,
  monitor,
  on,
  pane,
  plate,
  sheet,
  signal,
  skyline,
  table,
  times,
  walls,
} from "./props.mjs";
import { DRINK, avatar, due, mind } from "./suits.mjs";

/** Tờ lịch treo tường, ngày cuối tháng có in ngọn lửa. */
const wallCalendar = (x, y, c = C.red, s = 1) =>
  g(
    x,
    y,
    line("M0-31V-40", C.brown, 4) + due("calendar", c) + hot(20, 2, 0.2),
    s,
  );

/** Dấu tích xanh trong ô vuông. */
const tick = (x, y, s = 1) =>
  g(
    x,
    y,
    rect(-13, -13, 26, 26, C.green, 6) + line("M-6 0l5 6 9-12", C.paper, 4.4),
    s,
  );

const bee =
  line("M-4-6q-10-16-16-8t12 10M4-6q4-18 12-12t-8 14", "#dfe5f7", 5) +
  oval(0, 0, 15, 10, C.yellow) +
  line("M-5-9q-3 9 0 18M4-9.500q-3 9.500 0 19", C.ink, 4) +
  circle(12, -2, 2, C.ink);

const rain = (list) =>
  line(
    list.map(([x, y]) => `M${x} ${y}l-7 22`).join(""),
    C.paper,
    3.6,
    'opacity=".6"',
  );

/** Kiện hàng dán băng keo, đáy ở y = 0. */
const parcel = (w, h, fill = C.wood) =>
  rect(-w / 2, -h, w, h, fill, 3) +
  rect(-6, -h, 12, h, shade(fill, 0.3)) +
  rect(w / 2 - 24, -h + 8, 16, 12, C.paper, 2);

/** Hoa cúc trắng cắm bình, đáy bình ở y = 0. */
const daisies =
  each(
    [
      [-20, -84, -14],
      [19, -92, 12],
      [1, -112, 0],
    ],
    ([x, y]) =>
      line(`M0-30Q${x / 2} ${y / 2} ${x} ${y}`, C.green, 4.5) +
      circle(
        x,
        y,
        13,
        "none",
        `stroke="${C.paper}" stroke-width="10" stroke-dasharray="8 2.200"`,
      ) +
      circle(x, y, 9, "#ee9b1f"),
  ) + shape("M-15-46h30l-4 18q6 8 4 28h-30q-2-20 4-28z", C.teal);

/** Chất Deadline (Gậy, lửa): những thứ hối thúc quanh bàn làm việc. */
export const deadline = {
  // Sếp vừa gọi tới, cầm máy bật dậy giơ tay nhận việc.
  wands01: () =>
    walls("#ffd08a", C.brown, 500) +
    pane(28, 62, 82, 108, "#cdeaff", skyline(82, 108, "#93b7e8")) +
    g(256, 66, clock(8, 5)) +
    wallCalendar(256, 146) +
    person({
      ...CAST[2],
      x: 157,
      y: 268,
      s: 1.3,
      shirt: C.teal,
      mood: "laugh",
      lanyard: true,
      arms: ["-22 16 -48 2 -44 -58", "-22 16 -56 42 -50 4"],
      hold: [
        "",
        g(
          0,
          -30,
          line("M-32-22q-7 14 0 30M32-22q7 14 0 30", C.red, 5) +
            phone(
              g(0, -10, avatar(14)) +
                circle(-9, 20, 6, C.coral) +
                circle(9, 20, 6, "#4fd08a"),
              "#3d4c94",
            ),
          0.92,
        ),
      ],
    }) +
    desk(394, "#c98a5a") +
    g(140, 394, lid()) +
    drink(52, 394, "coffee", 1.15) +
    g(262, 394, files(3)),

  // Đứng trước bảng lộ trình, hai cái hẹn ghim sẵn, chỉ bút vào đường đi.
  wands02: () =>
    walls("#ffcf9e", "#c9714a", 424) +
    line("M58 250L44 458M256 250L270 458", C.grey, 8) +
    board(
      34,
      40,
      246,
      214,
      rect(0, 0, 246, 214, "#e4ebfb") +
        line(
          "M22 178Q52 96 96 132T168 118T214 54",
          C.coral,
          6,
          'stroke-dasharray="1 14"',
        ) +
        circle(22, 180, 8, C.teal) +
        line("M214 52V20", C.ink, 4) +
        shape("M214 18l26 9-26 10z", C.red) +
        g(68, 66, due("calendar", C.teal), 0.86, -4) +
        g(154, 62, due("calendar", C.red), 0.86, 4) +
        each(
          [
            [68, 38],
            [154, 34],
          ],
          ([x, y]) => circle(x, y, 5, C.blue),
        ),
    ) +
    person({
      ...CAST[7],
      x: 112,
      y: 292,
      s: 1.18,
      look: 5,
      arms: ["-22 16 -46 46 -22 58", "-22 16 -52 6 -78 -26"],
      hold: [
        g(6, 0, sheet(44, 54, "", "#dfe5f7"), 1, -10),
        line("M0 8L10-20", C.ink, 7) + line("M10-20l3-8", C.coral, 5),
      ],
    }) +
    g(272, 462, plant(C.teal), 1.35),

  // Bấm gửi xong, ngả lưng gối đầu lên tay; trên màn hình ba lá thư đều đã đi.
  wands03: () =>
    walls("#ffdca6", C.brown, 500) +
    g(46, 84, clock(17, 30)) +
    pane(246, 46, 50, 92, "#ffb98a", circle(25, 62, 15, C.yellow)) +
    desk(312, "#c98a5a", 0) +
    g(
      157,
      312,
      monitor(
        182,
        138,
        times(3, (i) =>
          g(
            0,
            -40 + i * 38,
            rect(-72, -15, 144, 30, i ? "#e9eefc" : "#dff3e4", 6) +
              rect(-64, -9, 26, 18, C.blue, 3) +
              line("M-62-7l11 9 11-9", C.paper, 3) +
              line("M-28-4h50M-28 5h32", C.grey, 4) +
              circle(54, 0, 10, C.green) +
              line("M49 0l4 4.500 7-9", C.paper, 3.6),
          ),
        ),
      ),
    ) +
    drink(34, 312, "tea", 1.05) +
    g(284, 312, files(2, 58)) +
    behind({
      ...CAST[1],
      x: 157,
      y: 372,
      s: 1.3,
      legs: "",
      arms: ["-22 16 -66 -6 -6 -28", "-22 16 -66 -6 -6 -22"],
    }) +
    backrest(157, 420, C.ink, 108, 100),

  // Xong việc lớn, quây quần nồi lẩu, cùng nâng ly.
  wands04: () =>
    bg("#8a3f3f") +
    line("M-4 50Q78 96 157 56T318 50", C.ink, 3) +
    each(
      [
        [24, 64],
        [62, 75],
        [102, 72],
        [212, 48],
        [252, 48],
        [290, 50],
      ],
      ([x, y]) =>
        circle(x, y + 6, 16, C.yellow, 'opacity=".22"') +
        circle(x, y + 6, 7, C.yellow),
    ) +
    person({
      ...CAST[5],
      x: 157,
      y: 206,
      s: 1.08,
      legs: "",
      mood: "laugh",
      arms: ["hip", "-22 16 -48 46 -2 56"],
      hold: ["", g(0, -12, DRINK.beer, 0.92)],
    }) +
    person({
      ...CAST[0],
      x: 50,
      y: 282,
      s: 1.14,
      legs: "",
      mood: "laugh",
      look: 7,
      arms: ["hip", "-22 16 -46 34 -54 -10"],
      hold: ["", g(2, -12, DRINK.soda, 0.9, 6)],
    }) +
    person({
      ...CAST[6],
      x: 266,
      y: 282,
      s: 1.14,
      legs: "",
      mood: "laugh",
      look: -7,
      arms: ["-22 16 -46 34 -54 -10", "hip"],
      hold: [g(-2, -12, DRINK.can, 0.96, -6), ""],
    }) +
    desk(398, "#d9905a", 0) +
    g(157, 398, hotpot, 1.12) +
    g(48, 398, plate()) +
    g(268, 398, plate(["#8fd93f", "#58ad73", "#8fd93f"])),

  // Phòng họp: năm người, ai cũng giơ cái hẹn của mình lên trước.
  wands05: () =>
    walls("#ffc98f", C.brown, 500) +
    person({
      ...CAST[4],
      x: 96,
      y: 204,
      s: 0.96,
      legs: "",
      mood: "yell",
      look: 6,
      arms: ["high", "down"],
      hold: [g(0, -22, due("alarm", C.teal), 0.86), ""],
    }) +
    person({
      ...CAST[9],
      x: 218,
      y: 204,
      s: 0.96,
      legs: "",
      mood: "yell",
      look: -6,
      arms: ["down", "high"],
      hold: ["", g(0, -24, due("phone", C.blue), 0.86)],
    }) +
    person({
      ...CAST[2],
      x: 157,
      y: 308,
      s: 1.06,
      legs: "",
      mood: "yell",
      arms: ["high", "high"],
      over: g(0, -106, due("calendar", C.red), 0.92),
    }) +
    person({
      ...CAST[1],
      x: 46,
      y: 326,
      s: 1.06,
      legs: "",
      mood: "yell",
      look: 8,
      arms: ["hip", "-22 16 -50 34 -42 -6"],
      hold: ["", g(4, -16, due("mail", C.coral), 0.8, 8)],
    }) +
    person({
      ...CAST[8],
      x: 268,
      y: 326,
      s: 1.06,
      legs: "",
      mood: "yell",
      look: -8,
      arms: ["-22 16 -50 34 -42 -6", "hip"],
      hold: [g(-4, -16, due("sand", C.purple), 0.8, -8), ""],
    }) +
    desk(420, "#c98a5a", 0) +
    drink(40, 420, "tea", 0.9) +
    drink(278, 420, "coffee", 0.9) +
    each(
      [
        [112, -8],
        [160, 5],
        [212, -4],
      ],
      ([x, r]) => g(x, 416, rect(-26, -4, 52, 6, C.paper, 2), 1, r / 2),
    ),

  // Khách vừa gật đầu: giơ điện thoại lên khoe, hai bên vỗ tay, hàng chờ gửi xếp dưới sàn.
  wands06: () =>
    walls("#ffb978", "#b5633f", 420) +
    board(
      70,
      46,
      174,
      92,
      line("M16 74L52 56L84 62L118 34L156 16", C.coral, 7) +
        shape("M160 10l-20 2 14 16z", C.coral) +
        line("M14 82h146", C.grey, 3),
    ) +
    confetti([
      [40, 60],
      [274, 74],
      [24, 150],
      [292, 168],
      [66, 178],
      [250, 172],
      [112, 164],
      [206, 158],
    ]) +
    person({
      ...CAST[7],
      x: 54,
      y: 282,
      s: 1,
      mood: "laugh",
      look: 7,
      arms: ["front", "front"],
    }) +
    person({
      ...CAST[4],
      x: 262,
      y: 282,
      s: 1,
      mood: "laugh",
      look: -7,
      arms: ["front", "front"],
    }) +
    line("M34 322l-9-6M50 312l-2-10M242 312l2-10M282 322l9-6", C.red, 4.5) +
    person({
      ...CAST[2],
      x: 157,
      y: 266,
      s: 1.18,
      mood: "laugh",
      lanyard: true,
      arms: ["hip", "high"],
      hold: ["", g(0, -26, phone(g(0, -2, tick(0, 0), 1.1)), 0.86)],
    }) +
    g(66, 488, parcel(84, 56) + g(6, -56, parcel(58, 40, "#d49a68"))) +
    g(246, 488, parcel(92, 48, "#d49a68") + g(-10, -48, parcel(60, 42))),

  // Cả phòng về hết, bảy việc cùng réo một người.
  wands07: () =>
    walls("#f2a65e", C.brown, 500) +
    g(48, 96, clock(6, 10)) +
    wallCalendar(262, 98) +
    each(
      [
        [112, 76, C.yellow, -6],
        [160, 92, "#ffb3c1", 5],
        [204, 72, "#bfe6c8", -3],
      ],
      ([x, y, c, r]) => g(x, y, due("memo", c), 0.7, r),
    ) +
    person({
      ...CAST[3],
      x: 157,
      y: 262,
      s: 1.24,
      legs: "",
      mood: "worry",
      arms: ["-22 16 -54 40 -35 -22", "-22 16 -50 36 -40 78"],
      hold: [rect(-6, -18, 12, 34, C.ink, 4), ""],
    }) +
    desk(380, "#c98a5a", 0) +
    g(
      58,
      380,
      monitor(
        92,
        70,
        rect(-34, -21, 40, 18, C.pale, 6) +
          rect(-8, 1, 42, 20, C.coral, 6) +
          text(13, 17, "???", 15, C.paper),
      ),
    ) +
    g(252, 380, laptop(text(0, 7, "99%", 21, C.red)), 1.05) +
    g(158, 380, deskPhone(C.red), 1.05),

  // Đường ngập, xắn quần nhảy cho kịp giờ.
  wands08: () =>
    bg("#8fb6d8") +
    rect(0, 96, 84, 300, "#5d79b0") +
    rect(200, 60, 114, 330, "#6f8dc4") +
    each([0, 1, 2, 3], (r) =>
      each([0, 1, 2], (c) =>
        rect(
          214 + c * 32,
          134 + r * 48,
          20,
          28,
          r % 2 ? C.yellow : "#c5dcf5",
          2,
        ),
      ),
    ) +
    each([0, 1, 2], (r) => rect(14, 124 + r * 50, 54, 26, "#c5dcf5", 2)) +
    g(
      257,
      92,
      rect(-48, -22, 96, 44, C.ink, 7) + text(0, 12, "7:59", 34, C.coral),
    ) +
    rain([
      [30, 40],
      [104, 60],
      [150, 30],
      [184, 104],
      [120, 150],
      [24, 260],
      [296, 330],
      [196, 300],
      [290, 24],
      [66, 6],
    ]) +
    sea(392, "#5f93b8") +
    person({
      ...CAST[8],
      x: 142,
      y: 262,
      s: 1.2,
      shirt: C.coral,
      pants: C.navy,
      legs: "jump",
      mood: "laugh",
      look: 6,
      arms: ["high", "high"],
      over:
        line("M-31 116L-20 138M46 119L56 134", CAST[8].skin, 14) +
        g(
          0,
          -110,
          rect(-40, -22, 80, 46, C.brown, 7) +
            line("M-13-22v-9h26v9", C.brown, 6) +
            rect(-40, -4, 80, 7, shade(C.brown, 0.25)),
        ),
    }) +
    sea(436, "#4b7fa6") +
    line(
      "M96 448q-22-8-26-30M122 452q-4-20 4-38M222 446q20-10 24-32M204 450q2-22-6-34",
      "#d5ecf7",
      6,
    ) +
    line("M20 474h44M240 480h50M130 484h40", "#8fc0dc", 5) +
    each([[268, 456, 12]], ([x, y, r]) =>
      g(
        x,
        y,
        oval(0, 0, 20, 8, C.yellow) + line("M-6-1Q2-12 12-2", C.red, 4),
        1,
        r,
      ),
    ),

  // Khuya rồi, dán miếng hạ sốt ngồi canh nốt việc cuối.
  wands09: () =>
    walls("#3a3f7a", "#23274f", 500) +
    pane(
      214,
      58,
      74,
      104,
      "#141a40",
      circle(50, 28, 13, C.cream) + skyline(74, 104, "#2f3a78"),
    ) +
    board(
      26,
      54,
      156,
      142,
      times(9, (i) => {
        const x = 30 + (i % 3) * 48;
        const y = 26 + Math.floor(i / 3) * 45;
        return i < 8
          ? tick(x, y, 1.15)
          : rect(x - 17, y - 17, 34, 34, C.yellow, 4) +
              g(x, y, due("alarm", C.red), 0.42) +
              hot(x + 15, y - 8, 0.3, 8);
      }),
    ) +
    person({
      ...CAST[0],
      x: 157,
      y: 302,
      s: 1.28,
      legs: "",
      mood: "flat",
      arms: ["-22 16 -50 44 -20 2", "-22 16 -50 40 -36 74"],
      hat:
        g(0, -14, rect(-15, -8, 30, 15, "#bfe6f5", 4), 1, -4) +
        line("M-16 9q6 4 12 0M4 9q6 4 12 0", "#c98a72", 2.4),
    }) +
    desk(406, "#8a5a45") +
    g(170, 406, lid(), 1.05) +
    g(266, 406, lamp(C.coral)) +
    drink(40, 406, "coffee", 1.02) +
    g(92, 385, due("digital", C.coral), 0.8),

  // Ôm chồng hồ sơ cao quá đầu, cái lưng lên tiếng.
  wands10: () =>
    walls("#ffcf9e", "#c9714a", 424) +
    g(256, 424, door(86, 236, "#9a6b4a")) +
    pane(24, 66, 74, 96, "#ffb98a", circle(36, 60, 17, C.yellow)) +
    person({
      ...CAST[6],
      x: 118,
      y: 248,
      s: 1.18,
      r: -7,
      shirt: C.blue,
      legs: "walk",
      mood: "worry",
      look: 8,
      tilt: 5,
      arms: ["-22 16 -20 58 26 72", "-22 16 -56 46 -66 74"],
      over:
        g(47, 80, files(10, 66)) +
        g(50, -40, due("alarm", C.red), 0.72, 6) +
        line("M-44 50l-12-6M-46 66h-14M-44 82l-12 6", C.red, 5) +
        shape("M-34 48l12 12-8 3 8 13-16-13 8-3z", C.red),
    }) +
    line("M58 200q-8 10-3 17q8 5 9-4q0-6-6-13z", "#8fd0ee", 3),

  // Áo len sọc ong, ôm thư đi phát, có việc mới là giơ tay xin làm.
  wands11: () =>
    walls("#ffe19a", "#d9a05a", 424) +
    pane(
      24,
      66,
      88,
      112,
      "#bfe6ff",
      g(20, 92, bee, 0.9, -14) + circle(70, 24, 13, C.yellow),
    ) +
    g(84, 166, plant(C.coral), 0.8) +
    g(264, 100, clock(9, 0)) +
    person({
      ...CAST[2],
      x: 150,
      y: 238,
      s: 1.2,
      shirt: C.yellow,
      pants: C.navy,
      mood: "laugh",
      look: 5,
      arms: ["-22 16 -46 46 -8 54", "high"],
      hold: [g(4, 4, due("mail", C.coral), 0.94, -8), ""],
      over: shape(
        "M-32 26h64l.6 12h-65.200zM-33 50h66l.6 12h-67.200zM-34 74h68l.6 12h-69.200z",
        C.ink,
      ),
    }) +
    table(258, 378, 104, 470, "#b5774a") +
    g(236, 378, files(3, 52, 2)) +
    drink(286, 378, "tea", 0.82),

  // Đèn xanh còn bảy giây: hai tay giữ lái, hồ sơ buộc sau yên.
  wands12: () =>
    bg("#ffb37a") +
    circle(70, 116, 34, "#ffe08a") +
    each(
      [
        [0, 200, 58, "#e8875f"],
        [58, 160, 52, "#d9744f"],
        [150, 212, 54, "#e8875f"],
        [204, 176, 50, "#d9744f"],
      ],
      ([x, y, w, c]) => rect(x, y, w, 420 - y, c),
    ) +
    line(
      "M84 186v90M176 236v70M228 202v90M28 228v70",
      "#ffd9a0",
      7,
      'stroke-dasharray="1 20"',
    ) +
    rect(0, 396, 314, 104, "#3b4470") +
    rect(0, 396, 314, 12, "#c9b9a0") +
    each([10, 120, 230], (x) => rect(x, 458, 62, 8, C.yellow, 3)) +
    g(276, 402, signal("07", 210, -1), 0.92) +
    line("M6 330h40M-4 356h34M10 382h30", C.paper, 6, 'opacity=".7"') +
    g(
      146,
      356,
      rider({
        body: C.red,
        shirt: C.ink,
        pants: C.navy,
        hair: "#2b2038",
        mood: "laugh",
        armUp: "-22 16 2 52 54 64",
        hat: helmet(C.yellow),
      }) +
        g(-70, -14, files(4, 46, 1)) +
        g(-52, 36, flame, 0.56, 20),
      1.12,
      -3,
    ),

  // Ngồi giữa phòng, việc gấp tới đâu cũng điềm nhiên.
  wands13: () =>
    walls("#ffbf69", C.brown, 500) +
    pane(24, 62, 72, 104, "#ffe3b0", skyline(72, 104, "#e8a06a", C.paper)) +
    wallCalendar(262, 104) +
    backrest(157, 172, C.red, 124, 220) +
    person({
      ...CAST[9],
      x: 157,
      y: 262,
      s: 1.32,
      shirt: C.ink,
      legs: "",
      glasses: "sun",
      arms: ["-22 16 -54 46 -30 76", "-22 16 -52 38 -48 -6"],
      hold: [
        "",
        line("M2 8L-6-22", C.coral, 7) + line("M-6-22l-2-7", C.ink, 4),
      ],
      over:
        shape("M-15 1L0 40L15 1Q0 13-15 1z", C.paper) +
        line("M-12 6Q0 26 12 6", C.yellow, 4),
    }) +
    desk(388, "#a8623f") +
    g(48, 388, daisies) +
    g(166, 388, files(2, 80)) +
    drink(268, 388, "coffee", 1.1),

  // Hai tay giữ bánh lái, mắt nhìn biển trước mặt.
  wands14: () =>
    bg("#b5673f") +
    rect(16, 44, 282, 176, "#ffcf8a") +
    circle(84, 112, 26, C.yellow) +
    shape("M206 178q34-52 70 0z", "#c9593f") +
    shape(
      "M16 170q20-10 40 0t40 0t40 0t40 0t40 0t40 0t42 0v50H16z",
      "#3f8fb0",
    ) +
    rect(16, 196, 282, 24, "#2f7596") +
    line("M110 44V220M204 44V220", "#8a4a2c", 9) +
    line("M16 44H298V220H16z", "#8a4a2c", 11) +
    person({
      ...CAST[6],
      x: 157,
      y: 250,
      s: 1.3,
      shirt: C.navy,
      tie: C.yellow,
      legs: "",
      mood: "smile",
      arms: ["-22 16 -58 40 -44 86", "-22 16 -58 40 -44 86"],
      hat:
        shape("M-37-20q0-27 37-27t37 27q-37 13-74 0z", C.paper) +
        shape("M-31-19q31 12 62 0v10q-31 12-62 0z", C.ink) +
        circle(0, -27, 7, C.yellow),
    }) +
    rect(-6, 418, 326, 90, "#7a4a30") +
    rect(-6, 410, 326, 14, "#9a6240", 4) +
    g(
      157,
      392,
      each([0, 45, 90, 135], (r) =>
        g(0, 0, rect(-5, -86, 10, 172, "#d9a06a", 5), 1, r),
      ) +
        circle(0, 0, 56, "none", `stroke="#d9a06a" stroke-width="16"`) +
        circle(0, 0, 56, "none", `stroke="#a8693f" stroke-width="4"`) +
        circle(0, 0, 18, C.yellow),
    ) +
    each([-1, 1], (k) => circle(157 + k * 57, 362, 12.5, CAST[6].skin)) +
    on(42, 410, mind("compass"), 1.04, 29) +
    g(274, 410, g(0, -26, due("alarm", C.red), 0.86)),
};
