import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";

/**
 * Mọi hoa văn trong phòng đều vẽ bằng mã khi mở trang: không phải tải ảnh nào,
 * và không vướng bản quyền.
 */

type Ctx = CanvasRenderingContext2D;
type Rnd = () => number;

const TAU = Math.PI * 2;
export const SERIF = 'Georgia, "Noto Serif", "Times New Roman", serif';
/** Cho chữ có dấu tiếng Việt: Georgia trên Windows thiếu các chữ như ế, ề. */
export const SERIF_VI = '"Noto Serif", "Times New Roman", serif';

/** Ngẫu nhiên theo hạt giống cố định: lần nào mở trang phòng cũng trông như nhau. */
export function seeded(seed: number): Rnd {
  let a = seed * 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Vẽ bằng CPU chứ không nhờ card đồ hoạ: hoa văn nào cũng chỉ vẽ một lần, còn
 * card đồ hoạ phải dịch shader riêng cho từng kiểu nét, làm cả phòng khựng lại.
 */
export const pen = (canvas: HTMLCanvasElement) =>
  canvas.getContext("2d", { willReadFrequently: true })!;

export function paint(
  w: number,
  h: number,
  draw: (c: Ctx, rnd: Rnd) => void,
  { seed = 1, repeat = false } = {},
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(pen(canvas), seeded(seed));
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

const fill = (c: Ctx, color: string | CanvasGradient) => {
  c.fillStyle = color;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
};

/**
 * Vẽ các mảng loang màu trên tấm nhỏ rồi phóng to: không thấy khác, mà nhanh.
 * Phóng to vẫn là phần tốn nhất nên làm từng dải ngang một.
 */
function* wash(c: Ctx, draw: (s: Ctx) => void) {
  const { width: w, height: h } = c.canvas;
  const small = document.createElement("canvas");
  small.width = Math.ceil(w / 8);
  small.height = Math.ceil(h / 8);
  const s = pen(small);
  s.scale(small.width / w, small.height / h);
  draw(s);
  for (let i = 0; i < 4; i++) {
    const [y0, y1] = [i, i + 1].map((k) => Math.round((h * k) / 4));
    c.save();
    c.beginPath();
    c.rect(0, y0, w, y1 - y0);
    c.clip();
    c.drawImage(small, 0, 0, w, h);
    c.restore();
    if (i % 2) yield;
  }
}

/** Dải màu theo các mốc [vị trí, màu]. */
function stops(g: CanvasGradient, list: [number, string][]) {
  for (const [at, color] of list) g.addColorStop(at, color);
  return g;
}

/**
 * Hạt li ti cho vải, đá, giấy. Rắc lên một ô nhỏ rồi lát ra cả tấm, nhanh hơn
 * rắc từng hạt lên cả tấm rất nhiều.
 */
function speckle(c: Ctx, rnd: Rnd, n: number, colors: string[], size = 1.4) {
  const { width: w, height: h } = c.canvas;
  const tile = document.createElement("canvas");
  tile.width = tile.height = TILE;
  const t = pen(tile);
  const count = Math.round((n * TILE * TILE) / (w * h));
  for (let i = 0; i < count; i++) {
    t.fillStyle = colors[i % colors.length];
    t.fillRect(rnd() * TILE, rnd() * TILE, size, size);
  }
  c.fillStyle = c.createPattern(tile, "repeat")!;
  c.fillRect(0, 0, w, h);
}
const TILE = 256;

/**
 * Vân gỗ chạy ngang; tần số nguyên nên hai mép trái phải nối liền nhau. Vẽ trên
 * một dải hẹp rồi kéo ngang ra: vân nằm ngang nên không mất nét, mà nhanh hơn
 * hẳn vẽ thẳng lên cả tấm.
 */
function grain(
  c: Ctx,
  rnd: Rnd,
  y0: number,
  y1: number,
  dark: string,
  light: string,
  n: number,
) {
  const strip = document.createElement("canvas");
  const w = (strip.width = 128);
  const h = (strip.height = Math.ceil(y1 - y0));
  const s = pen(strip);
  for (let i = 0; i < n; i++) {
    const y = rnd() * h;
    const amp = 1 + rnd() * 5;
    const f = TAU * (1 + Math.floor(rnd() * 2));
    const ph = rnd() * TAU;
    s.strokeStyle = rnd() < 0.62 ? dark : light;
    s.globalAlpha = 0.05 + rnd() * 0.16;
    s.lineWidth = 0.6 + rnd() * rnd() * 5;
    s.beginPath();
    for (let x = 0; x <= w; x += w / 24)
      s.lineTo(x, y + Math.sin((x / w) * f + ph) * amp);
    s.stroke();
  }
  c.drawImage(strip, 0, y0, c.canvas.width, y1 - y0);
}

export const wood = (base: string, dark: string, light: string, seed: number) =>
  paint(
    512,
    512,
    (c, rnd) => {
      fill(c, base);
      grain(c, rnd, 0, 512, dark, light, 170);
    },
    { seed, repeat: true },
  );

/** Mặt bàn gỗ: năm tấm ván ghép, mép tối dần. */
export const tableTop = () =>
  paint(
    1536,
    928,
    (c, rnd) => {
      const n = 6;
      const h = 928 / n;
      for (let i = 0; i < n; i++) {
        c.fillStyle = ["#7d5238", "#86593d", "#754c34", "#815538"][i % 4];
        c.fillRect(0, i * h, 1536, h + 1);
        grain(c, rnd, i * h, (i + 1) * h, "#2f190e", "#d0a27a", 90);
        c.fillStyle = "rgb(20 7 0 / 65%)";
        c.fillRect(0, i * h - 1.5, 1536, 3);
        c.fillStyle = "rgb(255 214 160 / 12%)";
        c.fillRect(0, i * h + 1.5, 1536, 1.5);
      }
      for (const [x0, y0, x1, y1] of [
        [0, 0, 0, 130],
        [0, 928, 0, 798],
        [0, 0, 130, 0],
        [1536, 0, 1406, 0],
      ]) {
        c.fillStyle = stops(c.createLinearGradient(x0, y0, x1, y1), [
          [0, "rgb(18 6 0 / 55%)"],
          [1, "rgb(18 6 0 / 0%)"],
        ]);
        if (x0 === x1) c.fillRect(0, Math.min(y0, y1), 1536, 130);
        else c.fillRect(Math.min(x0, x1), 0, 130, 928);
      }
    },
    { seed: 4 },
  );

const GOLD = "#d9b260";

/** Ngôi sao bốn cánh. */
function spark(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    const q = i % 2 ? r * 0.22 : r;
    c.lineTo(x + q * Math.sin(a), y - q * Math.cos(a));
  }
  c.fill();
}

/** Mặt trăng: `phase` từ -1 (khuyết trái) qua 0 (tròn) tới 1 (khuyết phải). */
function moon(c: Ctx, x: number, y: number, r: number, phase: number) {
  c.beginPath();
  const bulge = 1 - Math.abs(phase) * 2;
  if (phase === 0) c.arc(x, y, r, 0, TAU);
  else {
    const s = Math.sign(phase);
    c.arc(x, y, r, -Math.PI / 2, Math.PI / 2, s > 0);
    c.ellipse(
      x,
      y,
      Math.abs(bulge) * r,
      r,
      0,
      Math.PI / 2,
      -Math.PI / 2,
      s > 0 === bulge > 0,
    );
  }
  c.fill();
}

/** Khung viền kép và ô đặt bộ bài, chung cho các tấm khăn. */
function border(c: Ctx, color: string, u: number) {
  const { width: w, height: h } = c.canvas;
  c.strokeStyle = color;
  c.fillStyle = color;
  for (const [inset, lw] of [
    [0.24, 0.045],
    [0.34, 0.014],
  ]) {
    c.lineWidth = lw * u;
    c.strokeRect(inset * u, inset * u, w - 2 * inset * u, h - 2 * inset * u);
  }
  for (const x of [0.62 * u, w - 0.62 * u])
    for (const y of [0.62 * u, h - 0.62 * u]) spark(c, x, y, 0.17 * u);
}

/** Khăn trải và phiến đá; `u` là số điểm ảnh ứng với một đơn vị trong phòng. */
const MAT_U = 146;
export const MAT_W = 10.5;
export const MAT_H = 6.1;

/** Hoa văn khăn; chạy hết `work` thì mới vẽ xong. */
export type Draft = { map: CanvasTexture; work: Generator<void> };

/**
 * Khăn to nên vẽ thành nhiều chặng, mỗi `yield` là một chặng, để lúc vẽ trước thì
 * xen được vào giữa các khung hình.
 */
const mat =
  (seed: number, draw: (c: Ctx, rnd: Rnd, u: number) => Generator<void>) =>
  (): Draft => {
    let work!: Generator<void>;
    const map = paint(
      Math.round(MAT_W * MAT_U),
      Math.round(MAT_H * MAT_U),
      (c, rnd) => (work = stages(c, draw(c, rnd, MAT_U))),
      { seed },
    );
    return { map, work };
  };

/** Canvas hay để dành nét tới phút chót mới tô; đọc thử một điểm để ép tô từng chặng. */
function* stages(c: Ctx, work: Generator<void>) {
  for (let more = true; more;) {
    more = !work.next().done;
    c.getImageData(0, 0, 1, 1);
    yield;
  }
}

export const feltMat = mat(5, function* (c, rnd, u) {
  const { width: w, height: h } = c.canvas;
  fill(c, "#2c6048");
  speckle(c, rnd, 26000, ["rgb(0 30 15 / 22%)", "rgb(150 230 180 / 9%)"], 2);
  yield;
  c.globalAlpha = 0.8;
  border(c, "#d8c27a", u);
  c.globalAlpha = 0.34;
  // Hoa hồng gió lớn giữa bàn.
  c.translate(w / 2, h * 0.6);
  c.strokeStyle = c.fillStyle = "#d8c27a";
  c.lineWidth = 0.02 * u;
  for (const r of [1.42, 1.5, 0.52]) {
    c.beginPath();
    c.arc(0, 0, r * u, 0, TAU);
    c.stroke();
  }
  for (let i = 0; i < 16; i++) {
    c.save();
    c.rotate((i * TAU) / 16);
    const long = i % 4 === 0 ? 1.36 : i % 2 === 0 ? 1.05 : 0.78;
    c.beginPath();
    c.moveTo(0, -long * u);
    c.lineTo(0.12 * u, -0.5 * u);
    c.lineTo(-0.12 * u, -0.5 * u);
    c.fill();
    c.restore();
  }
});

export const velvetMat = mat(8, function* (c, rnd, u) {
  const { width: w, height: h } = c.canvas;
  yield* wash(c, (s) => {
    s.fillStyle = stops(
      s.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.6),
      [
        [0, "#35427c"],
        [1, "#1b2247"],
      ],
    );
    s.fillRect(0, 0, w, h);
  });
  speckle(c, rnd, 20000, ["rgb(0 0 20 / 22%)", "rgb(170 190 255 / 7%)"], 2);
  yield;
  // Trời sao thêu chỉ bạc.
  for (let i = 0; i < 150; i++) {
    c.globalAlpha = 0.25 + rnd() * 0.5;
    c.fillStyle = "#e6ecff";
    const r = i % 9 ? 0.012 + rnd() * 0.014 : 0.07;
    if (i % 9) {
      c.beginPath();
      c.arc(rnd() * w, rnd() * h, r * u, 0, TAU);
      c.fill();
    } else spark(c, rnd() * w, rnd() * h, r * u);
  }
  c.globalAlpha = 0.85;
  border(c, GOLD, u);
  // Vòng tuần trăng.
  c.globalAlpha = 0.62;
  c.translate(w / 2, h * 0.6);
  c.strokeStyle = c.fillStyle = "#e3c67f";
  c.lineWidth = 0.018 * u;
  for (const r of [1.72, 1.12]) {
    c.beginPath();
    c.arc(0, 0, r * u, 0, TAU);
    c.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    const x = 1.42 * u * Math.sin(a);
    const y = -1.42 * u * Math.cos(a);
    if (i % 2) spark(c, x, y, 0.12 * u);
    else moon(c, x, y, 0.17 * u, i === 0 ? 0 : i === 6 ? 0.92 : (6 - i) / 7);
  }
  c.beginPath();
  c.arc(0, 0, 0.42 * u, 0, TAU);
  c.stroke();
  for (let i = 0; i < 16; i++) {
    c.save();
    c.rotate((i * TAU) / 16);
    c.beginPath();
    c.moveTo(0, -(i % 2 ? 0.78 : 1) * u);
    c.lineTo(0.06 * u, -0.5 * u);
    c.lineTo(-0.06 * u, -0.5 * u);
    c.fill();
    c.restore();
  }
});

