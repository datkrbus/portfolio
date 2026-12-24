import {
  BoxGeometry,
  BufferGeometry,
  Euler,
  Float32BufferAttribute,
  LatheGeometry,
  Matrix4,
  Mesh,
  Quaternion,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Một thớ gỗ dài bao nhiêu đơn vị thì vân lặp lại. */
const GRAIN = 5;

/**
 * Khuôn của khối hộp bo mép: mỗi đỉnh nhớ nó thuộc góc nào của hộp và pháp tuyến
 * của nó, nên khối kích thước nào cũng chỉ việc kéo giãn từ đây ra.
 */
type Mold = { sign: Float32Array; dir: Float32Array };
const molds = new Map<number, Mold>();

/** `steps`: số nấc bo ở mỗi mép; 0 là hộp vuông thành sắc cạnh. */
function mold(steps: number) {
  let out = molds.get(steps);
  if (out) return out;
  const n = steps * 2 + 1;
  const g = new BoxGeometry(1, 1, 1, n, n, n).toNonIndexed();
  const p = g.getAttribute("position").array;
  const dir = new Float32Array(g.getAttribute("normal").array);
  const v = new Vector3();
  if (steps)
    for (let i = 0; i < p.length; i += 3) {
      v.fromArray(p, i);
      for (const k of [0, 1, 2] as const)
        v.setComponent(
          k,
          v.getComponent(k) - (Math.sign(v.getComponent(k)) * 0.5) / n,
        );
      v.normalize().toArray(dir, i);
    }
  out = { sign: Float32Array.from(p, Math.sign), dir };
  molds.set(steps, out);
  return out;
}

/**
 * Khối gỗ: vân chạy dọc theo cạnh dài nhất và có cùng tỉ lệ trên mọi món đồ,
 * thay vì bị kéo giãn theo kích thước từng mặt.
 */
export function plank(w: number, h: number, d: number, round = 0) {
  const { sign, dir } = mold(round > 0.06 ? 2 : round ? 1 : 0);
  const size = [w, h, d];
  const along = size.indexOf(Math.max(w, h, d));
  const r = Math.min(round, w / 2, h / 2, d / 2);
  const count = sign.length / 3;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  // Mỗi khối lấy một đoạn vân khác nhau, nhưng luôn như nhau giữa các lần dựng.
  const shift = (w * 7.3 + h * 3.1 + d * 1.7) % 1;
  for (let i = 0; i < count; i++) {
    // Khuôn xếp lần lượt sáu mặt: ±x, ±y, ±z.
    const face = Math.floor((i / count) * 3);
    const g = face === along ? (along + 1) % 3 : along;
    for (let k = i * 3, a = 0; a < 3; a++, k++)
      pos[k] = sign[k] * (size[a] / 2 - r) + dir[k] * r;
    uv[i * 2] = pos[i * 3 + g] / GRAIN + shift;
    uv[i * 2 + 1] = pos[i * 3 + 3 - face - g] / GRAIN + shift * 3;
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new Float32BufferAttribute(dir, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  return geo;
}

/** Khối tròn xoay từ các điểm [bán kính, độ cao]. */
export const lathe = (points: [number, number][], segments = 28) =>
  new LatheGeometry(
    points.map(([r, y]) => new Vector2(r, y)),
    segments,
  );

const m = new Matrix4();
const q = new Quaternion();
const e = new Euler();
const one = new Vector3(1, 1, 1);
const at = new Vector3();

/**
 * Thứ gần mắt vẽ trước: bài, rồi khăn, rồi mặt bàn. Phần phòng bị chúng che khỏi
 * phải tô, nhẹ cho card đồ hoạ chừng một phần tư.
 */
export const FIRST = { cards: -3, mat: -2, table: -1 };

type Place = {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
};

/**
 * Gộp mọi khối cùng chất liệu thành một lưới duy nhất: cả căn phòng chỉ tốn vài
 * chục lệnh vẽ thay vì vài trăm.
 */
export class Batch {
  private parts = new Map<Material, BufferGeometry[]>();
  private origin = new Vector3();

  /** Từ đây trở đi, toạ độ các khối tính từ điểm này. */
  from(x: number, y: number, z: number) {
    this.origin.set(x, y, z);
    return this;
  }

  add(
    material: Material,
    geometry: BufferGeometry,
    { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 }: Place = {},
    tint?: [number, number, number],
  ) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.applyMatrix4(
      m.compose(
        at.set(x, y, z).add(this.origin),
        q.setFromEuler(e.set(rx, ry, rz)),
        one,
      ),
    );
    if (tint) {
      const n = g.getAttribute("position").count;
      const c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) c.set(tint, i * 3);
      g.setAttribute("color", new Float32BufferAttribute(c, 3));
    }
    const list = this.parts.get(material);
    if (list) list.push(g);
    else this.parts.set(material, [g]);
    return this;
  }

  /** Dựng thành lưới và gắn vào `parent`. */
  into(parent: Object3D, { cast = true, receive = true, cull = true } = {}) {
    const meshes: Mesh[] = [];
    for (const [material, list] of this.parts) {
      const mesh = new Mesh(
        list.length > 1 ? mergeGeometries(list) : list[0],
        material,
      );
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      mesh.frustumCulled = cull;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.parts.clear();
    return meshes;
  }
}

/** Vòng điểm của hình chữ nhật bo góc, ngược chiều kim đồng hồ. */
export function roundedRect(w: number, h: number, r: number, seg = 5) {
  const ring: [number, number][] = [];
  const corners = [
    [w / 2 - r, h / 2 - r],
    [-w / 2 + r, h / 2 - r],
    [-w / 2 + r, -h / 2 + r],
    [w / 2 - r, -h / 2 + r],
  ];
  corners.forEach(([cx, cy], k) => {
    for (let i = 0; i <= seg; i++) {
      const a = ((k + i / seg) * Math.PI) / 2;
      ring.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  });
  return ring;
}

/** Tấm phẳng từ một vòng điểm lồi. */
export function fanGeometry(
  ring: [number, number][],
  w: number,
  h: number,
  z = 0,
  facing: 1 | -1 = 1,
) {
  const pos: number[] = [0, 0, z];
  const nor: number[] = [0, 0, facing];
  const uv: number[] = [0.5, 0.5];
  const idx: number[] = [];
  ring.forEach(([x, y], i) => {
    pos.push(x, y, z);
    nor.push(0, 0, facing);
    // Mặt sau nhìn từ phía -Z nên u chạy ngược, nếu không ảnh sẽ bị soi gương.
    uv.push(0.5 + (facing * x) / w, 0.5 + y / h);
    const a = i + 1;
    const b = ((i + 1) % ring.length) + 1;
    if (facing > 0) idx.push(0, a, b);
    else idx.push(0, b, a);
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Viền mỏng chạy quanh vòng điểm, từ z0 tới z1. */
export function rimGeometry(ring: [number, number][], z0: number, z1: number) {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const n = ring.length;
  for (let i = 0; i <= n; i++) {
    const [x, y] = ring[i % n];
    const [px, py] = ring[(i - 1 + n) % n];
    const [nx, ny] = ring[(i + 1) % n];
    const len = Math.hypot(nx - px, ny - py) || 1;
    const ux = (ny - py) / len;
    const uy = -(nx - px) / len;
    pos.push(x, y, z0, x, y, z1);
    nor.push(ux, uy, 0, ux, uy, 0);
    uv.push(i / n, 0, i / n, 1);
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
