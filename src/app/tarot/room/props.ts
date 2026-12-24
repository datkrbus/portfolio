import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshMatcapMaterial,
  PlaneGeometry,
  PointLight,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  type Material,
  type Texture,
} from "three";
import type { DeckId, Lang, TableId } from "../settings";
import { DECK_IDS, TABLES } from "../settings";
import { SHELF } from "./books";
import { boxArt, LOOK } from "./covers";
import { Batch, FIRST, lathe, plank } from "./geo";
import * as P from "./paint";

/**
 * Kích thước trong phòng tính theo bề ngang một lá bài (= 1). Mặt bàn ở y = 0,
 * người xem ngồi phía +Z nhìn về -Z.
 */
const FLOOR = -7.5;
const WALL = -13.2;
const SIDE = 13.2;
const CEIL = 12.5;
/** Mặt bàn: nửa bề ngang, mép xa và mép gần. */
export const TABLE = { x: 5.7, far: -3.65, near: 3.05 };

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => {
  const c = new Color(hex);
  return [c.r, c.g, c.b];
};

type Shared = ReturnType<typeof sharedMaterials>;

/*
 * Mỗi kiểu chất liệu khác nhau là một shader phải dịch lúc mở trang, nên cả phòng
 * chỉ dùng vài kiểu: gỗ và tranh (Lambert có ảnh), màu trơn (`paint`, màu nằm ở
 * đỉnh), đồng thau, và hai kiểu tự sáng dưới đây.
 */

/** Tự sáng, có ảnh: bầu trời, kính, quầng sáng, chữ. */
const lit = (map: Texture, more = {}) =>
  new MeshBasicMaterial({ map, transparent: true, ...more });

/** Tự sáng, một màu: bóng đèn, chao đèn, màn tối. */
export const glare = (color: string, more = {}) =>
  new MeshBasicMaterial({
    color,
    transparent: true,
    toneMapped: false,
    ...more,
  });

export function sharedMaterials() {
  const lambert = (map: Texture, more = {}) =>
    new MeshLambertMaterial({ map, ...more });
  return {
    walnut: lambert(P.wood("#5b3018", "#1f0c03", "#b47443", 11)),
    oak: lambert(P.wood("#8a5530", "#3b1b08", "#d9a36c", 12)),
    ebony: lambert(P.wood("#38200f", "#0d0401", "#8a5630", 13)),
    paint: new MeshLambertMaterial({ vertexColors: true }),
    brass: new MeshMatcapMaterial({ matcap: P.brass() }),
    glow: P.glow(),
  };
}

const flat = (w: number, h: number) => new PlaneGeometry(w, h);

const sprite = (map: Texture, color: string, size: number, opacity = 1) => {
  const s = new Sprite(
    new SpriteMaterial({
      map,
      color,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    }),
  );
  s.scale.setScalar(size);
  return s;
};

// ---------- Vỏ phòng ----------

/*
 * Mọi hàm dựng đồ bên dưới đều bỏ phần đứng yên vào chung một `still`, để cả căn
 * phòng chỉ tốn một lệnh vẽ cho mỗi chất liệu. Phần cử động được thì để riêng.
 */