export const stoneMat = mat(13, function* (c, rnd, u) {
  const { width: w, height: h } = c.canvas;
  // Mảng loang mờ rồi tới gân đá.
  yield* wash(c, (s) => {
    s.fillStyle = "#2a2d35";
    s.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = (0.6 + rnd() * 1.6) * u;
      const tone = i % 3 ? "96 106 126" : "10 11 16";
      s.fillStyle = stops(s.createRadialGradient(x, y, 0, x, y, r), [
        [0, `rgb(${tone} / 20%)`],
        [1, `rgb(${tone} / 0%)`],
      ]);
      s.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  c.lineJoin = "round";
  const line = (at: number[][], width: number, alpha: number) => {
    c.globalAlpha = alpha;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of at) c.lineTo(x, y);
    c.stroke();
  };
  for (let i = 0; i < 26; i++) {
    let x = rnd() * w;
    let y = rnd() * h;
    let a = 0.5 + (rnd() - 0.5) * 0.9 + (i % 4 ? 0 : 1.5);
    const size = 0.4 + rnd() * rnd() * 2.6;
    const at = [[x, y]];
    for (let k = 0; k < 90; k++) {
      x += Math.cos(a) * 0.085 * u;
      y += Math.sin(a) * 0.085 * u;
      a += (rnd() - 0.5) * 0.55;
      at.push([x, y]);
    }
    c.strokeStyle = i % 5 ? "#e8ebf2" : "#c9a25a";
    line(at, size * 5, 0.045);
    // Gân mờ dần về cuối, chia thành từng khúc.
    for (let k = 0; k < 90; k += 10)
      line(at.slice(k, k + 11), size, 0.42 * (1 - (k + 5) / 90));
    if (i % 9 === 8) yield;
  }
  c.globalAlpha = 0.55;
  c.strokeStyle = "#c9a25a";
  c.lineWidth = 0.03 * u;
  c.strokeRect(0.2 * u, 0.2 * u, w - 0.4 * u, h - 0.4 * u);
});

/** Giấy dán tường: sọc chìm và hoa văn trăng sao dát vàng. */
export const wallpaper = () =>
  paint(
    512,
    512,
    (c, rnd) => {
      fill(c, "#2b6263");
      c.fillStyle = "rgb(8 40 44 / 34%)";
      for (let i = 0; i < 4; i++) c.fillRect(i * 128, 0, 64, 512);
      c.strokeStyle = c.fillStyle = "#d3ab5c";
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 4; k++) {
          const x = i * 128 + 64 + (k % 2 ? 64 : 0);
          const y = k * 128 + 64;
          c.globalAlpha = 0.5;
          if ((i + k) % 2) moon(c, x % 512, y, 15, 0.7);
          else spark(c, x % 512, y, 17);
          c.globalAlpha = 0.24;
          for (const [dx, dy] of [
            [0, -34],
            [0, 34],
            [-30, 0],
            [30, 0],
          ]) {
            c.beginPath();
            c.arc((x + dx + 512) % 512, y + dy, 2.6, 0, TAU);
            c.fill();
          }
        }
      c.globalAlpha = 1;
      speckle(c, rnd, 9000, ["rgb(0 0 0 / 12%)", "rgb(255 255 255 / 4%)"]);
    },
    { seed: 2, repeat: true },
  );

