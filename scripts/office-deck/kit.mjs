/** Bảng màu, hình cơ bản và đồ vật dùng chung của bộ Công Sở. */
export const C = {
  ink: "#1d2340",
  cream: "#fbf3e1",
  paper: "#fffaf0",
  coral: "#ff6b57",
  red: "#d8433f",
  yellow: "#ffc845",
  gold: "#e79f1c",
  teal: "#2fb5a5",
  green: "#3f8f5f",
  blue: "#4a7dff",
  navy: "#262e5c",
  lilac: "#b79cff",
  purple: "#5b3f9e",
  grey: "#8b93b5",
  pale: "#dfe5f7",
  skin: "#f3b88f",
  brown: "#5a3524",
  wood: "#b9784a",
};

export const g = (x, y, body, s = 1, r = 0) =>
  `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ""}${s === 1 ? "" : ` scale(${Array.isArray(s) ? s.join(" ") : s})`}">${body}</g>`;
export const rect = (x, y, w, h, fill, r = 0, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
export const circle = (x, y, r, fill, extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
export const oval = (x, y, rx, ry, fill, extra = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const shape = (d, fill, extra = "") =>
  `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, stroke, w, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="${extra.includes("linecap") ? "butt" : "round"}" stroke-linejoin="round" ${extra.includes("linecap") ? "" : extra}/>`;
export const text = (x, y, s, size, fill, extra = "") =>
  `<text x="${x}" y="${y}" font-family="Consolas,Menlo,monospace" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${s}</text>`;

// ---------- Vật dùng chung ----------

export const stars = (list, fill = C.cream) =>
  list.map(([x, y, r]) => circle(x, y, r, fill)).join("");

export const cloud = (fill) =>
  shape(
    "M-62 18a22 22 0 0 1 4-43a34 34 0 0 1 62-14a27 27 0 0 1 44 16a21 21 0 0 1 8 41z",
    fill,
  );

export const flame =
  shape(
    "M0 0c-26-4-30-34-10-54c0 14 8 14 8 4c0-14-4-22 8-36c2 24 26 34 22 60c-2 18-14 26-28 26z",
    C.coral,
  ) + shape("M2-2c-14-2-16-20-4-32c2 10 8 6 8-4c10 10 14 34-4 36z", C.yellow);

/**
 * Đầu người, tâm (0,0), bán kính 30.
 * mood: smile | flat | worry | shut | laugh | wink (nháy mắt) | peek (nhắm một mắt)
 *       | yell (đang cãi) | cry (đang khóc)
 */
export function head({
  skin = C.skin,
  hair = C.brown,
  cut = "short",
  mood = "smile",
  look = 0,
  glasses = "",
}) {
  const back =
    cut === "long"
      ? shape("M-34-4c-2-44 70-44 68 0l4 46c-14 8-62 8-76 0z", hair)
      : cut === "bun"
        ? circle(0, -40, 15, hair)
        : "";
  const top = {
    short:
      "M-32-2c-6-44 70-46 64 0c-6-14-14-18-24-19c-12 6-28 6-34 4c-3 4-5 9-6 15z",
    long: "M-31 0c-6-44 68-44 62 0c-8-18-20-22-32-22c-14 2-24 8-30 22z",
    bun: "M-31-2c-5-42 67-42 62 0c-8-14-20-18-31-18s-23 4-31 18z",
    spiky:
      "M-32 0l-6-20 12 2-2-20 16 10 8-18 10 16 16-12-1 20 11 0-8 22c-8-14-14-17-28-17s-22 5-28 17z",
  }[cut];
  const eyes =
    mood === "shut" || mood === "laugh" || mood === "cry"
      ? line(
          mood !== "laugh"
            ? `M${-15 + look} 3q5 5 10 0M${5 + look} 3q5 5 10 0`
            : `M${-15 + look} 4q5-7 10 0M${5 + look} 4q5-7 10 0`,
          C.ink,
          3,
        )
      : (mood === "wink" || mood === "peek"
          ? line(`M${-15 + look} 3q5 5 10 0`, C.ink, 3)
          : circle(-10 + look, 2, 3.4, C.ink)) +
        circle(10 + look, 2, 3.4, C.ink);
  const brows =
    mood === "worry" || mood === "cry"
      ? line(`M${-17 + look}-8l10-4M${17 + look}-8l-10-4`, C.ink, 3)
      : mood === "yell"
        ? line(`M${-17 + look}-11l10 4M${17 + look}-11l-10 4`, C.ink, 3)
        : "";
  const mouth = {
    smile: `M${-8 + look} 13q8 8 16 0`,
    shut: `M${-6 + look} 14q6 5 12 0`,
    flat: `M${-6 + look} 15h12`,
    wink: `M${-8 + look} 13q8 8 16 0`,
    peek: `M${-6 + look} 15h12`,
    laugh: `M${-8 + look} 12q8 12 16 0z`,
    worry: `M${-7 + look} 18q7-7 14 0`,
    cry: `M${-7 + look} 19q7-8 14 0`,
    yell: `M${-5 + look} 14h10l-2 6h-6z`,
  }[mood];
  return (
    back +
    circle(-29, 4, 6, skin) +
    circle(29, 4, 6, skin) +
    circle(0, 0, 30, skin) +
    shape(top, hair) +
    eyes +
    brows +
    line(mouth, C.ink, 3) +
    (mood === "cry"
      ? line(`M${-12 + look} 11v7M${12 + look} 11v7`, "#6fc3ea", 5)
      : "") +
    (glasses
      ? [-10, 10]
          .map((d) =>
            glasses === "sun"
              ? rect(d + look - 9, -5, 18, 13, C.ink, 5)
              : circle(
                  d + look,
                  2,
                  8,
                  "none",
                  `stroke="${C.ink}" stroke-width="2.6"`,
                ),
          )
          .join("") + line(`M${-2 + look} 0h4`, C.ink, 2.6)
      : "")
  );
}

/** Làm tối (k<0) hoặc sáng (k>0) một màu hex. */
export const shade = (hex, k) =>
  "#" +
  [1, 3, 5]
    .map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16);
      const t = k < 0 ? v * (1 + k) : v + (255 - v) * k;
      return Math.round(t).toString(16).padStart(2, "0");
    })
    .join("");

