import {
  C,
  CAST,
  bg,
  circle,
  clouds,
  each,
  g,
  heart,
  hills,
  line,
  person,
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
  behind,
  clock,
  desk,
  doorway,
  drink,
  hug,
  lamppost,
  pane,
  pendant,
  plate,
  shelf,
  sofa,
  table,
  tin,
  walls,
} from "./props.mjs";
import { DRINK, money } from "./suits.mjs";

/** Cầm ly trong tay: bàn tay nắm ngang thân ly. */
const held = (kind, s = 0.9, r = 0) => g(0, -8, DRINK[kind], s, r);

/** Khoanh tay trước ngực. */
const CROSSED = ["-22 16 -50 48 14 42", "-22 16 -50 50 14 54"];

/** Khay giấy xách tay cắm hai ly; quai ở (0,0). */
const carrier = (a, b) =>
  line("M-26 22Q0-16 26 22", C.brown, 5) +
  g(-16, 30, DRINK[a], 0.62) +
  g(16, 30, DRINK[b], 0.62) +
  shape("M-36 34h72l-6 26h-60z", C.wood) +
  rect(-36, 34, 72, 7, shade(C.wood, 0.24), 2);

/** Mấy miếng dưa lê trên dĩa. */
const melon =
  each([-20, 0, 20], (x) =>
    g(
      x,
      -17,
      shape("M-15-2A15 15 0 0 1 15-2z", "#8fcf6b", 'transform="rotate(-70)"') +
        shape("M-11-2A11 11 0 0 1 11-2z", "#fff3b8", 'transform="rotate(-70)"'),
      1.15,
    ),
  ) + shape("M-42-8h84q-6 9-18 9h-48q-12 0-18-9z", C.paper);

/** Tờ rơi dán tường, dưới có mấy dải giấy ghi số để xé. */
const flyer = (x, y, r, fill, body) =>
  g(
    x,
    y,
    rect(-27, -34, 54, 68, fill, 2) +
      body +
      line(
        "M-22 22v10M-13 22v10M-4 22v10M5 22v10M14 22v10M22 22v10",
        C.grey,
        2,
      ) +
      circle(0, -32, 4, C.red),
    1,
    r,
  );