/** Sàn, tường, cửa sổ, kệ sách và đồ trang trí đứng yên. */
export function buildShell(m: Shared, still: Batch) {
  const g = new Group();
  const b = still.from(0, 0, 0);
  const depth = 26;

  const boards = P.wood("#6b3f22", "#241005", "#b87a48", 14);
  boards.repeat.set(1, 1);
  const floorMat = new MeshLambertMaterial({ map: boards });
  for (let i = 0; i < 18; i++)
    b.add(floorMat, plank(1.46, 0.2, depth), {
      x: -12.75 + i * 1.5,
      y: FLOOR - 0.1,
      z: WALL + depth / 2,
    });
  const rug = new Mesh(
    new CircleGeometry(9, 56),
    new MeshLambertMaterial({ map: P.rug() }),
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, FLOOR + 0.03, -0.4);
  rug.receiveShadow = true;
  g.add(rug);

  // Tường: ốp gỗ phía dưới, giấy dán tường phía trên.
  const paper = P.wallpaper();
  const paperMat = new MeshLambertMaterial({ map: paper });
  const rail = -3.1;
  const wall = (w: number, x: number, z: number, ry: number) => {
    const p = new PlaneGeometry(w, CEIL - rail);
    const uv = p.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * w) / 4.6, (uv.getY(i) * (CEIL - rail)) / 4.6);
    b.add(paperMat, p, { x, y: (CEIL + rail) / 2, z, ry });
    const at = (along: number, y: number, out: number) => ({
      x: x + Math.cos(ry) * along + Math.sin(ry) * out,
      y,
      z: z - Math.sin(ry) * along + Math.cos(ry) * out,
      ry,
    });
    b.add(m.walnut, plank(w, rail - FLOOR, 0.12), at(0, (rail + FLOOR) / 2, 0));
    b.add(m.oak, plank(w, 0.2, 0.34, 0.04), at(0, rail, 0.1));
    b.add(m.oak, plank(w, 0.5, 0.26, 0.04), at(0, FLOOR + 0.25, 0.1));
    const n = Math.round(w / 2.4);
    for (let i = 0; i < n; i++)
      b.add(
        m.oak,
        plank((w / n) * 0.72, 3.1, 0.12, 0.05),
        at((i + 0.5 - n / 2) * (w / n), (rail + FLOOR) / 2 + 0.1, 0.06),
      );
  };
  wall(SIDE * 2, 0, WALL, 0);
  wall(depth, -SIDE, WALL + depth / 2, Math.PI / 2);
  wall(depth, SIDE, WALL + depth / 2, -Math.PI / 2);

  buildWindow(g, b, m);
  buildShelf(g, b, m);

  // Tranh hai bên tủ và trên tường bên.
  const frame = (
    art: Material,
    [w, h]: [number, number],
    [x, y, z]: [number, number, number],
    ry = 0,
  ) => {
    const out = (d: number) => ({
      x: x + Math.sin(ry) * d,
      y,
      z: z + Math.cos(ry) * d,
      ry,
    });
    b.add(m.brass, plank(w + 0.24, h + 0.24, 0.12, 0.05), out(0.08));
    b.add(art, flat(w, h), out(0.16));
  };
  const [sun, moon, stars] = [
    P.framedArt(true),
    P.framedArt(false),
    P.starChart(),
  ].map((map) => new MeshLambertMaterial({ map }));
  frame(sun, [0.86, 1.14], [4.72, -0.3, WALL]);
  frame(moon, [0.86, 1.14], [-4.72, -0.3, WALL]);
  frame(stars, [4.4, 4.4], [-SIDE, 2.2, -6.6], Math.PI / 2);
  frame(moon, [1.7, 2.26], [SIDE, 2, -8.9], -Math.PI / 2);
  frame(sun, [1.7, 2.26], [SIDE, 2, -4.5], -Math.PI / 2);

  // Đèn tường: quầng sáng vẽ sẵn, không tốn thêm nguồn sáng thật.
  const sconces = new Batch();
  const shade = glare("#ffe2ac");
  const pool = lit(m.glow, {
    color: "#c9782c",
    opacity: 0.5,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  for (const [x, z, ry] of [
    [-SIDE, -10.8, Math.PI / 2],
    [-SIDE, -2.4, Math.PI / 2],
    [SIDE, -6.7, -Math.PI / 2],
    [SIDE, -1.6, -Math.PI / 2],
  ]) {
    const n = Math.sign(-x);
    b.add(
      m.brass,
      lathe([
        [0.01, -0.3],
        [0.12, -0.2],
        [0.06, 0],
        [0.3, 0.28],
        [0.26, 0.3],
      ]),
      { x: x + n * 0.4, y: 1.5, z },
    );
    b.add(m.brass, new CylinderGeometry(0.05, 0.05, 0.4, 8), {
      x: x + n * 0.2,
      y: 1.4,
      z,
      rz: Math.PI / 2,
    });
    sconces.add(shade, new SphereGeometry(0.3, 16, 12), {
      x: x + n * 0.4,
      y: 1.96,
      z,
    });
    sconces.add(pool, flat(9, 9), { x: x + n * 0.2, y: 2.2, z, ry });
  }
  sconces.into(g, { cast: false, receive: false });

  // Đồng hồ treo phía trên tủ.
  b.add(m.brass, new CylinderGeometry(1.12, 1.12, 0.2, 40), {
    y: 5.2,
    z: WALL + 0.12,
    rx: Math.PI / 2,
  });
  b.add(
    new MeshLambertMaterial({ map: P.clockFace() }),
    new CircleGeometry(0.98, 40),
    { y: 5.2, z: WALL + 0.24 },
  );
  const now = new Date();
  const minute = now.getMinutes() / 60;
  const hour = ((now.getHours() % 12) + minute) / 12;
  for (const [turn, len, wide] of [
    [hour, 0.5, 0.075],
    [minute, 0.74, 0.05],
  ]) {
    const a = -turn * Math.PI * 2;
    b.add(m.ebony, new BoxGeometry(wide, len, 0.03), {
      x: -Math.sin(a) * len * 0.42,
      y: 5.2 + Math.cos(a) * len * 0.42,
      z: WALL + 0.27,
      rz: a,
    });
  }

  buildPlant(b, m);
  return g;
}

function buildWindow(g: Group, b: Batch, m: Shared) {
  const [x, y, w, h] = [-8.6, 0.5, 4.8, 7.4];
  const z = WALL + 0.1;
  const sky = new Mesh(flat(w, h), lit(P.nightSky()));
  sky.position.set(x, y, z + 0.02);
  sky.renderOrder = -1;
  g.add(sky);
  for (const s of [-1, 1]) {
    b.add(m.ebony, plank(0.3, h + 0.6, 0.4, 0.05), {
      x: x + s * (w / 2 + 0.1),
      y,
      z: z + 0.1,
    });
    b.add(m.ebony, plank(w + 0.8, 0.3, s < 0 ? 0.8 : 0.4, 0.05), {
      x,
      y: y + s * (h / 2 + 0.1),
      z: z + (s < 0 ? 0.3 : 0.1),
    });
  }
  b.add(m.ebony, plank(0.12, h, 0.16), { x, y, z: z + 0.08 });
  for (const k of [-0.18, 0.18])
    b.add(m.ebony, plank(w, 0.12, 0.16), { x, y: y + h * k, z: z + 0.08 });

  // Rèm nhung: mặt phẳng gợn sóng, thắt lại ở giữa.
  const velvet = rgb("#7d1f30");
  for (const s of [-1, 1]) {
    const c = new PlaneGeometry(1.9, h + 2, 30, 12);
    const p = c.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 1.9 + 0.5;
      const v = p.getY(i) / (h + 2) + 0.5;
      const tie = 1 - 0.55 * Math.exp(-(((v - 0.4) / 0.16) ** 2));
      p.setXYZ(
        i,
        (u - (s < 0 ? 0 : 1)) * 1.9 * tie,
        p.getY(i),
        Math.sin(u * 28) * 0.13 * (0.5 + tie / 2) + 0.2,
      );
    }
    c.computeVertexNormals();
    b.add(
      m.paint,
      c,
      { x: x + s * (w / 2 + 0.55), y: y + 0.25, z: z + 0.32 },
      velvet,
    );
    b.add(m.brass, new TorusGeometry(0.42, 0.05, 8, 20), {
      x: x + s * (w / 2 + 0.17),
      y: y - 0.7,
      z: z + 0.5,
      rx: Math.PI / 2,
    });
  }
  b.add(m.brass, new CylinderGeometry(0.08, 0.08, w + 2.6, 12), {
    x,
    y: y + h / 2 + 1.15,
    z: z + 0.55,
    rz: Math.PI / 2,
  });

  // Ánh trăng xiên vào phòng.
  const shaft = new Mesh(
    new PlaneGeometry(6.4, 15),
    lit(
      P.paint(64, 256, (c) => {
        const { width, height } = c.canvas;
        const v = c.createLinearGradient(0, 0, 0, height);
        P.fill(
          c,
          P.stops(v, [
            [0, "rgb(170 195 255 / 70%)"],
            [1, "rgb(170 195 255 / 0%)"],
          ]),
        );
        c.globalCompositeOperation = "destination-in";
        const u = c.createLinearGradient(0, 0, width, 0);
        P.fill(
          c,
          P.stops(u, [
            [0, "rgb(0 0 0 / 0%)"],
            [0.3, "rgb(0 0 0 / 100%)"],
            [0.7, "rgb(0 0 0 / 100%)"],
            [1, "rgb(0 0 0 / 0%)"],
          ]),
        );
      }),
      { opacity: 0.17, blending: AdditiveBlending, depthWrite: false },
    ),
  );
  shaft.position.set(-6.2, -2.6, -7.6);
  shaft.rotation.set(-0.62, 0.32, 0.3);
  g.add(shaft);
}