export const heart = (fill = C.coral, s = 1) =>
  `<path d="M0 26C-44-4-32-38-13-38C-5-38-1-32 0-27C1-32 5-38 13-38C32-38 44-4 0 26z" fill="${fill}" transform="scale(${s})"/>`;

export const star = (r, fill = C.yellow, n = 5, inner = 0.45) =>
  shape(
    Array.from({ length: n * 2 }, (_, i) => {
      const a = (Math.PI * i) / n - Math.PI / 2;
      const q = i % 2 ? r * inner : r;
      return `${i ? "L" : "M"}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`;
    }).join("") + "z",
    fill,
  );

export const plant = (pot = C.coral) =>
  [-50, -22, 8, 36]
    .map((a) =>
      g(
        0,
        -14,
        shape(
          "M0 0c-14-16-12-38 0-52c12 14 14 36 0 52z",
          a % 4 ? C.green : "#58ad73",
        ),
        1,
        a,
      ),
    )
    .join("") + shape("M-20-16h40l-6 34h-28z", pot);

export const hills = (y, a, b) =>
  shape(`M0 ${y}q80-40 157-14t157-10V500H0z`, a) +
  shape(`M0 ${y + 50}q110-30 314 0V500H0z`, b);

export const confetti = (list) =>
  list
    .map(([x, y], i) =>
      g(
        x,
        y,
        rect(
          -5,
          -3,
          10,
          6,
          [C.coral, C.yellow, C.teal, C.lilac, C.blue][i % 5],
          2,
        ),
        1,
        i * 47,
      ),
    )
    .join("");

const LEGS = {
  stand: ["M-12 86L-14 158", "M12 86L14 158", [-18, 166], [18, 166]],
  sit: ["M-12 90L-30 142", "M12 90L30 142", [-36, 150], [36, 150]],
  walk: [
    "M-6 86L-24 122L-44 152",
    "M6 86L28 118L30 158",
    [-46, 160],
    [38, 166],
  ],
  jump: [
    "M-8 86L-36 110L-20 138",
    "M8 86L38 108L56 134",
    [-16, 146],
    [62, 140],
  ],
};
const ARM = {
  down: "-22 16 -38 50 -34 82",
  hip: "-22 16 -50 44 -24 70",
  front: "-22 16 -44 46 -10 52",
  chin: "-22 16 -44 44 -16 -4",
  high: "-22 16 -42 -24 -24 -84",
};