/** Trời đêm ngoài cửa sổ: trăng khuyết, đồi xa và một thị trấn còn sáng đèn. */
export const nightSky = () =>
  paint(
    512,
    768,
    (c, rnd) => {
      fill(
        c,
        stops(c.createLinearGradient(0, 0, 0, 768), [
          [0, "#0a1033"],
          [0.5, "#23306f"],
          [0.78, "#5a4a8c"],
          [1, "#a8688f"],
        ]),
      );
      for (let i = 0; i < 190; i++) {
        c.globalAlpha = 0.3 + rnd() * 0.7;
        c.fillStyle = "#fff";
        const r = 0.6 + rnd() * 1.5;
        c.fillRect(rnd() * 512, rnd() * rnd() * 620, r, r);
      }
      c.globalAlpha = 1;
      const glow = c.createRadialGradient(330, 330, 20, 330, 330, 200);
      stops(glow, [
        [0, "rgb(255 244 214 / 55%)"],
        [1, "rgb(255 244 214 / 0%)"],
      ]);
      fill(c, glow);
      c.fillStyle = "#fff6dc";
      moon(c, 330, 330, 66, 0.72);
      for (const [y, amp, color, f] of [
        [610, 34, "#2a2a5e", 1.3],
        [668, 26, "#171a42", 2.1],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(0, 768);
        for (let x = 0; x <= 512; x += 16)
          c.lineTo(x, y + Math.sin((x / 512) * TAU * f + y) * amp);
        c.lineTo(512, 768);
        c.fill();
      }
      c.fillStyle = "#ffcf7a";
      for (let i = 0; i < 46; i++) {
        c.globalAlpha = 0.5 + rnd() * 0.5;
        c.fillRect(20 + rnd() * 470, 690 + rnd() * 60, 3, 4);
      }
    },
    { seed: 21 },
  );

/** Thảm tròn trải dưới bàn. */
export const rug = () =>
  paint(
    1024,
    1024,
    (c, rnd) => {
      c.translate(512, 512);
      for (const [r, color] of [
        [520, "#d8b36a"],
        [494, "#6d1f2a"],
        [430, "#d8b36a"],
        [422, "#1d3a4e"],
        [350, "#d8b36a"],
        [344, "#7c2631"],
        [170, "#d8b36a"],
        [162, "#1d3a4e"],
      ] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#e2c587";
      for (let i = 0; i < 24; i++) {
        c.save();
        c.rotate((i * TAU) / 24);
        spark(c, 0, -386, 24);
        c.beginPath();
        c.moveTo(0, -330);
        c.lineTo(20, -250);
        c.lineTo(0, -190);
        c.lineTo(-20, -250);
        c.fill();
        c.beginPath();
        c.arc(0, -462, 8, 0, TAU);
        c.fill();
        c.restore();
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      speckle(c, rnd, 40000, ["rgb(0 0 0 / 14%)", "rgb(255 255 255 / 6%)"], 2);
    },
    { seed: 6 },
  );

export const clockFace = () =>
  paint(256, 256, (c) => {
    c.fillStyle = "#f3e8cc";
    c.beginPath();
    c.arc(128, 128, 127, 0, TAU);
    c.fill();
    c.fillStyle = c.strokeStyle = "#3a2413";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `600 25px ${SERIF}`;
    "XII I II III IV V VI VII VIII IX X XI".split(" ").forEach((n, i) => {
      const a = (i * TAU) / 12;
      c.save();
      c.translate(128 + 96 * Math.sin(a), 128 - 96 * Math.cos(a));
      c.rotate(a);
      c.fillText(n, 0, 0);
      c.restore();
    });
    c.lineWidth = 2;
    c.beginPath();
    c.arc(128, 128, 74, 0, TAU);
    c.stroke();
  });

/** Tranh treo tường: mặt trời hoặc mặt trăng. */
export const framedArt = (sun: boolean) =>
  paint(256, 340, (c) => {
    fill(c, sun ? "#c8553b" : "#26356f");
    c.fillStyle = c.strokeStyle = sun ? "#f6cd6b" : "#efe6c8";
    c.translate(128, 158);
    if (sun) {
      for (let i = 0; i < 16; i++) {
        c.save();
        c.rotate((i * TAU) / 16);
        c.beginPath();
        c.moveTo(0, i % 2 ? -92 : -108);
        c.lineTo(11, -56);
        c.lineTo(-11, -56);
        c.fill();
        c.restore();
      }
      c.beginPath();
      c.arc(0, 0, 50, 0, TAU);
      c.fill();
    } else {
      moon(c, 14, 0, 82, 0.7);
      for (const [x, y, r] of [
        [-62, -84, 13],
        [52, -98, 9],
        [68, 58, 14],
        [-74, 66, 8],
        [6, 104, 11],
      ])
        spark(c, x, y, r);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.lineWidth = 5;
    c.strokeRect(14, 14, 228, 312);
  });

/** Bản đồ sao lớn trên tường. */
export const starChart = () =>
  paint(
    512,
    512,
    (c, rnd) => {
      fill(c, "#142a52");
      c.translate(256, 256);
      c.strokeStyle = c.fillStyle = "#e6cd8e";
      for (const [r, lw] of [
        [236, 5],
        [222, 1.5],
        [160, 1.5],
        [96, 1.5],
        [34, 1.5],
      ]) {
        c.lineWidth = lw;
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.stroke();
      }
      for (let i = 0; i < 24; i++) {
        c.save();
        c.rotate((i * TAU) / 24);
        c.globalAlpha = i % 2 ? 0.25 : 0.6;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(0, -34);
        c.lineTo(0, -222);
        c.stroke();
        c.restore();
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 7; i++) {
        let a = rnd() * TAU;
        let r = 60 + rnd() * 60;
        c.lineWidth = 1.8;
        c.beginPath();
        const dots: [number, number][] = [];
        for (let k = 0; k < 5; k++) {
          const at: [number, number] = [r * Math.cos(a), r * Math.sin(a)];
          dots.push(at);
          c.lineTo(...at);
          a += 0.12 + rnd() * 0.22;
          r = Math.min(205, r + 12 + rnd() * 34);
        }
        c.stroke();
        dots.forEach(([x, y], k) => spark(c, x, y, k % 2 ? 6 : 10));
      }
      c.beginPath();
      c.arc(0, 0, 20, 0, TAU);
      c.fill();
    },
    { seed: 33 },
  );

// Đường bờ biển vẽ tay thô [kinh độ, vĩ độ], đủ nhận ra các châu lục.
const LAND = [
  "-168,66 -156,71 -125,70 -95,72 -80,73 -62,60 -55,52 -66,44 -75,38 -81,31 -80,25 -84,30 -90,29 -97,26 -97,20 -91,18 -87,21 -88,16 -83,10 -78,8 -85,11 -95,16 -106,22 -113,31 -118,34 -124,41 -124,49 -135,58 -150,60 -160,55 -166,61",
  "-55,60 -43,60 -22,70 -18,80 -35,83 -60,81 -70,77 -54,70",
  "-78,8 -72,12 -60,9 -50,1 -35,-6 -39,-15 -48,-26 -57,-36 -65,-42 -68,-52 -74,-52 -73,-38 -70,-20 -76,-14 -81,-5 -78,2",
  "-17,15 -16,22 -10,30 -6,36 10,37 20,32 32,31 37,20 43,12 51,11 40,-3 40,-15 35,-22 32,-29 20,-35 17,-29 12,-17 13,-5 9,3 5,6 -8,4 -14,9",
  "-9,37 -9,43 -1,46 -4,48 3,51 8,54 10,57 6,59 6,62 14,68 26,71 40,67 55,69 70,73 90,76 105,78 130,72 160,70 180,68 178,63 163,59 156,51 155,59 140,59 135,54 141,49 135,43 129,41 129,35 126,35 125,39 121,40 118,38 122,36 120,32 121,28 115,22 108,21 106,18 109,13 107,10 105,9 104,11 100,13 101,7 104,1 101,3 98,9 97,16 92,22 87,21 80,15 77,8 73,17 70,21 66,25 57,26 50,30 52,24 56,24 58,20 45,13 42,17 35,28 34,31 36,36 28,37 27,40 40,41 38,45 31,46 28,43 23,40 23,37 19,41 13,45 18,40 12,38 9,44 3,43 0,39 -5,36",
  "-5,50 1,51 -1,54 -3,58 -6,57 -3,54",
  "-10,52 -6,52 -6,55 -9,54",
  "131,32 140,35 142,40 145,44 140,41 136,36",
  "95,5 106,-6 102,-4 98,1",
  "109,1 117,7 118,1 115,-4 110,-3",
  "105,-6 114,-7 115,-9 106,-8",
  "120,18 122,14 126,7 122,10",
  "131,-1 141,-3 150,-10 141,-9 133,-4",
  "114,-22 122,-17 130,-12 136,-12 141,-17 142,-11 146,-19 153,-27 150,-37 144,-38 136,-34 129,-32 116,-35 114,-30",
  "173,-35 178,-38 174,-41 168,-46 172,-41",
  "44,-16 50,-15 47,-25 44,-23",
];

/** Hai điểm cắm cờ trên quả địa cầu: Việt Nam và Anh. */
export const PINS = { vi: [106, 16], en: [-1, 52] } as const;

export const globeMap = () =>
  paint(
    1024,
    512,
    (c, rnd) => {
      fill(
        c,
        stops(c.createLinearGradient(0, 0, 0, 512), [
          [0, "#2f7f8e"],
          [0.5, "#2a93a0"],
          [1, "#2f7f8e"],
        ]),
      );
      const xy = (lon: number, lat: number) =>
        [((lon + 180) / 360) * 1024, ((90 - lat) / 180) * 512] as const;
      c.strokeStyle = "rgb(255 240 200 / 26%)";
      c.lineWidth = 1.2;
      for (let lon = -180; lon <= 180; lon += 30) {
        c.beginPath();
        c.moveTo(...xy(lon, 90));
        c.lineTo(...xy(lon, -90));
        c.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        c.beginPath();
        c.moveTo(...xy(-180, lat));
        c.lineTo(...xy(180, lat));
        c.stroke();
      }
      c.lineJoin = "round";
      LAND.forEach((line, i) => {
        c.beginPath();
        for (const p of line.split(" ")) {
          const [lon, lat] = p.split(",").map(Number);
          c.lineTo(...xy(lon, lat));
        }
        c.closePath();
        c.fillStyle = ["#e7c98a", "#efe3c4", "#d9b06a", "#e2b872", "#ebcf96"][
          i % 5
        ];
        c.strokeStyle = "#7c5a2c";
        c.lineWidth = 5;
        c.stroke();
        c.fill();
      });
      c.fillStyle = "#f3ead2";
      c.beginPath();
      c.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 32)
        c.lineTo(x, 462 + Math.sin(x / 60) * 7);
      c.lineTo(1024, 512);
      c.fill();
      for (const [lon, lat] of Object.values(PINS)) {
        const [x, y] = xy(lon, lat);
        c.fillStyle = "#fff6dc";
        c.beginPath();
        c.arc(x, y, 15, 0, TAU);
        c.fill();
        c.fillStyle = "#d8322f";
        c.beginPath();
        c.arc(x, y, 11, 0, TAU);
        c.fill();
      }
      speckle(c, rnd, 5000, ["rgb(60 30 0 / 10%)", "rgb(255 255 255 / 7%)"], 2);
    },
    { seed: 3 },
  );

/**
 * "Matcap": ảnh chụp sẵn cách một quả cầu kim loại bắt sáng, để đồng thau trông
 * như đồng thau mà không phải tính phản chiếu thật.
 */
const ball = (base: [number, string][], shine: string, rimLight: string) =>
  paint(256, 256, (c) => {
    fill(c, stops(c.createRadialGradient(104, 84, 6, 128, 132, 150), base));
    const h = c.createRadialGradient(92, 70, 0, 92, 70, 44);
    stops(h, [
      [0, shine],
      [1, "rgb(255 255 255 / 0%)"],
    ]);
    fill(c, h);
    const r = c.createRadialGradient(150, 190, 40, 128, 128, 132);
    stops(r, [
      [0.78, "rgb(0 0 0 / 0%)"],
      [0.93, rimLight],
      [1, "rgb(0 0 0 / 0%)"],
    ]);
    fill(c, r);
  });

export const brass = () =>
  ball(
    [
      [0, "#fff0b8"],
      [0.25, "#eec15f"],
      [0.5, "#b87d2a"],
      [0.72, "#6b4214"],
      [0.88, "#3b210a"],
      [1, "#8a5a22"],
    ],
    "rgb(255 255 240 / 95%)",
    "rgb(255 190 96 / 45%)",
  );

/** Quầng sáng tròn mềm, dùng cho nến, đèn và điểm nhấn. */
export const glow = () =>
  paint(128, 128, (c) => {
    fill(
      c,
      stops(c.createRadialGradient(64, 64, 0, 64, 64, 64), [
        [0, "rgb(255 255 255 / 100%)"],
        [0.25, "rgb(255 255 255 / 42%)"],
        [0.6, "rgb(255 255 255 / 10%)"],
        [1, "rgb(255 255 255 / 0%)"],
      ]),
    );
  });

export const flame = () =>
  paint(64, 128, (c) => {
    const drop = (w: number, top: number, color: string | CanvasGradient) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(32, top);
      c.bezierCurveTo(32 + w * 0.5, top + 38, 32 + w, 84, 32 + w * 0.7, 106);
      c.bezierCurveTo(32 + w * 0.4, 122, 32 - w * 0.4, 122, 32 - w * 0.7, 106);
      c.bezierCurveTo(32 - w, 84, 32 - w * 0.5, top + 38, 32, top);
      c.fill();
    };
    drop(
      24,
      4,
      stops(c.createLinearGradient(0, 4, 0, 122), [
        [0, "rgb(255 120 20 / 0%)"],
        [0.4, "rgb(255 150 40 / 85%)"],
        [1, "rgb(255 190 80 / 90%)"],
      ]),
    );
    drop(
      13,
      40,
      stops(c.createLinearGradient(0, 40, 0, 122), [
        [0, "rgb(255 240 170 / 40%)"],
        [0.5, "#fff3c4"],
        [1, "#8fb4ff"],
      ]),
    );
  });

/** Nền trong tủ kính: ánh đèn vàng rọi từ trên xuống. */
export const cabinetBack = () =>
  paint(512, 256, (c) => {
    fill(c, "#2a1509");
    for (const x of [90, 256, 422]) {
      const g = c.createRadialGradient(x, 10, 4, x, 60, 190);
      stops(g, [
        [0, "rgb(255 214 140 / 95%)"],
        [0.35, "rgb(222 142 62 / 62%)"],
        [1, "rgb(90 40 12 / 0%)"],
      ]);
      fill(c, g);
    }
  });

/** Chữ dát vàng trên nền trong suốt. */
export const goldText = (text: string, w: number, h: number, size: number) =>
  paint(w, h, (c) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `700 ${size}px ${SERIF}`;
    c.letterSpacing = `${size * 0.32}px`;
    c.fillStyle = stops(c.createLinearGradient(0, 0, 0, h), [
      [0, "#fff0bd"],
      [0.5, "#dcae52"],
      [1, "#9a6a22"],
    ]);
    c.fillText(text, w / 2 + size * 0.16, h / 2);
  });

export { fill, moon, spark, stops, TAU };