function buildShelf(g: Group, b: Batch, m: Shared) {
  const rnd = P.seeded(17);
  const { x } = SHELF;
  const [w, top] = [5.6, 4.3];
  const z = WALL + 0.85;
  for (const s of [-1, 1])
    b.add(m.walnut, plank(0.24, top - FLOOR, 1.5, 0.03), {
      x: x + (s * w) / 2,
      y: (top + FLOOR) / 2,
      z,
    });
  b.add(m.walnut, plank(w + 0.6, 0.3, 1.7, 0.05), { x, y: top + 0.1, z });
  b.add(m.ebony, plank(w, top - FLOOR, 0.1), {
    x,
    y: (top + FLOOR) / 2,
    z: z - 0.65,
  });
  const colors = [
    "#8c2f2f",
    "#2f5d62",
    "#c08a3e",
    "#3a3f6b",
    "#5d3b5e",
    "#4c6b3c",
    "#d8c39a",
    "#7a4a2a",
    "#1f3d4d",
    "#a4552f",
  ].map(rgb);
  const gold = rgb("#e0b45e");
  for (let y = -6.9, row = 0; y < top - 1.4; y += 2.05, row++) {
    b.add(m.walnut, plank(w - 0.2, 0.14, 1.4, 0.02), { x, y, z });
    // Ngăn này để trống cho ba cuốn sách về các bộ bài, có ánh đèn hắt phía sau.
    if (Math.abs(y + 0.07 - SHELF.y) < 0.01) {
      const halo = new Mesh(
        new PlaneGeometry(w - 0.24, 1.9),
        lit(m.glow, {
          color: "#ffb35c",
          opacity: 0.55,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      );
      halo.position.set(x, y + 1.02, z - 0.57);
      g.add(halo);
      continue;
    }
    let at = x - w / 2 + 0.25;
    const end = x + w / 2 - 0.25;
    while (at < end - 0.2) {
      if (rnd() < 0.07) {
        at += 0.35 + rnd() * 0.5;
        continue;
      }
      const bw = 0.14 + rnd() * 0.22;
      const bh = 1.05 + rnd() * 0.65;
      const lean = rnd() < 0.08 ? 0.14 : 0;
      const place = {
        x: at + bw / 2,
        y: y + 0.07 + bh / 2,
        z: z + 0.2,
        rz: lean,
      };
      const color = colors[Math.floor(rnd() * colors.length)];
      b.add(m.paint, new BoxGeometry(bw, bh, 0.95), place, color);
      if (bw > 0.2 && rnd() < 0.6)
        for (const k of [-0.32, 0.3])
          b.add(
            m.paint,
            new BoxGeometry(bw + 0.005, 0.05, 0.96),
            { ...place, y: place.y + bh * k },
            gold,
          );
      at += bw + 0.02 + lean;
    }
  }
}

function buildPlant(b: Batch, m: Shared) {
  const [x, z] = [-12.6, -10.6];
  b.add(
    m.paint,
    lathe([
      [0.01, 0],
      [0.85, 0],
      [1.05, 0.9],
      [1.15, 1.7],
      [1.0, 1.72],
      [0.95, 1.5],
      [0.01, 1.5],
    ]),
    { x, y: FLOOR, z },
    rgb("#c6713f"),
  );
  const rnd = P.seeded(9);
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2;
    const tilt = 0.25 + rnd() * 0.85;
    const len = 2.4 + rnd() * 2.6;
    const leaf = new PlaneGeometry(0.5, len, 2, 8);
    const p = leaf.getAttribute("position");
    for (let k = 0; k < p.count; k++) {
      const v = p.getY(k) / len + 0.5;
      const side = p.getX(k) / 0.5;
      p.setXYZ(
        k,
        side * 0.62 * Math.sin(Math.PI * (0.06 + v * 0.94)),
        v * len * (1 - 0.18 * v),
        v * v * len * 0.45 + Math.abs(side) * 0.16,
      );
    }
    leaf.computeVertexNormals();
    b.add(
      m.paint,
      leaf,
      {
        x,
        y: FLOOR + 1.4,
        z,
        rx: tilt * Math.cos(a),
        rz: tilt * Math.sin(a),
        ry: a,
      },
      rgb(["#2f6b45", "#3d8052", "#27583b"][i % 3]),
    );
  }
}

// ---------- Bàn ----------

type Drawer = {
  /** 0 = đóng, 1 = kéo hết ra. */
  set(open: number): void;
  swatches: { id: TableId; mesh: Mesh<BufferGeometry, MeshLambertMaterial> }[];
  /** Đưa hoa văn thật của một nền vào tấm mẫu của nó. */
  paint(id: TableId, map: Texture): void;
  tray: Group;
};

export const DRAWER = { w: 4.2, out: 2.75, y: -0.92, z: 2.86 };

export function buildTable(m: Shared, still: Batch) {
  const g = new Group();
  const b = still.from(0, 0, 0);
  const top = P.tableTop();
  const mid = (TABLE.far + TABLE.near) / 2;
  const deep = TABLE.near - TABLE.far;
  b.add(m.oak, plank(TABLE.x * 2, 0.36, deep, 0.09), { y: -0.18, z: mid });
  const face = new Mesh(
    flat(TABLE.x * 2 - 0.2, deep - 0.2),
    new MeshLambertMaterial({ map: top }),
  );
  face.position.set(0, 0.003, mid);
  face.rotation.x = -Math.PI / 2;
  face.receiveShadow = true;
  face.renderOrder = FIRST.table;
  g.add(face);

  // Diềm bàn, chừa chỗ cho ngăn kéo ở mặt trước.
  const half = DRAWER.w / 2 + 0.04;
  const side = 5.2 - half;
  for (const s of [-1, 1]) {
    b.add(m.walnut, plank(side, 1.12, 0.2, 0.03), {
      x: s * (half + side / 2),
      y: DRAWER.y,
      z: 2.76,
    });
    b.add(m.walnut, plank(0.2, 1.12, 5.7, 0.03), {
      x: s * 5.1,
      y: DRAWER.y,
      z: mid,
    });
    for (const z of [2.3, -2.9])
      b.add(
        m.walnut,
        lathe(
          [
            [0.2, FLOOR],
            [0.26, FLOOR + 0.3],
            [0.17, FLOOR + 0.7],
            [0.3, FLOOR + 2.4],
            [0.22, FLOOR + 3.4],
            [0.36, FLOOR + 3.7],
            [0.24, FLOOR + 4],
            [0.36, FLOOR + 5.2],
            [0.36, -0.4],
          ],
          16,
        ),
        { x: s * 4.7, z },
      );
  }
  b.add(m.walnut, plank(10.4, 1.12, 0.2, 0.03), { y: DRAWER.y, z: -3.35 });

  // Ngăn kéo.
  const tray = new Group();
  const d = new Batch();
  const [dw, dd] = [DRAWER.w - 0.24, 2.9];
  d.add(m.oak, plank(DRAWER.w, 1.06, 0.18, 0.05), { z: 0 });
  d.add(m.walnut, plank(DRAWER.w - 0.5, 0.62, 0.06, 0.02), { z: 0.09 });
  d.add(m.oak, plank(dw, 0.08, dd), { y: -0.42, z: -dd / 2 });
  d.add(
    m.paint,
    flat(dw - 0.1, dd - 0.1),
    { y: -0.37, z: -dd / 2, rx: -Math.PI / 2 },
    rgb("#5c1626"),
  );
  for (const s of [-1, 1])
    d.add(m.oak, plank(0.1, 0.72, dd), {
      x: (s * dw) / 2,
      y: -0.08,
      z: -dd / 2,
    });
  d.add(m.oak, plank(dw, 0.72, 0.1), { y: -0.08, z: -dd });
  // Tay nắm: vòng đồng buông trên hai chốt.
  for (const s of [-1, 1])
    d.add(m.brass, new SphereGeometry(0.1, 14, 10), {
      x: s * 0.42,
      y: 0.14,
      z: 0.16,
    });
  d.add(m.brass, new TorusGeometry(0.42, 0.055, 10, 24, Math.PI), {
    y: 0.12,
    z: 0.2,
    rz: Math.PI,
    rx: -0.14,
  });
  d.into(tray);

  // Tấm mẫu cắt một góc của khăn thật, đủ thấy viền và hoa văn.
  const sample = plank(1.8, 0.09, 1.16, 0.035);
  const at = sample.getAttribute("position");
  const uv = sample.getAttribute("uv");
  for (let k = 0; k < at.count; k++)
    uv.setXY(k, 0.135 + at.getX(k) * 0.14, 0.82 - at.getZ(k) * 0.26);
  const swatches = TABLES.map((id, i) => {
    const mesh = new Mesh(
      sample,
      new MeshLambertMaterial({
        // Tạm lấy vân gỗ, để lúc có hoa văn thật thì khỏi phải dịch lại shader.
        map: top,
        emissiveMap: top,
        emissive: "#ffffff",
        emissiveIntensity: 0.3,
      }),
    );
    mesh.position.set(
      (i % 2 ? 1 : -1) * 0.96,
      -0.2,
      -0.86 - (i < 2 ? 1.28 : 0),
    );
    mesh.rotation.x = 0.16;
    tray.add(mesh);
    return { id, mesh };
  });
  tray.position.set(0, DRAWER.y, DRAWER.z);
  g.add(tray);

  const drawer: Drawer = {
    tray,
    swatches,
    set(open) {
      tray.position.z = DRAWER.z + open * DRAWER.out;
      // Ngăn kéo đóng thì đồ bên trong khỏi phải vẽ.
      for (const { mesh } of swatches) mesh.visible = open > 0.01;
    },
    paint(id, map) {
      const { material } = swatches.find((s) => s.id === id)!.mesh;
      material.map = material.emissiveMap = map;
    },
  };
  return { group: g, drawer, top };
}

// ---------- Tủ kính ----------

export const CABINET = { z: -12, w: 6.8, shelf: -2.5, top: 1.12 };

type DeckBox = {
  id: DeckId;
  group: Group;
  lid: Group;
  /** Miệng hộp, nơi bài chui ra chui vào. */
  x: number;
  y: number;
  z: number;
  repaint(lang: Lang): void;
};

export function buildCabinet(m: Shared, still: Batch) {
  const g = new Group();
  g.position.z = CABINET.z;
  const b = still.from(0, 0, CABINET.z);
  const { w, shelf, top } = CABINET;
  const [d, foot, head] = [1.9, -4.4, 0.55];

  // Thân dưới.
  b.add(m.walnut, plank(w, foot - FLOOR, d, 0.04), { y: (foot + FLOOR) / 2 });
  for (const s of [-1, 1]) {
    b.add(m.oak, plank(w / 2 - 0.4, 2.3, 0.1, 0.04), {
      x: (s * w) / 4,
      y: (foot + FLOOR) / 2,
      z: d / 2 + 0.03,
    });
    b.add(m.brass, new SphereGeometry(0.11, 12, 10), {
      x: s * 0.42,
      y: -5.6,
      z: d / 2 + 0.15,
    });
  }
  b.add(m.oak, plank(w + 0.36, 0.18, d + 0.24, 0.05), { y: foot });

  // Khung tủ kính.
  for (const s of [-1, 1])
    b.add(m.walnut, plank(0.26, head - foot, d, 0.03), {
      x: s * (w / 2 - 0.13),
      y: (head + foot) / 2,
    });
  b.add(m.walnut, plank(w, 0.12, d), { y: head });
  b.add(m.oak, plank(w - 0.5, 0.1, d - 0.3, 0.02), {
    y: shelf - 0.05,
    z: -0.1,
  });
  b.add(m.oak, plank(w + 0.16, 0.46, d + 0.12, 0.04), { y: head + 0.24 });
  b.add(m.walnut, plank(w + 0.6, 0.16, d + 0.4, 0.05), { y: top - 0.08 });

  // Chóp tủ mang tên TAROT.
  const arch = new Shape();
  arch.moveTo(-1.85, 0);
  arch.lineTo(-1.85, 0.34);
  arch.bezierCurveTo(-1.2, 0.36, -1.05, 1.16, 0, 1.18);
  arch.bezierCurveTo(1.05, 1.16, 1.2, 0.36, 1.85, 0.34);
  arch.lineTo(1.85, 0);
  const crest = new ExtrudeGeometry(arch, {
    depth: 0.3,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 14,
  });
  const cuv = crest.getAttribute("uv");
  for (let i = 0; i < cuv.count; i++)
    cuv.setXY(i, cuv.getX(i) / 5, cuv.getY(i) / 5);
  b.add(m.walnut, crest, { y: top, z: 0.35 });

  // Đồ lặt vặt ở ngăn dưới và trên nóc tủ.
  const bottle = (x: number, color: string, k: number) =>
    b.add(
      m.paint,
      lathe(
        [
          [0.01, 0],
          [0.27, 0.02],
          [0.3, 0.3],
          [0.22, 0.62],
          [0.09, 0.74],
          [0.09, 0.98],
          [0.13, 1.02],
          [0.01, 1.03],
        ].map(([r, y]) => [r * k, y * k]),
        18,
      ),
      { x, y: foot + 0.09, z: 0 },
      rgb(color),
    );
  bottle(-2.55, "#3aa39a", 1.1);
  bottle(-1.95, "#b85a86", 0.8);
  bottle(2.6, "#d39a3a", 1);
  const book = (
    x: number,
    y: number,
    z: number,
    color: string,
    ry: number,
    k = 1,
  ) => {
    b.add(
      m.paint,
      plank(1.5 * k, 0.24, 1.05, 0.03),
      { x, y, z, ry },
      rgb(color),
    );
    b.add(
      m.paint,
      new BoxGeometry(1.44 * k, 0.17, 1.02),
      { x: x + 0.04, y, z: z + 0.03, ry },
      rgb("#efe2c2"),
    );
  };
  book(-0.6, foot + 0.21, 0, "#7d2738", 0.1);
  book(-0.55, foot + 0.46, 0, "#26506b", -0.12, 0.92);
  book(-0.62, foot + 0.71, 0, "#c08a3e", 0.2, 0.8);
  book(-2.45, top + 0.12, 0.1, "#2c4a7c", 0.14);
  book(-2.4, top + 0.37, 0.1, "#7d2738", -0.1, 0.9);
  // Cụm pha lê.
  for (const [x, z, h, rz, color] of [
    [1.0, 0, 1.05, 0.08, "#9a7be0"],
    [1.32, 0.15, 0.72, -0.35, "#b79cf0"],
    [0.7, 0.12, 0.66, 0.4, "#7e60cc"],
    [1.12, 0.34, 0.5, -0.1, "#cdb8f7"],
  ] as const) {
    const c = new CylinderGeometry(0.15, 0.19, h, 6);
    b.add(m.paint, c, { x, y: foot + 0.09 + h / 2, z, rz }, rgb(color));
    b.add(
      m.paint,
      new CylinderGeometry(0, 0.15, 0.22, 6),
      {
        x: x - Math.sin(rz) * (h / 2 + 0.11),
        y: foot + 0.09 + h / 2 + Math.cos(rz) * (h / 2 + 0.11),
        z,
        rz,
      },
      rgb("#e9defd"),
    );
  }

  const back = new Mesh(flat(w - 0.4, head - foot), lit(P.cabinetBack()));
  back.position.set(0, (head + foot) / 2, -d / 2 + 0.12);
  back.renderOrder = -1;
  g.add(back);

  const text = new Mesh(
    flat(2.7, 0.68),
    lit(P.goldText("TAROT", 640, 160, 118)),
  );
  text.position.set(0, top + 0.5, 0.72);
  g.add(text);

  // Quả cầu pha lê trên chồng sách.
  const orb = new Mesh(
    new SphereGeometry(0.42, 28, 20),
    new MeshMatcapMaterial({ matcap: orbCap() }),
  );
  orb.position.set(-2.4, top + 1.02, 0.1);
  g.add(orb);
  b.add(m.brass, new TorusGeometry(0.24, 0.07, 10, 24), {
    x: -2.4,
    y: top + 0.6,
    z: 0.1,
    rx: Math.PI / 2,
  });

  // Hai cánh cửa kính.
  const glass = lit(
    P.paint(128, 192, (c) => {
      P.fill(c, "rgb(190 225 255 / 5%)");
      c.fillStyle = "rgb(255 255 255 / 11%)";
      for (const [x, wide] of [
        [10, 34],
        [56, 12],
      ]) {
        c.beginPath();
        c.moveTo(x + 60, 0);
        c.lineTo(x + 60 + wide, 0);
        c.lineTo(x + wide - 40, 192);
        c.lineTo(x - 40, 192);
        c.fill();
      }
    }),
    { depthWrite: false },
  );
  // Kính không khung: khung ở giữa sẽ che mất hộp bài đứng chính giữa.
  const dw = w / 2 - 0.27;
  const dh = head - foot - 0.2;
  const doors = [-1, 1].map((s) => {
    const door = new Group();
    const f = new Batch();
    f.add(m.brass, new CylinderGeometry(0.035, 0.035, 0.8, 10), {
      x: -s * (dw - 0.2),
      y: -1.5,
      z: 0.14,
    });
    for (const y of [-1.82, -1.18])
      f.add(m.brass, new CylinderGeometry(0.03, 0.03, 0.14, 8), {
        x: -s * (dw - 0.2),
        y,
        z: 0.07,
        rx: Math.PI / 2,
      });
    for (const k of [-1, 1]) {
      f.add(m.brass, new BoxGeometry(dw, 0.045, 0.05), {
        x: (-s * dw) / 2,
        y: k * (dh / 2),
      });
      f.add(m.brass, new BoxGeometry(0.16, 0.34, 0.08), {
        x: -s * 0.06,
        y: k * (dh / 2 - 0.7),
      });
    }
    f.into(door);
    // Hai mặt trước sau: cửa mở toang thì thấy mặt trong.
    const pane = new Batch();
    for (const ry of [0, Math.PI])
      pane.add(glass, flat(dw - 0.02, dh), { x: (-s * dw) / 2, ry });
    for (const mesh of pane.into(door, { cast: false, receive: false }))
      mesh.renderOrder = 3;
    door.position.set(s * dw, (head + foot) / 2, d / 2 + 0.02);
    g.add(door);
    return door;
  });

  const light = new PointLight("#ffbf73", 9, 9, 1.6);
  light.position.set(0, 0.1, 0.55);
  g.add(light);

  const boxes = DECK_IDS.map((id, i) =>
    buildBox(id, (i - 1) * 1.78, shelf, g, b, m),
  );

  return {
    group: g,
    boxes,
    light,
    /** 0 = khép, 1 = mở toang. */
    setDoors(open: number) {
      doors.forEach(
        (door, i) => (door.rotation.y = (i ? 1 : -1) * open * 1.95),
      );
    },
  };
}

const orbCap = () =>
  P.paint(256, 256, (c) => {
    P.fill(
      c,
      P.stops(c.createRadialGradient(128, 170, 10, 128, 128, 130), [
        [0, "#cdb4ff"],
        [0.4, "#6d58c9"],
        [0.8, "#1f1c5a"],
        [1, "#7fb2ff"],
      ]),
    );
    P.fill(
      c,
      P.stops(c.createRadialGradient(84, 70, 0, 84, 70, 34), [
        [0, "rgb(255 255 255 / 95%)"],
        [1, "rgb(255 255 255 / 0%)"],
      ]),
    );
  });

/** Hộp bài: thân rỗng và nắp có bản lề phía sau. */
function buildBox(
  id: DeckId,
  x: number,
  floor: number,
  parent: Group,
  still: Batch,
  m: Shared,
): DeckBox {
  const [w, h, d, lidH] = [1.24, 1.5, 0.66, 0.5];
  const { side } = LOOK[id];
  const group = new Group();
  group.position.set(x, floor, 0.12);
  const tint = rgb(side);
  const b = still.from(x, floor, CABINET.z + 0.12);
  for (const s of [-1, 1]) {
    b.add(
      m.paint,
      new BoxGeometry(0.06, h, d),
      { x: s * (w / 2 - 0.03), y: h / 2 },
      tint,
    );
    b.add(
      m.paint,
      new BoxGeometry(w - 0.12, h, 0.06),
      { y: h / 2, z: s * (d / 2 - 0.03) },
      tint,
    );
  }
  b.add(m.paint, new BoxGeometry(w, 0.06, d), { y: 0.03 }, tint);
  b.add(m.brass, new BoxGeometry(w + 0.03, 0.05, d + 0.03), { y: h - 0.03 });

  const lid = new Group();
  lid.position.set(0, h, -d / 2);
  const l = new Batch();
  for (const z of [d - 0.03, 0.03])
    l.add(m.paint, new BoxGeometry(w, lidH, 0.06), { y: lidH / 2, z }, tint);
  for (const s of [-1, 1])
    l.add(
      m.paint,
      new BoxGeometry(0.06, lidH, d),
      { x: s * (w / 2 - 0.03), y: lidH / 2, z: d / 2 },
      tint,
    );
  l.add(
    m.paint,
    new BoxGeometry(w, 0.06, d),
    { y: lidH - 0.03, z: d / 2 },
    tint,
  );
  l.into(lid);
  group.add(lid);

  const front = new Mesh(flat(w, h), new MeshLambertMaterial());
  front.position.set(0, h / 2, d / 2 + 0.004);
  group.add(front);
  const cap = new Mesh(flat(w, lidH), new MeshLambertMaterial());
  cap.position.set(0, lidH / 2, d + 0.004);
  lid.add(cap);
  parent.add(group);

  const label = (map: Texture | null, next: Texture, mat: Material) => {
    map?.dispose();
    const lm = mat as MeshLambertMaterial;
    lm.map = lm.emissiveMap = next;
    lm.emissive.set("#ffffff");
    lm.emissiveIntensity = 0.28;
    lm.needsUpdate = true;
  };
  return {
    id,
    group,
    lid,
    x,
    y: floor + h,
    z: CABINET.z + 0.12,
    repaint(to) {
      const H = 416;
      const all = boxArt(id, to);
      const cut = (y0: number, y1: number) =>
        P.paint(256, y1 - y0, (c) => c.drawImage(all, 0, -y0));
      const split = Math.round((H * lidH) / (h + lidH));
      label(
        (front.material as MeshLambertMaterial).map,
        cut(split, H),
        front.material,
      );
      label(
        (cap.material as MeshLambertMaterial).map,
        cut(0, split),
        cap.material,
      );
    },
  };
}

// ---------- Quả địa cầu ----------

export const GLOBE = { x: 2.42, r: 0.74 };

export function buildGlobe(m: Shared, still: Batch) {
  const g = new Group();
  const at = [GLOBE.x, CABINET.top, CABINET.z + 0.15] as const;
  g.position.set(...at);
  const b = still.from(...at);
  b.add(
    m.brass,
    lathe([
      [0.01, 0],
      [0.5, 0],
      [0.52, 0.07],
      [0.22, 0.14],
      [0.09, 0.24],
      [0.09, 0.34],
    ]),
  );
  // Trục nghiêng; vòng đồng và hai chốt đứng yên, chỉ quả cầu quay.
  const lean = -0.36;
  const y = 0.36 + GLOBE.r;
  const tilt = new Group();
  tilt.position.y = y;
  tilt.rotation.z = lean;
  b.add(m.brass, new TorusGeometry(GLOBE.r + 0.08, 0.035, 8, 44, Math.PI), {
    y,
    rz: lean - Math.PI / 2,
  });
  const ball = new Mesh(
    new SphereGeometry(GLOBE.r, 40, 28),
    new MeshLambertMaterial({ map: P.globeMap(), emissive: "#2b2018" }),
  );
  tilt.add(ball);
  for (const r of [-GLOBE.r - 0.06, GLOBE.r + 0.06])
    b.add(m.brass, new SphereGeometry(0.06, 10, 8), {
      x: -Math.sin(lean) * r,
      y: y + Math.cos(lean) * r,
    });
  g.add(tilt);
  return {
    group: g,
    /** Xoay để nơi nói thứ tiếng này quay mặt về phía người xem. */
    angle: (lang: Lang) => {
      const [lon] = P.PINS[lang];
      return -((lon + 90) * Math.PI) / 180 - 0.1;
    },
    set(a: number) {
      ball.rotation.y = a;
    },
  };
}

// ---------- Chuông và nến trên bàn ----------

// Đứng sau dải bài, và đủ gần giữa bàn để màn hình dọc vẫn thấy khi cúi xuống.
export const BELL = { x: 1.55, z: -2.78 };
const CANDLE = { x: -1.6, z: -2.85 };

export function buildBell(m: Shared, still: Batch) {
  const g = new Group();
  g.position.set(BELL.x, 0.03, BELL.z);
  still.from(BELL.x, 0.03, BELL.z).add(
    m.ebony,
    lathe([
      [0.01, 0],
      [0.5, 0],
      [0.52, 0.06],
      [0.46, 0.12],
      [0.01, 0.12],
    ]),
  );
  const dome = new Group();
  dome.position.y = 0.14;
  const d = new Batch();
  d.add(
    m.brass,
    lathe(
      [
        [0.43, 0],
        [0.45, 0.03],
        [0.42, 0.06],
        [0.39, 0.16],
        [0.31, 0.28],
        [0.18, 0.36],
        [0.01, 0.385],
      ],
      36,
    ),
  );
  d.into(dome);
  const knob = new Mesh(
    lathe([
      [0.01, 0.36],
      [0.045, 0.36],
      [0.045, 0.47],
      [0.1, 0.48],
      [0.1, 0.53],
      [0.01, 0.55],
    ]),
    m.brass,
  );
  dome.add(knob);
  g.add(dome);
  return { group: g, dome, knob };
}

export function buildCandle(m: Shared, still: Batch) {
  const g = new Group();
  g.position.set(CANDLE.x, 0.03, CANDLE.z);
  const b = still.from(CANDLE.x, 0.03, CANDLE.z);
  b.add(
    m.brass,
    lathe([
      [0.01, 0],
      [0.52, 0],
      [0.58, 0.09],
      [0.5, 0.07],
      [0.2, 0.05],
      [0.17, 0.2],
      [0.21, 0.24],
      [0.01, 0.24],
    ]),
  );
  b.add(m.brass, new TorusGeometry(0.15, 0.035, 8, 20), { x: -0.62, y: 0.14 });
  b.add(
    m.paint,
    lathe([
      [0.155, 0.2],
      [0.16, 1.02],
      [0.13, 1.06],
      [0.05, 1.03],
      [0.01, 1.02],
    ]),
    {},
    rgb("#f3e6c8"),
  );
  b.add(
    m.paint,
    new CylinderGeometry(0.012, 0.016, 0.12, 6),
    { y: 1.08 },
    [0.02, 0.02, 0.02],
  );
  const fire = new Sprite(
    new SpriteMaterial({
      map: P.flame(),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  fire.center.set(0.5, 0.06);
  fire.scale.set(0.26, 0.52, 1);
  fire.position.y = 1.08;
  const halo = sprite(m.glow, "#ff9b3d", 2.6, 0.5);
  halo.position.y = 1.3;
  g.add(fire, halo);
  const light = new PointLight("#ff9d4a", 5, 8, 1.7);
  light.position.y = 1.55;
  g.add(light);
  return {
    group: g,
    /** Ngọn lửa bập bùng theo thời gian `t` (giây). */
    flicker(t: number) {
      const k =
        Math.sin(t * 7.3) * 0.5 +
        Math.sin(t * 13.7 + 2) * 0.3 +
        Math.sin(t * 3.1);
      fire.scale.set(0.26 - k * 0.012, 0.52 + k * 0.035, 1);
      fire.material.rotation = Math.sin(t * 2.3) * 0.05;
      halo.material.opacity = 0.46 + k * 0.05;
      light.intensity = 5 + k * 0.5;
    },
  };
}

// ---------- Đèn thả ----------

export function buildLamp(m: Shared) {
  const g = new Group();
  g.position.set(0, 7.6, -0.8);
  const b = new Batch();
  b.add(
    m.brass,
    lathe([
      [0.1, 1.7],
      [0.32, 1.62],
      [0.36, 1.3],
      [0.3, 1.24],
    ]),
  );
  b.add(m.ebony, new CylinderGeometry(0.04, 0.04, 4, 6), { y: 3.6 });
  b.add(
    new MeshLambertMaterial({ vertexColors: true, emissive: "#0a1d18" }),
    lathe([
      [2.1, 0],
      [1.9, 0.5],
      [1.2, 1.0],
      [0.34, 1.32],
    ]),
    {},
    rgb("#2b5b4e"),
  );
  b.into(g, { cast: false });
  const inner = new Mesh(
    lathe([
      [0.3, 1.26],
      [1.16, 0.95],
      [1.86, 0.46],
      [2.06, 0],
    ]),
    glare("#f0cb8c"),
  );
  const rim = new Mesh(new TorusGeometry(2.09, 0.05, 8, 44), m.brass);
  rim.rotation.x = Math.PI / 2;
  const bulb = new Mesh(new SphereGeometry(0.4, 18, 14), glare("#fff4d6"));
  bulb.position.y = 0.7;
  const halo = sprite(m.glow, "#ffcf86", 6, 0.55);
  halo.position.y = 0.4;
  g.add(inner, rim, bulb, halo);
  return g;
}