/**
 * Nhân vật đứng/ngồi, gốc (0,0) ở cổ; đỉnh đầu khoảng -66, bàn chân khoảng 170.
 * arms: [trái, phải], là tên trong ARM hoặc "x y x y x y" (vai, khuỷu, tay; đã tính theo bên trái).
 * hold: [trái, phải], hình đặt tại bàn tay.
 * legs: tên trong LEGS; "" là đứng sau bàn, quần kéo thẳng xuống cho khuất mặt bàn;
 * "none" là không vẽ chân (ngồi xe, hay dưới gầm bàn còn thấy sàn).
 */
export function person({
  x,
  y,
  s = 1,
  r = 0,
  flip = false,
  shirt = C.teal,
  pants = C.navy,
  shoes = C.paper,
  skin = C.skin,
  hair = C.brown,
  cut = "short",
  mood = "smile",
  look = 0,
  tilt = 0,
  legs = "stand",
  arms = ["down", "down"],
  hold = ["", ""],
  tie = "",
  lanyard = false,
  dress = false,
  glasses = "",
  hat = "",
  over = "",
}) {
  const L = LEGS[legs];
  const legArt = L
    ? line(L[0], pants, 21) +
      line(L[1], pants, 21) +
      oval(...L[2], 16, 8, shoes) +
      oval(...L[3], 16, 8, shoes)
    : legs === ""
      ? rect(-31, 88, 62, 142, pants)
      : "";
  const armArt = arms
    .map((a, i) => {
      if (!a) return "";
      const p = (ARM[a] ?? a).split(" ").map(Number);
      const sx = i ? -1 : 1;
      const [ax, ay, ex, ey, hx, hy] = p.map((v, k) => (k % 2 ? v : v * sx));
      return (
        line(`M${ax} ${ay}L${ex} ${ey}L${hx} ${hy}`, shade(shirt, -0.14), 17) +
        (hold[i] ? g(hx, hy, hold[i]) : "") +
        circle(hx, hy, 9.5, skin)
      );
    })
    .join("");
  const torso = dress
    ? "M-28 10q28-16 56 0L48 132q-48 14-96 0z"
    : "M-30 12q30-18 60 0l4 82h-68z";
  return g(
    x,
    y,
    legArt +
      shape(torso, shirt) +
      rect(-9, -14, 18, 24, shade(skin, -0.08), 8) +
      (lanyard
        ? line("M-14 4L0 36L14 4", C.yellow, 3.5) +
          rect(-9, 36, 18, 22, C.paper, 3) +
          rect(-5, 41, 10, 8, C.blue, 2)
        : "") +
      (tie
        ? shape("M-14 3L0 28L14 3q-14-7-28 0z", C.paper) +
          shape("M-5 14h10l6 44-11 12-11-12z", tie)
        : "") +
      g(0, -34, head({ skin, hair, cut, mood, look, glasses }) + hat, 1, tilt) +
      over +
      armArt,
    flip ? [-s, s] : s,
    r,
  );
}

// ---------- Người trong phòng ----------

/** Mười đồng nghiệp, lá nào cũng gặp lại họ. */
export const CAST = [
  { hair: "#6b3b26", shirt: "#2fb5a5" },
  { hair: "#2b2038", cut: "long", shirt: "#ffc845" },
  { hair: "#2b2038", cut: "spiky", shirt: "#ff6b57" },
  { hair: "#7a3b2a", cut: "bun", shirt: "#8a6fe0", skin: "#f8c9a4" },
  { hair: "#8b93b5", shirt: "#4a7dff", glasses: "round" },
  { hair: "#c98a4a", cut: "long", shirt: "#ef7fa0", skin: "#f8c9a4" },
  { hair: "#1d1a2c", shirt: "#fffaf0", skin: "#c98558" },
  { hair: "#2b2038", cut: "bun", shirt: "#3f8f5f", glasses: "round" },
  { hair: "#5a3524", cut: "spiky", shirt: "#ffb35c", skin: "#c98558" },
  { hair: "#1d1a2c", cut: "long", shirt: "#d8433f", skin: "#c98558" },
];