/** Chất Đồng Nghiệp (Cốc, nước): hôm nay uống gì, ngồi với ai. */
export const colleagues = {
  // Người mới đẩy cửa bước vào, tay vẫy, tay xách nước mời cả phòng.
  cups01: () =>
    walls("#a9dfe3", "#6fb7bd", 400) +
    g(157, 400, doorway(136, 312, "#fff0c4", "", C.wood)) +
    g(
      255,
      400,
      shape("M-22-312L34-296V22L-22 0z", "#c98a5a") +
        circle(20, -138, 5, C.yellow),
    ) +
    person({
      ...CAST[5],
      x: 157,
      y: 216,
      s: 1.16,
      mood: "laugh",
      lanyard: true,
      arms: ["-22 16 -56 0 -52 -48", "down"],
      hold: ["", carrier("boba", "tea")],
    }) +
    line("M78 146l-10-7M92 132l-5-12M112 134l5-11", C.red, 5) +
    behind({
      ...CAST[2],
      x: 46,
      y: 420,
      s: 1.2,
      legs: "",
      arms: ["hip", "hip"],
    }) +
    behind({
      ...CAST[1],
      x: 282,
      y: 430,
      s: 1.2,
      legs: "",
      arms: ["hip", "hip"],
    }),

  // Ghế nhựa vỉa hè, hai đứa cụng ly, dĩa lạc ở giữa.
  cups02: () =>
    bg("#2f4a7c") +
    circle(250, 86, 26, C.cream) +
    stars([
      [40, 60, 2.5],
      [90, 120, 2],
      [200, 50, 2],
      [286, 150, 2.5],
      [150, 96, 2],
    ]) +
    rect(0, 196, 314, 146, "#e0a878") +
    awning(-10, 224, 12, C.teal, C.paper) +
    rect(110, 250, 94, 92, "#8a4a3a") +
    rect(120, 260, 74, 82, C.yellow) +
    rect(0, 342, 314, 158, "#8f9cc4") +
    line("M0 420h314M80 342L50 500M234 342l30 158", "#7f8cb6", 4) +
    each([66, 248], (x, i) => g(x, 354, stool(i ? C.blue : C.red), 1.15)) +
    person({
      ...CAST[0],
      x: 66,
      y: 244,
      s: 1.14,
      legs: "sit",
      mood: "laugh",
      look: 8,
      arms: ["-22 16 -46 46 -30 76", "-22 16 -48 42 -66 8"],
      hold: ["", held("beer")],
    }) +
    person({
      ...CAST[3],
      x: 248,
      y: 244,
      s: 1.14,
      legs: "sit",
      mood: "laugh",
      look: -8,
      arms: ["-22 16 -48 42 -66 8", "-22 16 -46 46 -30 76"],
      hold: [held("soda"), ""],
    }) +
    line("M157 186v-14M142 192l-9-11M172 192l9-11", C.yellow, 5) +
    table(157, 372, 96, 444, C.red) +
    g(146, 372, plate(["#d9a45b", "#c98a3c", "#e0b36a", "#c98a3c"])) +
    drink(186, 372, "can", 0.7),

  // Giờ nghỉ trưa: ba người chụm đầu quanh dĩa dưa, mỗi người một ly.
  cups03: () =>
    walls("#ffd3da", C.brown, 500) +
    pane(28, 54, 84, 92, "#cdeaff", clouds([[44, 50, 0.4]])) +
    shelf(236, 122, 116, "#e08fa0") +
    g(198, 122, tin(C.coral), 0.8) +
    drink(236, 122, "jar", 0.7) +
    g(272, 112, plant(C.teal), 0.6) +
    person({
      ...CAST[3],
      x: 62,
      y: 280,
      s: 1.2,
      legs: "",
      mood: "wink",
      look: 9,
      tilt: 9,
      arms: ["-22 16 -46 50 -28 78", "-22 16 -46 34 -34 -18"],
    }) +
    person({
      ...CAST[1],
      x: 160,
      y: 262,
      s: 1.2,
      legs: "",
      mood: "laugh",
      look: -8,
      tilt: -7,
      arms: ["-22 16 -46 54 -26 84", "-22 16 -50 46 -22 -2"],
    }) +
    person({
      ...CAST[7],
      x: 258,
      y: 280,
      s: 1.2,
      legs: "",
      mood: "laugh",
      look: -9,
      tilt: -9,
      arms: ["-22 16 -46 54 -30 82", "-22 16 -46 54 -30 82"],
    }) +
    desk(396, "#d98f7a", 0) +
    g(157, 397, melon, 1.1) +
    drink(60, 396, "boba", 1.05) +
    drink(228, 396, "tea", 1) +
    drink(272, 396, "juice", 1),

  // Bàn đã ba ly, người ta chìa thêm ly nữa mà vẫn khoanh tay.
  cups04: () =>
    walls("#bfe3d3", "#7fb79c", 500) +
    g(70, 0, pendant(60, C.coral)) +
    pane(190, 56, 96, 104, "#cdeaff", clouds([[52, 44, 0.45]])) +
    person({
      ...CAST[9],
      x: 262,
      y: 256,
      s: 1.14,
      mood: "smile",
      look: -9,
      arms: ["-22 16 -56 34 -74 -6", "hip"],
      hold: [held("boba", 0.95), ""],
    }) +
    person({
      ...CAST[8],
      x: 112,
      y: 282,
      s: 1.28,
      legs: "",
      mood: "flat",
      look: -8,
      tilt: -4,
      arms: CROSSED,
    }) +
    desk(408, "#a9744f", 0) +
    drink(52, 408, "coffee", 1.05) +
    drink(112, 408, "tea", 1.05) +
    drink(172, 408, "can", 1.05),

  // Ba người ôm thùng ra cửa, hai người ở lại đứng nhìn theo.
  cups05: () =>
    walls("#c5cde8", "#8f9cc4", 330) +
    g(254, 330, doorway(92, 240, "#fff0c4")) +
    g(52, 92, clock(17, 0)) +
    each(
      [
        [96, 4, "flat"],
        [172, 5, "worry"],
        [250, 2, "smile"],
      ],
      ([x, who, mood], i) =>
        person({
          ...CAST[who],
          x,
          y: 184,
          s: 0.86,
          legs: "walk",
          mood,
          look: 8,
          arms: ["", ""],
          over: hug(
            [
              g(-16, -46, plant(C.coral), 0.5) +
                rect(4, -70, 20, 30, C.yellow, 2),
              rect(-24, -66, 18, 24, C.paper, 2) + g(12, -58, DRINK.tea, 0.5),
              g(0, -50, plant(C.teal), 0.5),
            ][i],
            shade(CAST[who].shirt, -0.14),
            CAST[who].skin,
          ),
        }),
    ) +
    behind({
      ...CAST[3],
      x: 88,
      y: 372,
      s: 1.1,
      legs: "",
      arms: ["hip", "-22 16 -46 10 -76 16"],
    }) +
    behind({
      ...CAST[0],
      x: 186,
      y: 366,
      s: 1.14,
      legs: "",
      arms: ["hip", "-22 16 -48 -4 -42 -56"],
    }) +
    desk(456, "#a9744f", 0) +
    drink(42, 456, "tea", 0.95) +
    drink(266, 456, "coffee", 0.95),

  // Hẹn ở quán cũ, cùng xem lại tấm hình chụp cả phòng ngày xưa.
  cups06: () =>
    walls("#ffe0a8", C.brown, 500) +
    each(
      [
        [62, 92, C.teal],
        [252, 92, C.coral],
      ],
      ([x, y, c], i) =>
        rect(x - 36, y - 30, 72, 60, "#a8623f", 4) +
        rect(x - 30, y - 24, 60, 48, i ? "#bfe6ff" : "#ffd3da") +
        (i
          ? shape(`M${x - 30} ${y + 24}v-14l18-16 14 12 12-8 16 14v12z`, c)
          : g(x, y + 2, heart(C.coral), 0.44)),
    ) +
    g(157, 0, pendant(70, C.teal)) +
    person({
      ...CAST[1],
      x: 82,
      y: 260,
      s: 1.26,
      legs: "",
      mood: "laugh",
      look: 8,
      tilt: 6,
      arms: ["-22 16 -46 56 -26 86", "-22 16 -50 44 -36 72"],
    }) +
    person({
      ...CAST[6],
      x: 232,
      y: 260,
      s: 1.26,
      legs: "",
      mood: "laugh",
      look: -8,
      tilt: -6,
      arms: ["-22 16 -50 44 -36 72", "-22 16 -46 56 -26 86"],
    }) +
    g(
      157,
      334,
      rect(-46, -36, 92, 72, C.paper, 3) +
        rect(-39, -29, 78, 48, "#bfe6ff", 2) +
        each(
          [
            [-24, 0],
            [0, 6],
            [24, 2],
          ],
          ([x, i]) =>
            shape(`M${x - 11} 19q0-16 11-16t11 16z`, CAST[i].shirt) +
            circle(x, -7, 8.5, CAST[i].skin ?? C.skin) +
            shape(`M${x - 9}-7q0-11 9-11t9 11q-9-6-18 0z`, CAST[i].hair),
        ),
      1,
      -3,
    ) +
    each(
      [
        [126, 350, 1],
        [188, 350, 6],
      ],
      ([x, y, i]) => circle(x, y, 11.5, CAST[i].skin ?? C.skin),
    ) +
    desk(410, "#a9744f", 0) +
    drink(52, 410, "coffee", 1.02) +
    drink(262, 410, "coconut", 1.02) +
    g(157, 410, plate(["#c98a3c", "#e0b36a", "#c98a3c"])),

  // Tường dán bảy tờ rơi, tờ nào cũng đẹp như mơ; đứng đọc mà quên cả ly nước.
  cups07: () =>
    bg("#e0a084") +
    line(
      "M0 60h314M0 120h314M0 180h314M0 240h314M0 300h314M40 0v60M160 0v60M270 0v60M100 60v60M220 60v60M30 120v60M150 120v60M280 120v60M90 180v60M210 180v60M40 240v60M160 240v60M280 240v60",
      "#d18f73",
      3,
    ) +
    rect(0, 392, 314, 108, "#8f9cc4") +
    flyer(
      44,
      74,
      -4,
      "#bfe6ff",
      circle(10, -16, 8, C.yellow) +
        rect(-27, 0, 54, 18, C.blue) +
        shape("M-20 14q10-12 24 0z", "#ffe0a3"),
    ) +
    flyer(
      118,
      66,
      3,
      "#dff3e4",
      g(0, -10, money("vnd"), 0.56) + g(0, 8, money("vnd"), 0.56),
    ) +
    flyer(196, 70, -3, "#fff1c9", text(0, 2, "$$$", 23, C.green)) +
    flyer(270, 78, 5, "#ffd3da", g(0, -4, DRINK.coconut, 0.68)) +
    flyer(66, 164, 5, C.paper, g(0, -4, clock(1, 0), 0.72)) +
    flyer(160, 158, -4, "#e2d8ff", g(0, -2, star(21, C.gold))) +
    flyer(252, 170, -5, "#ffe0a3", text(0, 10, "???", 24, C.red)) +
    behind({
      ...CAST[2],
      x: 157,
      y: 292,
      s: 1.24,
      pants: C.navy,
      arms: ["-22 16 -52 34 -56 -6", "-22 16 -52 -6 -22 -44"],
      hold: [held("coffee"), ""],
    }),

  // Bàn quán còn nguyên mấy cái ly, một người đeo ba lô đi về phía xa.
  cups08: () =>
    bg("#24306a") +
    circle(70, 88, 32, C.cream) +
    circle(58, 78, 28, "#24306a") +
    stars([
      [130, 60, 2.5],
      [180, 110, 2],
      [30, 170, 2],
      [290, 60, 2.5],
      [220, 40, 2],
    ]) +
    hills(240, "#2f4a7c", "#294070") +
    shape("M172 262q-30 40 12 80T120 500H314V420Q210 360 226 262z", "#8f9cc4") +
    g(296, 352, lamppost(214), [-1, 1]) +
    behind({
      ...CAST[0],
      x: 196,
      y: 206,
      s: 0.92,
      shirt: C.coral,
      legs: "walk",
      arms: ["down", "down"],
      hold: [
        "",
        g(
          0,
          20,
          rect(-24, -16, 48, 34, C.brown, 5) +
            line("M-9-16v-7h18v7", C.brown, 5),
        ),
      ],
      over:
        rect(-24, 14, 48, 60, C.yellow, 13) +
        rect(-17, 42, 34, 24, shade(C.yellow, -0.16), 6) +
        line("M-10 14v-7h20v7", shade(C.yellow, -0.3), 4),
    }) +
    table(120, 398, 260, 520, "#8a5a45") +
    drink(36, 398, "tea", 0.94) +
    drink(84, 398, "beer", 0.94) +
    drink(134, 398, "cane", 0.94) +
    drink(180, 398, "can", 0.94) +
    drink(224, 398, "coffee", 0.94),

  // Ngồi khoanh tay ở quầy, trên kệ sau lưng có đủ chín món mình thích.
  cups09: () =>
    bg("#f2b86b") +
    rect(16, 34, 282, 246, "#a8623f", 8) +
    rect(26, 44, 262, 226, "#7d432c", 4) +
    each([110, 184, 258], (y) => rect(26, y, 262, 9, "#c98a5a")) +
    each(
      [
        ["jar", 58, 110],
        ["lager", 112, 110],
        ["vang", 202, 110],
        ["lager", 256, 110],
        ["canned", 52, 184],
        ["canned", 262, 184],
        ["vang", 54, 258],
        ["jar", 260, 258],
        ["bottled", 157, 110],
      ],
      ([kind, x, y]) => drink(x, y, kind, 0.94),
    ) +
    person({
      ...CAST[8],
      x: 157,
      y: 262,
      s: 1.36,
      shirt: C.blue,
      mood: "laugh",
      arms: CROSSED,
    }) +
    desk(398, C.wood, 0) +
    drink(62, 398, "beer", 1.12) +
    g(252, 398, plate(["#d9a45b", "#c98a3c", "#e0b36a"]), 1.1),

  // Tiệc cuối năm: khoác vai nhau sau bàn đầy nước.
  cups10: () =>
    walls("#bfe6ff", C.brown, 500) +
    line("M-4 44Q80 92 157 52T318 44", C.ink, 3) +
    each(
      [
        [22, 57, C.coral],
        [60, 68, C.yellow],
        [98, 67, C.teal],
        [136, 58, C.lilac],
        [178, 47, C.coral],
        [216, 46, C.yellow],
        [254, 47, C.teal],
        [292, 47, C.lilac],
      ],
      ([x, y, c]) => shape(`M${x - 12} ${y}h24l-12 24z`, c),
    ) +
    each(
      [
        [104, 200, 4],
        [212, 200, 1],
      ],
      ([x, y, who]) =>
        person({
          ...CAST[who],
          x,
          y,
          s: 1,
          legs: "",
          mood: "laugh",
          arms: ["down", "down"],
        }),
    ) +
    each(
      [
        [52, 292, 0],
        [262, 292, 7],
        [157, 284, 5],
      ],
      ([x, y, who], i) =>
        person({
          ...CAST[who],
          x,
          y,
          s: 1.1,
          legs: "",
          mood: "laugh",
          arms: [
            i === 0 ? "hip" : "-22 16 -48 4 -78 14",
            i === 1 ? "hip" : "-22 16 -48 4 -78 14",
          ],
        }),
    ) +
    desk(400, "#d98f7a", 0) +
    g(
      157,
      400,
      rect(-40, -34, 80, 34, C.paper, 5) +
        rect(-40, -34, 80, 13, "#ff9fb3", 5) +
        rect(-26, -56, 52, 24, C.paper, 5) +
        rect(-26, -56, 52, 10, "#ff9fb3", 5) +
        line("M0-58V-70", C.yellow, 5) +
        circle(0, -76, 5, C.coral),
    ) +
    each(
      [
        ["boba", 30],
        ["bubbly", 70],
        ["juice", 100],
        ["wine", 214],
        ["soda", 248],
        ["beer", 286],
      ],
      ([kind, x]) => drink(x, 400, kind, 0.84),
    ),

  // Em út bưng khay nước đi mời, trên một ly có dán giấy nhớ hình trái tim.
  cups11: () =>
    walls("#ffd3da", "#e08fa0", 420) +
    g(60, 420, doorway(80, 230, "#fff0c4", "")) +
    person({
      ...CAST[6],
      x: 66,
      y: 292,
      s: 0.86,
      mood: "smile",
      look: 8,
      arms: ["down", "-22 16 -46 0 -40 -44"],
    }) +
    g(258, 92, clock(15, 0)) +
    person({
      ...CAST[2],
      x: 186,
      y: 236,
      s: 1.22,
      shirt: C.blue,
      legs: "walk",
      mood: "laugh",
      arms: ["-22 16 -60 40 -52 62", "-22 16 -60 40 -52 62"],
      over:
        each(
          [
            [-29, "tea"],
            [0, "boba"],
            [29, "coffee"],
          ],
          ([x, kind]) => drink(x, 60, kind, 0.7),
        ) +
        g(
          3,
          38,
          rect(-10, -9, 20, 18, C.yellow, 2) + g(0, 1, heart(C.red), 0.2),
        ) +
        rect(-58, 58, 116, 9, C.brown, 4),
    }),

  // Tựa quầy pha cà phê, chìa ly mới pha ra mời; ngoài cửa có người ngó.
  cups12: () =>
    walls("#a9c8f0", C.brown, 500) +
    g(62, 440, doorway(92, 280, "#fff0c4")) +
    each(
      [
        [44, 214, 3, 7],
        [72, 270, 1, 7],
      ],
      ([x, y, who, look]) =>
        person({
          ...CAST[who],
          x,
          y,
          s: 0.86,
          legs: "",
          mood: "laugh",
          look,
          arms: ["down", "chin"],
        }),
    ) +
    shelf(240, 124, 116, "#8a5a45") +
    drink(206, 124, "jar", 0.62) +
    g(240, 124, tin(C.coral), 0.76) +
    g(274, 114, plant(C.teal), 0.56) +
    person({
      ...CAST[8],
      x: 184,
      y: 252,
      s: 1.32,
      shirt: C.paper,
      tie: C.blue,
      skin: C.skin,
      hair: "#2b2038",
      mood: "wink",
      tilt: -6,
      arms: ["-22 16 -54 42 -58 -2", "-22 16 -54 52 -66 108"],
      hold: [held("coffee", 0.98), ""],
    }) +
    desk(408, "#6b7fb8", 0) +
    g(
      270,
      408,
      rect(-34, -84, 68, 84, C.ink, 6) +
        rect(-26, -76, 52, 20, "#4a5480", 4) +
        circle(-14, -66, 4, C.coral) +
        circle(0, -66, 4, C.yellow) +
        rect(-8, -56, 16, 12, C.grey, 2) +
        rect(-30, -8, 60, 8, C.grey, 2) +
        g(0, -20, shape("M-9-10h18l-3 20h-12z", C.paper)),
    ) +
    drink(98, 408, "tea", 0.8),

  // Kéo ghế ngồi cạnh, vừa nghe vừa gỡ cuộn len rối; ấm trà để sẵn trên bàn.
  cups13: () =>
    walls("#c9b9ee", "#8f7cc8", 420) +
    pane(
      100,
      50,
      114,
      104,
      "#7f8fd0",
      line(
        "M20 20l-5 18M50 10l-5 18M80 26l-5 18M36 54l-5 18M66 60l-5 18M98 50l-5 18",
        C.paper,
        3,
        'opacity=".6"',
      ),
    ) +
    g(157, 442, sofa(286, C.teal), 1.06) +
    person({
      ...CAST[3],
      x: 88,
      y: 266,
      s: 1.16,
      legs: "sit",
      mood: "smile",
      look: 8,
      tilt: 5,
      arms: ["-22 16 -48 44 -22 56", "-22 16 -48 44 -22 50"],
      hold: [
        circle(8, 0, 17, C.coral) +
          line(
            "M-6-6q14-10 28 2M-6 4q14-10 28 2M0 14q10-8 20-2",
            shade(C.coral, -0.2),
            2.6,
          ),
        line("M0 0q22-20 26 6t-20 24t-18 30", C.coral, 3.4),
      ],
    }) +
    person({
      ...CAST[5],
      x: 228,
      y: 266,
      s: 1.16,
      shirt: C.yellow,
      legs: "sit",
      mood: "cry",
      look: -7,
      tilt: -7,
      arms: ["-22 16 -46 46 -24 62", "-22 16 -46 42 -26 -6"],
      hold: ["", shape("M-9-14l8 5 9-6 3 20-11 6-10-8z", C.paper)],
    }) +
    table(157, 424, 118, 492, "#a9744f") +
    g(
      132,
      424,
      shape("M-20 0q-8-28 8-34h24q16 6 8 34z", C.paper) +
        line("M22-22l14-10M-20-26q-16 2-12 16", C.paper, 6) +
        circle(0, -38, 5, C.blue) +
        line("M-16-14q16 8 32 0", C.blue, 3),
    ) +
    g(
      188,
      424,
      rect(-19, -20, 38, 20, C.blue, 3) +
        shape("M-9-20q0-16 9-12t9-4v16z", C.paper),
    ),

  // Đầu bàn bia hơi: anh nâng cốc, tay kia đặt lên vai đứa em.
  cups14: () =>
    bg("#2f6d7a") +
    rect(0, 0, 314, 60, "#275c68") +
    awning(-10, 60, 12, C.red, C.yellow) +
    g(74, 60, pendant(26, C.yellow)) +
    g(246, 60, pendant(26, C.yellow)) +
    person({
      ...CAST[2],
      x: 262,
      y: 288,
      s: 1.06,
      mood: "laugh",
      look: -8,
      arms: ["-22 16 -46 46 -20 70", "hip"],
    }) +
    person({
      ...CAST[4],
      x: 150,
      y: 246,
      s: 1.36,
      shirt: C.navy,
      mood: "smile",
      arms: ["-22 16 -54 10 -58 -38", "-22 16 -46 16 -70 44"],
      hold: [held("biahoi", 1.02), ""],
    }) +
    desk(406, "#d3a06a", 0) +
    g(60, 406, plate(["#d9a45b", "#c98a3c", "#e0b36a", "#c98a3c"]), 1.1) +
    drink(140, 406, "lager", 0.92) +
    drink(186, 406, "tea", 0.86) +
    drink(262, 406, "biahoi", 0.92),
};