// ---------- Đồ vật Việt Nam ----------

/** Gà con, linh vật của lính mới; tâm (0,0), cao khoảng 60. */
export const chick =
  line("M-6 26v9l-6 3M-6 35l4 4M8 26v9l-5 3M8 35l6 3", C.gold, 3.5) +
  oval(0, 10, 24, 19, C.yellow) +
  shape("M-20 4l-14-10 3 19z", C.yellow) +
  circle(13, -12, 15, C.yellow) +
  shape("M7-25q0-10 6-4q3-10 7-1q6-3 3 7z", C.red) +
  shape("M27-14l13 4-13 6z", C.coral) +
  circle(17, -15, 2.8, C.ink) +
  line("M-9 9c6 9 16 8 20-1", C.gold, 3.5);

/** Ghế nhựa, mặt ghế ở y = 0, cao 44. */
export const stool = (fill = C.red) =>
  shape("M-22 2h44l7 42h-11l-4-18h-28l-4 18h-11z", shade(fill, -0.18)) +
  rect(-27, -6, 54, 12, fill, 5) +
  rect(-9, 9, 18, 8, shade(fill, -0.36), 3);

/** Phin nhôm, đáy ở y = 0, cao 44. */
export const phin =
  rect(-24, -5, 48, 6, C.grey, 3) +
  shape("M-17-34h34l-3 29h-28z", "#c3cae0") +
  shape("M-13-34h7l2 29h-6z", C.paper, 'opacity=".6"') +
  rect(-20, -39, 40, 7, C.grey, 3) +
  circle(0, -42, 4, C.grey);

/** Nón lá đội trên đầu (dùng cho hat, gốc ở tâm đầu). */
export const nonla =
  shape("M-50-12Q-14-44 0-62Q14-44 50-12Q0 2-50-12z", "#ecd08f") +
  line("M-36-18Q0-8 36-18M-22-31Q0-22 22-31M-9-46Q0-41 9-46", "#c9a65c", 2.6);

/** Mũ bảo hiểm (dùng cho hat). */
export const helmet = (fill = C.coral) =>
  shape("M-34-9q-3-37 34-37t34 37z", fill) +
  shape("M-9-46q9-2 18 0l3 37h-24z", shade(fill, 0.45), 'opacity=".55"') +
  rect(-34, -14, 78, 8, shade(fill, -0.3), 4) +
  line("M-28-6q-2 26 20 34", C.ink, 3);

/** Bao lì xì, tâm (0,0), cao 46. */
export const lixi = (fill = C.red) =>
  rect(-16, -23, 32, 46, fill, 4) +
  shape("M-16-19q16 18 32 0v-4h-32z", shade(fill, -0.22)) +
  circle(0, 3, 7.5, C.yellow) +
  line("M-8 15h16", C.yellow, 2.6);

/** Bong bóng chat, tâm (0,0). */
export const bubble = (w, h, fill, body = "", tail = -1) =>
  shape(
    `M${tail * (w / 2 - 22)} ${h / 2 - 4}l${tail * 10} 18 ${-tail * 26}-14z`,
    fill,
  ) +
  rect(-w / 2, -h / 2, w, h, fill, Math.min(14, h / 2)) +
  body;

/** Điện thoại, tâm (0,0), 48×84. */
export const phone = (screen = "", fill = C.paper) =>
  rect(-24, -42, 48, 84, C.ink, 8) + rect(-19, -35, 38, 68, fill, 4) + screen;

/** Cành hoa (mai vàng hoặc đào hồng): danh sách [x, y, cỡ]. */
export const blossoms = (list, fill = C.yellow) =>
  list
    .map(([x, y, s = 1], i) =>
      g(
        x,
        y,
        [0, 72, 144, 216, 288]
          .map((a) => g(0, 0, oval(0, -8, 5.4, 7.4, fill), 1, a))
          .join("") + circle(0, 0, 4, shade(fill, -0.35)),
        s,
        i * 31,
      ),
    )
    .join("");

/** Bánh chưng, tâm (0,0), 52×52. */
export const banhchung =
  rect(-26, -26, 52, 52, C.green, 5) +
  rect(-26, -26, 52, 52, "#58ad73", 5, 'opacity=".45"') +
  line("M-9-26v52M9-26v52M-26-9h52M-26 9h52", "#e9e0a8", 3);

/** Mì gói, đáy ở y = 0. */
export const noodles =
  line(
    "M-16-26q6-10 0-20M2-28q6-10 0-20M18-26q6-10 0-20",
    C.paper,
    3.5,
    'opacity=".7"',
  ) +
  shape("M-34-22h68q-2 22-20 22h-28q-18 0-20-22z", C.coral) +
  oval(0, -22, 34, 8, "#ffe08a") +
  line("M-22-22q6-5 12 0t12 0t12 0", C.gold, 3) +
  line("M8-26l34-24M14-24l36-18", C.brown, 3.5);

/** Trâu đứng nhìn sang phải, lưng ở y = 0, chân chạm y = 104. */
export const buffalo = (fill = "#59607c") => {
  const dark = shade(fill, -0.22);
  return (
    line("M-78 22q-20 18-12 48", dark, 6) +
    oval(-91, 74, 5, 9, C.ink) +
    [-56, 34].map((x) => rect(x - 2, 60, 19, 44, dark, 6)).join("") +
    shape(
      "M-84 34C-86 2-50 0 0 0S60 4 66 26C70 54 52 74 0 74S-82 68-84 34z",
      fill,
    ) +
    [-68, 22]
      .map((x) => rect(x, 56, 20, 48, fill, 6) + rect(x, 96, 20, 9, C.ink, 3))
      .join("") +
    line("M72 0C50-20 52-40 78-46M106-2C132-14 134-36 112-46", "#cdbf95", 10) +
    shape("M62 2q28-16 52 0q4 26-8 44q-18 12-36 0q-12-18-8-44z", fill) +
    oval(88, 42, 20, 13, shade(fill, 0.3)) +
    circle(81, 41, 2.6, C.ink) +
    circle(95, 41, 2.6, C.ink) +
    circle(75, 16, 3.6, C.ink) +
    circle(102, 16, 3.6, C.ink) +
    oval(54, 10, 11, 6, dark) +
    oval(122, 8, 11, 6, dark)
  );
};

// ---------- Dựng cảnh ----------

/** Vẽ cùng một hình ở nhiều chỗ. */
export const each = (list, draw) => list.map(draw).join("");

export const bg = (fill) => rect(0, 0, 314, 500, fill);

export const sea = (y, fill) =>
  shape(`M-20 ${y}q26-16 52 0t52 0t52 0t52 0t52 0t52 0t52 0V500H-20z`, fill);

export const clouds = (list, fill = C.paper) =>
  each(list, ([x, y, s = 1]) => g(x, y, cloud(fill), s));

/** Người đi xe máy sang phải, gốc giữa thân xe; bánh chạm đất ở y ≈ 82. */
export const rider = ({
  body,
  shirt,
  pants = C.navy,
  item = "",
  armUp = "-22 16 -50 2 -46 -46",
  ...rest
}) =>
  [-52, 66]
    .map((x) => circle(x, 60, 22, C.ink) + circle(x, 60, 10, C.grey))
    .join("") +
  line("M66 58L46-34", C.ink, 8) +
  line("M34-38h24", C.ink, 7) +
  shape("M-80 44q-4-46 32-46h46q10 34 16 48h-60z", body) +
  rect(-10, 42, 58, 13, shade(body, -0.25), 6) +
  shape("M42-24q20 30 22 70h-20q-2-40-16-62z", body) +
  circle(56, -20, 7, C.yellow) +
  rect(-64, -12, 64, 14, C.ink, 7) +
  person({
    x: -26,
    y: -94,
    s: 0.95,
    shirt,
    legs: "none",
    look: 8,
    arms: [armUp, "-22 16 -46 46 -71 59"],
    hold: [item, ""],
    ...rest,
  }) +
  line("M-24-8L16 0L14 36", pants, 21) +
  oval(22, 42, 16, 8, C.paper);

/** Che mặt bằng tóc, để nhân vật quay lưng lại (dùng cho hat). */
export const fromBehind = (hair) =>
  shape("M-33-2c-6-48 72-50 66 0c4 26-10 35-33 35s-37-9-33-35z", hair);
