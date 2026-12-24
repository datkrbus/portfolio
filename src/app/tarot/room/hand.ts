import { Euler, PerspectiveCamera, Quaternion, Ray, Vector3 } from "three";
import type { DeckId } from "../settings";
import { drawCard, type Draw } from "../draw";
import { randomInt } from "../tarot-random";
import { inView, SPREAD_Z } from "./camera";
import { CARD_H, CardMeshes, THICK } from "./cards";
import { TOP } from "./mats";
import { TABLE } from "./props";
import { clamp, Drift, lerp, smooth, Spring } from "./spring";

type HandEvents = {
  /** Lá rời bộ bài, nằm trên bàn. */
  onDraw(id: string, draw: Draw): void;
  /** Lá úp được trả về bộ. */
  onReturn(id: string): void;
  /** Chạm lần 1: lật. */
  onFlip(id: string): void;
  onFanned(open: boolean): void;
};

type Flight = {
  t: number;
  wait: number;
  time: number;
  p: [Vector3, Vector3, Vector3, Vector3];
  q0: Quaternion;
  q1: Quaternion;
};

export type Body = {
  id: string;
  i: number;
  onTable: boolean;
  faceUp: boolean;
  held: boolean;
  hidden: boolean;
  /** Vị trí (số thực) trong dải bài, và độ nhô ra khi trỏ vào. */
  slot: Spring;
  lift: Spring;
  // Chỗ nằm trên bàn, góc xoay và vận tốc trượt.
  x: number;
  z: number;
  r: number;
  vx: number;
  vz: number;
  vr: number;
  order: number;
  level: number;
  /** 0 = úp, 1 = ngửa. */
  flip: Spring;
  /** Độ lệch so với đích, luôn tắt về 0 nên đổi đích lúc nào cũng liền mạch. */
  off: Drift;
  spin: Drift;
  flight: Flight | null;
  pos: Vector3;
  q: Quaternion;
};

/** Trạng thái của ngón tay đang cầm một lá. */
type Hold = {
  ray: Ray;
  /** Điểm cầm trong hệ toạ độ của lá. */
  gx: number;
  gy: number;
  last: Vector3;
  swayX: Spring;
  swayZ: Spring;
  /** Đang ở trên dải bài đến mức nào (0…1), và góc của dải tại đó. */
  over: number;
  turn: number;
};

/** Phần bàn nhìn thấy: nửa bề ngang ở độ sâu z là `a + b·z`; lá không lại gần hơn `near`. */
type Reach = { a: number; b: number; near: number };

const FRICTION = 4.6;
const MAX_THROW = 24;
/** Góc xoay tối đa khi kéo, để lá ngược/xuôi vẫn nhìn ra được. */
const MAX_ANGLE = 0.62;
/** Khoảng cách giữa hai lá trong dải bài. */
export const STEP = 0.3;
/** Lá sau gối lên lá trước nên hơi kênh một bên, như bài trải thật trên bàn. */
const SHINGLE = 0.034;
const HOLD_Y = 0.8;
/** Lá đang cầm hạ xuống tầm này khi đi ngang trên dải bài. */
const OVER_Y = 0.34;
/** Mép gần nhất mà tâm một lá được nằm, để lá không thò khỏi bàn. */
const NEAR = 2.08;
export const PILE = { x: 0, z: -2.02 };
/** Từ đây ra hai bên là đã qua khỏi nến và chuông. */
const ASIDE = 2.7;

const HALF = CARD_H / 2;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
/** Thế nằm úp trên bàn. */
const FLAT = new Quaternion().setFromAxisAngle(X, -Math.PI / 2);

// Biến tạm dùng chung, tránh cấp phát bộ nhớ trong vòng lặp vẽ.
const v1 = new Vector3();
const v2 = new Vector3();
const v3 = new Vector3();
const q1 = new Quaternion();
const q2 = new Quaternion();
const tp = new Vector3();
const tq = new Quaternion();
const euler = new Euler();

/** Hai lá nằm trên bàn có chồng lên nhau không (tách trục). */
function overlap(a: Body, b: Body) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  if (dx * dx + dz * dz > 3.94) return false;
  const c = Math.abs(Math.cos(a.r - b.r));
  const s = Math.abs(Math.sin(a.r - b.r));
  for (const r of [a.r, b.r]) {
    const u = Math.abs(dx * Math.cos(r) - dz * Math.sin(r));
    const v = Math.abs(dx * Math.sin(r) + dz * Math.cos(r));
    if (u > 0.5 + 0.5 * c + HALF * s || v > HALF + HALF * c + 0.5 * s)
      return false;
  }
  return true;
}

/**
 * Bộ bài: chồng bài, dải bài trải cong trên bàn và những lá đã bốc. Mỗi lá có một
 * "đích" tính thẳng từ trạng thái và một độ lệch tắt dần, giống bản phẳng, chỉ thêm
 * một chiều.
 */
export class Hand {
  readonly bodies = new Map<string, Body>();
  /** Từ dưới lên trên. */
  deck: Body[] = [];
  table: Body[] = [];
  open = false;
  /** 0 = trải hết ra bàn, 1 = gom thành chồng. */
  readonly fold = new Spring(1);
  scroll = 0;
  scrollV = 0;
  hover: Body | null = null;
  pressed: Body | null = null;
  picked: Body | null = null;
  readonly tiltX = new Spring();
  readonly tiltY = new Spring();
  wantTiltX = 0;
  wantTiltY = 0;
  /** Vị trí đặt lá khi đưa lên trước mắt: toạ độ màn hình và khoảng cách. */
  show = { x: 0, y: 0.4, depth: 3.3 };
  /** Mép cuộn khăn đang lăn: bài nhảy lên né. */
  bump = NaN;

  private gap = -1;
  private holds = new Map<Body, Hold>();
  private top = 1;
  private riffle = -1;
  private riffles = 0;
  private onRiffled: (() => void) | null = null;
  private onLanded: (() => void) | null = null;
  private dirty = true;
  private deckId: DeckId;
  private readonly home = new PerspectiveCamera();
  // Cung tròn mà dải bài nằm theo, và góc từ đó trở ra bài dồn lại thành xấp.
  private radius = 6.4;
  private edge = 0.5;
  /** Vùng bàn thấy được khi ngồi thẳng và khi cúi xuống dải bài. */
  private seen: [Reach, Reach] = [
    { a: 2, b: 0, near: NEAR },
    { a: 2, b: 0, near: NEAR },
  ];

  constructor(
    order: string[],
    readonly cards: CardMeshes,
    deck: DeckId,
    private on: HandEvents,
    private calm: boolean,
  ) {
    this.deckId = deck;
    order.forEach((id, i) => {
      this.bodies.set(id, {
        id,
        i,
        onTable: false,
        faceUp: false,
        held: false,
        hidden: false,
        slot: new Spring(i),
        lift: new Spring(),
        x: 0,
        z: 0,
        r: 0,
        vx: 0,
        vz: 0,
        vr: 0,
        order: 0,
        level: 0,
        flip: new Spring(),
        off: new Drift(),
        spin: new Drift(),
        flight: null,
        pos: new Vector3(),
        q: new Quaternion(),
      });
    });
    this.deck = [...this.bodies.values()];
    this.center();
  }

  get moving() {
    return this.riffle >= 0 || this.onLanded !== null;
  }

  // ---------- Hình học ----------

  /** Dựng dải bài và vùng bàn thấy được theo cỡ màn hình hiện tại. */
  layout(place: (c: PerspectiveCamera, lowered: 0 | 1) => PerspectiveCamera) {
    this.seen = [
      this.view(place(this.home, 0)),
      this.view(place(this.home, 1)),
    ];
    const half = this.seen[1].a + this.seen[1].b * SPREAD_Z;
    this.radius = Math.max(5.6, half * 2.8);
    // Dải bài chạy tràn hai bên màn hình, nhưng không bao giờ chìa ra khỏi mép bàn.
    const reach = Math.min(half + 0.95, TABLE.x - 0.66);
    this.edge = Math.asin(Math.min(0.95, reach / this.radius));
    this.tidy();
  }

  private view(c: PerspectiveCamera): Reach {
    const t = Math.tan((c.fov * Math.PI) / 360);
    // Nửa bề ngang bàn nhìn thấy được thay đổi tuyến tính theo z.
    const at = (z: number) =>
      -v1.set(0, TOP, z).applyMatrix4(c.matrixWorldInverse).z * t * c.aspect;
    // Mép dưới màn hình chạm mặt bàn ở đâu.
    v1.set(0, -t, -1).applyQuaternion(c.quaternion);
    const low = c.position.z + (v1.z * (c.position.y - TOP)) / -v1.y;
    return {
      a: at(0),
      b: (at(2) - at(-2)) / 4,
      near: Math.min(NEAR, low - HALF * 0.9),
    };
  }

  /** Đưa những lá nằm khuất hay vướng dải bài vào lại chỗ trống, trượt êm trên bàn. */
  private tidy() {
    for (const b of this.table) {
      if (b.held) continue;
      const { x, z } = b;
      this.keepInside(b);
      b.off.x.x += x - b.x;
      b.off.z.x += z - b.z;
    }
    this.dirty = true;
  }

  /** Lá xoay góc `r` ở độ sâu `z` lệch được bao xa mà vẫn hiện trọn trên màn hình. */
  private maxX(z: number, r: number) {
    const { a, b } = this.seen[+this.open];
    const wide = Math.abs(Math.cos(r)) * 0.5 + Math.abs(Math.sin(r)) * HALF;
    return Math.max(0.4, Math.min(TABLE.x, a + b * z) - wide - 0.06);
  }

  /**
   * Phía xa bàn đã có chồng bài, nến và chuông, hoặc cả dải bài đang trải: lá xoay
   * góc `r` chỉ được nằm từ đây trở ra.
   */
  private minZ(x: number, r: number) {
    if (this.open) {
      const long = Math.abs(Math.cos(r)) * HALF + Math.abs(Math.sin(r)) * 0.5;
      const free = this.radius - HALF - long - 0.05;
      return (
        SPREAD_Z + this.radius - Math.sqrt(Math.max(0, free * free - x * x))
      );
    }
    const a = Math.abs(x);
    return a < 1.04 ? -0.24 : a < ASIDE ? -1.35 : -2.7;
  }

  private keepInside(b: Body) {
    const z = Math.min(b.z, this.seen[+this.open].near);
    if (z !== b.z) {
      b.z = z;
      b.vz *= -0.3;
      b.vr *= -0.5;
    }
    const mx = this.maxX(b.z, b.r);
    const x = clamp(b.x, -mx, mx);
    if (x !== b.x) {
      b.x = x;
      b.vx *= -0.35;
      b.vr *= -0.5;
    }
    const low = this.minZ(b.x, b.r);
    if (b.z >= low) return;
    // Cạnh chuông hay nến thì né sang bên nếu gần hơn là lùi về phía người xem.
    const out = ASIDE - Math.abs(b.x);
    if (!this.open && out > 0 && out < low - b.z && mx > ASIDE) {
      b.x += Math.sign(b.x || 1) * out;
      b.vx *= -0.35;
    } else {
      b.z = low;
      b.vz *= -0.3;
    }
    b.vr *= -0.5;
  }

  get maxScroll() {
    return Math.max(0, (this.deck.length - 1) * STEP);
  }

  center() {
    this.scroll = this.maxScroll / 2;
    this.scrollV = 0;
  }

  /** Toạ độ dọc theo dải bài và lệch khỏi cung của nó, tại chỗ tia nhìn chạm bàn. */
  onArc(ray: Ray) {
    const t = this.meet(ray, TOP, v1);
    if (t === Infinity) return { along: 0, out: -99 };
    const depth = SPREAD_Z + this.radius - v1.z;
    return {
      along: Math.atan2(v1.x, depth) * this.radius + this.scroll,
      out: Math.hypot(v1.x, depth) - this.radius,
    };
  }

  /** Lá trên cùng của dải bài tại tia này; -1 nếu trong dải nhưng trượt lá; null nếu ngoài. */
  fanHit(ray: Ray): number | null {
    const { along, out } = this.onArc(ray);
    if (Math.abs(out) > HALF + 0.12) return null;
    const i = Math.min(this.deck.length - 1, Math.floor((along + 0.5) / STEP));
    if (i < 0 || along - i * STEP > 0.5) return -1;
    return i;
  }

  /** Tia nhìn cắt mặt phẳng ngang ở độ cao `y`; trả về khoảng cách. */
  private meet(ray: Ray, y: number, out: Vector3) {
    const t = (y - ray.origin.y) / ray.direction.y;
    if (!(t > 0)) return Infinity;
    out.copy(ray.direction).multiplyScalar(t).add(ray.origin);
    return t;
  }

  pileHit(ray: Ray) {
    if (!this.deck.length) return Infinity;
    // Thử cả mặt trên lẫn chân chồng bài, để chạm vào cạnh cũng trúng.
    for (const y of [this.deck.length * THICK, 0.05]) {
      const t = this.meet(ray, y, v1);
      if (
        Math.abs(v1.x - PILE.x) < 0.68 &&
        Math.abs(v1.z - PILE.z) < HALF + 0.2 &&
        t < Infinity
      )
        return t;
    }
    return Infinity;
  }

  /** Lá nằm trên cùng tại tia này. */
  cardHit(ray: Ray): { body: Body; t: number } | null {
    let best: Body | null = null;
    let dist = 0;
    for (const b of this.table) {
      if (b === this.picked || (best && b.order < best.order)) continue;
      const t = this.meet(ray, b.pos.y, v1);
      if (t === Infinity) continue;
      const dx = v1.x - b.pos.x;
      const dz = v1.z - b.pos.z;
      const c = Math.cos(b.r);
      const s = Math.sin(b.r);
      if (
        Math.abs(dx * c - dz * s) > 0.54 ||
        Math.abs(dx * s + dz * c) > HALF + 0.04
      )
        continue;
      best = b;
      dist = t;
    }
    return best && { body: best, t: dist };
  }

  // ---------- Đích của từng lá ----------

  /** Thế trong chồng bài, dải bài hoặc nhịp xáo, ghi vào `tp` và `tq`. */
  private deckPose(b: Body, i: number) {
    const f = this.fold.x;
    const jitter = i % 2 ? 0 : Math.sin(i * 12.9) * 0.012;
    let x = PILE.x + Math.sin(i * 7.1) * 0.006;
    let y = TOP + (i + 0.5) * THICK;
    let r = jitter;
    let bank = 0;
    if (this.riffle >= 0) {
      // Tách đôi rồi lùa từng lá xen kẽ vào nhau.
      const t = this.riffle;
      const n = this.deck.length;
      const half = Math.ceil(n / 2);
      const side = i < half ? -1 : 1;
      const h = i < half ? i : i - half;
      const j = h * 2 + (side > 0 ? 1 : 0);
      const s = smooth(0, 0.28, t);
      const m = smooth(0.32 + (0.44 * j) / n, 0.48 + (0.44 * j) / n, t);
      const apart = s * (1 - m);
      x += side * 0.66 * apart;
      y =
        TOP +
        (lerp(lerp(i, h, s), j, m) + 0.5) * THICK +
        apart * 0.16 +
        Math.sin(Math.PI * m) * 0.2;
      bank = -side * 0.26 * apart;
      r += -side * 0.07 * apart;
    }
    tp.set(x, y, PILE.z);
    q1.setFromAxisAngle(Z, bank);
    tq.setFromAxisAngle(Y, r).premultiply(q1).multiply(FLAT);
    if (f >= 1) return;

    // Trải ra hay gom lại bằng cách trượt trên mặt bàn, dọc theo cung.
    const open = 1 - f;
    const raw = this.angle(b);
    const a = clamp(raw, -this.edge, this.edge);
    const k = smooth(0, 0.82, open);
    const turn = a * smooth(0.12, 1, open);
    // Lá được trỏ vào nhô ra phía người xem, mời kéo xuống.
    const rad = this.radius - b.lift.x * 0.2;
    // Phần chưa trải tới dồn thành xấp mỏng ở đầu phải, lá sau nằm trên lá trước.
    const heap = Math.max(0, raw - a) * this.radius * 0.0008;
    v1.set(
      rad * Math.sin(turn),
      TOP + (THICK + Math.sin(SHINGLE)) / 2 + heap,
      SPREAD_Z + this.radius - rad * Math.cos(turn),
    );
    tp.lerp(v1, k);
    tp.y += Math.sin(Math.PI * k) * 0.1;
    q1.copy(FLAT)
      .multiply(q2.setFromAxisAngle(Z, -turn))
      .multiply(q2.setFromAxisAngle(Y, SHINGLE));
    tq.slerp(q1, k);
  }

  /** Góc của lá trên cung, tính cả phần đã trôi khỏi màn hình. */
  private angle(b: Body) {
    return (b.slot.x * STEP - this.scroll) / this.radius;
  }

  /** Thế nằm trên bàn (có thể đang lật dở). */
  private tablePose(b: Body) {
    const f = b.flip.x;
    const turn = Math.sin(Math.PI * clamp(f, 0, 1));
    let y = TOP + (b.level + 0.5) * THICK * 1.1 + turn * 0.62 + b.lift.x * 0.05;
    if (!Number.isNaN(this.bump))
      y += 1.05 * Math.exp(-(((b.x - this.bump - 0.2) / 0.85) ** 2));
    tp.set(b.x, y, b.z);
    tq.copy(FLAT)
      .multiply(q1.setFromAxisAngle(Z, b.r))
      .multiply(q1.setFromAxisAngle(Y, Math.PI * f));
  }

  /** Thế khi được đưa lên trước mắt người xem. */
  private showPose(b: Body, c: PerspectiveCamera) {
    inView(c, this.show.x, this.show.y, this.show.depth, tp);
    tq.copy(c.quaternion)
      .multiply(
        q1.setFromEuler(euler.set(this.tiltX.x, this.tiltY.x, 0, "XYZ")),
      )
      .multiply(q1.setFromAxisAngle(Y, Math.PI * b.flip.x));
  }

  private pose(b: Body, i: number, c: PerspectiveCamera, dt: number) {
    const h = this.holds.get(b);
    if (h) this.holdPose(b, h, dt);
    else if (b === this.picked) this.showPose(b, c);
    else if (b.onTable) this.tablePose(b);
    else this.deckPose(b, i);
  }

  private camera: PerspectiveCamera | null = null;

  /** Đổi đích mà không đổi chỗ đang đứng: phần chênh dồn vào độ lệch. */
  private rebase(b: Body) {
    const i = b.onTable ? 0 : this.deck.indexOf(b);
    this.pose(b, i, this.camera ?? this.home, 0);
    b.off.set(b.pos.x - tp.x, b.pos.y - tp.y, b.pos.z - tp.z);
    q1.copy(b.q).multiply(q2.copy(tq).invert());
    if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w);
    const s = Math.hypot(q1.x, q1.y, q1.z);
    const k = s < 1e-6 ? 0 : (2 * Math.atan2(s, q1.w)) / s;
    b.spin.set(q1.x * k, q1.y * k, q1.z * k);
  }

  // ---------- Cầm, kéo, thả ----------

  /** Điểm cầm dưới ngón tay, cao hơn mặt bàn; đi trên dải bài thì hạ thấp xuống. */
  private reach(b: Body, h: Hold, out: Vector3) {
    const { ray } = h;
    let t = this.meet(ray, HOLD_Y, out);
    // Đưa quá mép xa của bàn thì lá dựng cao lên ở đó, không bay ra tường.
    if (ray.direction.z < 0)
      t = Math.min(t, (TABLE.far + 0.5 - ray.origin.z) / ray.direction.z);
    h.over = 0;
    if (this.open && !b.faceUp) {
      const arc = this.onArc(ray);
      h.over = smooth(-HALF - 0.6, -HALF + 0.3, arc.out);
      h.turn = (arc.along - this.scroll) / this.radius;
      t = lerp(t, Math.min(t, this.meet(ray, OVER_Y, out)), h.over);
      if (h.over > 0.5) this.gap = this.slotAt(arc.along);
    }
    out.copy(ray.direction).multiplyScalar(t).add(ray.origin);
    return h.over;
  }

  private slotAt(along: number) {
    return clamp(Math.round(along / STEP), 0, this.deck.length);
  }

  private holdPose(b: Body, h: Hold, dt: number) {
    const k = this.reach(b, h, v2);
    if (dt > 0) {
      const dx = v2.x - h.last.x;
      const dz = v2.z - h.last.z;
      // Cầm lệch tâm thì lá xoay theo hướng kéo, như giấy cọ trên mặt bàn.
      const c = Math.cos(b.r);
      const s = Math.sin(b.r);
      const gx = b.faceUp ? -h.gx : h.gx;
      const lx = gx * c - h.gy * s;
      const lz = -(gx * s + h.gy * c);
      let dr =
        (lz * dx - lx * dz) / (lx * lx + lz * lz + CARD_H * CARD_H * 0.32);
      dr *= 1 - k;
      if (dr * b.r > 0) dr *= Math.max(0, 1 - (b.r / MAX_ANGLE) ** 2);
      b.r += dr;
      // Trên dải bài thì xoay dần cho thẳng hàng với khe sắp chen vào.
      b.r +=
        (clamp(-h.turn, -MAX_ANGLE, MAX_ANGLE) - b.r) *
        k *
        (1 - Math.exp(-9 * dt));
      b.vr = b.vr * 0.7 + (dr / dt) * 0.3;
      // Lướt nhanh thì lá ngả ra sau như bị gió cản.
      const e = 1 - Math.exp(-14 * dt);
      b.vx += (dx / dt - b.vx) * e;
      b.vz += (dz / dt - b.vz) * e;
      h.swayX.step(clamp(b.vz * 0.035, -0.4, 0.4) * (1 - k), 16, dt);
      h.swayZ.step(clamp(-b.vx * 0.035, -0.4, 0.4) * (1 - k), 16, dt);
    }
    h.last.copy(v2);
    tq.copy(FLAT)
      .premultiply(q1.setFromEuler(euler.set(h.swayX.x, 0, h.swayZ.x, "XYZ")))
      .multiply(q1.setFromAxisAngle(Z, b.r))
      .multiply(q1.setFromAxisAngle(Y, Math.PI * b.flip.x));
    tp.copy(v2).sub(v3.set(h.gx, h.gy, 0).applyQuaternion(tq));
  }

  /** Cầm lá lên tại điểm `ray` đang chỉ; `ray` được cập nhật từ bên ngoài. */
  grab(b: Body, ray: Ray, from: Ray) {
    // Điểm cầm: nơi tia lúc đặt tay xuyên qua mặt lá.
    v1.copy(Z).applyQuaternion(b.q);
    const t =
      v2.copy(b.pos).sub(from.origin).dot(v1) / from.direction.dot(v1) || 0;
    v2.copy(from.direction)
      .multiplyScalar(t)
      .add(from.origin)
      .sub(b.pos)
      .applyQuaternion(q1.copy(b.q).invert());
    const h: Hold = {
      ray,
      gx: clamp(v2.x, -0.5, 0.5),
      gy: clamp(v2.y, -HALF, HALF),
      last: new Vector3(),
      swayX: new Spring(),
      swayZ: new Spring(),
      over: 0,
      turn: 0,
    };
    this.holds.set(b, h);
    b.held = true;
    b.vx = b.vz = b.vr = 0;
    this.reach(b, h, h.last);
    this.rebase(b);
  }

  takeFromDeck(b: Body) {
    const a = this.angle(b);
    this.deck.splice(this.deck.indexOf(b), 1);
    this.table.push(b);
    b.onTable = true;
    b.lift.set(0);
    b.x = b.pos.x;
    b.z = b.pos.z;
    b.r = this.open ? clamp(-a, -MAX_ANGLE, MAX_ANGLE) : 0;
    b.vx = b.vz = b.vr = 0;
    b.order = ++this.top;
    if (this.hover === b) this.hover = null;
    const draw = drawCard(this.deckId, b.id);
    this.cards.setFace(b.i, draw);
    this.on.onDraw(b.id, draw);
    this.dirty = true;
  }

  private putInDeck(b: Body, at: number) {
    this.table.splice(this.table.indexOf(b), 1);
    this.deck.splice(at, 0, b);
    this.holds.delete(b);
    b.onTable = b.held = b.faceUp = false;
    b.slot.set(at);
    b.lift.set(0);
    b.vx = b.vz = b.vr = 0;
    this.rebase(b);
    this.dirty = true;
  }

  /** Buông tay. `throwBy` là vận tốc ném trên mặt bàn, null nếu chỉ thả xuống. */
  release(
    b: Body,
    throwBy: { x: number; z: number } | null,
    pulledOut: boolean,
  ) {
    const h = this.holds.get(b);
    if (!h) return;
    this.holds.delete(b);
    b.held = false;
    this.gap = -1;
    b.order = ++this.top;
    this.dirty = true;

    if (!b.faceUp && !pulledOut) {
      if (this.open ? h.over > 0.5 : this.overPile(h.ray)) {
        const at = this.open
          ? this.slotAt(this.onArc(h.ray).along)
          : randomInt(this.deck.length + 1);
        this.putInDeck(b, at);
        this.cards.clearFace(b.i);
        this.on.onReturn(b.id);
        return;
      }
    }

    // Rơi thẳng xuống dưới vị trí đang cầm.
    b.x = b.pos.x;
    b.z = b.pos.z;
    const v = Math.hypot(throwBy?.x ?? 0, throwBy?.z ?? 0);
    const k = throwBy ? Math.min(1, MAX_THROW / Math.max(1, v)) : 0;
    b.vx = (throwBy?.x ?? 0) * k;
    b.vz = (throwBy?.z ?? 0) * k;
    b.vr = v > 0.3 ? clamp(b.vr, -5, 5) : 0;
    // Không để lá nằm đè lên dải bài, chồng bài, chuông hay chân nến.
    const { vx, vz } = b;
    this.keepInside(b);
    if (b.vx !== vx) b.vx = 0;
    if (b.vz !== vz) b.vz = 0;
    this.rebase(b);
  }

  /** Thả ở đây thì lá về bộ: mọi chỗ chạm được vào chồng bài, cộng một viền rộng. */
  private overPile(ray: Ray) {
    if (this.pileHit(ray) < Infinity) return true;
    return (
      this.meet(ray, HOLD_Y * 0.6, v1) < Infinity &&
      Math.abs(v1.x - PILE.x) < 0.85 &&
      v1.z < PILE.z + HALF + 0.35
    );
  }

  /** Chạm vào một lá trong dải bài: lá tự trượt ra, nằm xộc xệch ở chỗ còn trống. */
  deal(b: Body) {
    this.takeFromDeck(b);
    const from = b.pos.x;
    const r = (Math.random() - 0.5) * 0.5;
    const near = Math.min(1.85, this.seen[+this.open].near);
    const far = Math.min(near - 0.2, this.open ? this.minZ(0, r) : -1.1);
    let best = -1;
    let bx = 0;
    let bz = 1;
    for (let k = 0; k < 26; k++) {
      const z = lerp(far, near, Math.random());
      const mx = this.maxX(z, r);
      const x = (Math.random() * 2 - 1) * mx;
      if (z < this.minZ(x, r)) continue;
      let room = Math.abs(x - from) < mx * 0.9 ? 1e4 : 9e3;
      for (const o of this.table)
        if (o !== b)
          room = Math.min(room, Math.hypot(o.x - x, (o.z - z) * 0.72));
      if (room > best) {
        best = room;
        bx = x;
        bz = z;
      }
    }
    b.x = bx;
    b.z = bz;
    b.r = r;
    this.keepInside(b);
    this.rebase(b);
    b.off.y.kick(0.5, 9);
  }

  flipUp(b: Body) {
    b.faceUp = true;
    this.cards.reveal(b.i);
    b.order = ++this.top;
    this.dirty = true;
    this.on.onFlip(b.id);
  }

  pick(b: Body | null) {
    const old = this.picked;
    this.picked = b;
    this.wantTiltX = this.wantTiltY = 0;
    for (const x of [old, b]) if (x) this.rebase(x);
    if (old) {
      old.order = ++this.top;
      this.dirty = true;
      this.cards.light(old.i, 0.34);
    }
    if (b) this.cards.light(b.i, 0.8);
  }

  setOpen(open: boolean) {
    if (this.open === open) return;
    this.open = open;
    if (open) {
      this.center();
      // Dải bài trải tới đâu thì đẩy những lá nằm đó dạt về phía người xem.
      this.tidy();
    } else this.hover = null;
    this.on.onFanned(open);
  }

  // ---------- Gom, xáo, đổi bộ ----------

  /** Gom hết bài trên bàn về chồng rồi xáo theo thứ tự mới. */
  gather(order: string[], done: () => void, riffled: () => void) {
    this.setOpen(false);
    this.pick(null);
    for (const b of [...this.table].sort((p, q) => p.order - q.order)) {
      this.putInDeck(b, this.deck.length);
      if (!this.calm) b.off.y.kick(0.5 + Math.random() * 0.4, 9);
    }
    const finish = () => {
      this.reorder(order);
      this.cards.clearFaces();
      done();
      if (this.calm) riffled();
      else this.shuffle(riffled);
    };
    return finish;
  }

  private reorder(order: string[]) {
    this.deck = order.map((id) => this.bodies.get(id)!);
    this.deck.forEach((b, i) => {
      b.slot.set(i);
      b.flip.set(0);
      b.off.set(0, 0, 0);
      b.spin.set(0, 0, 0);
    });
    this.center();
  }

  shuffle(done: () => void) {
    this.riffle = 0;
    this.riffles = 2;
    this.onRiffled = done;
  }

  /** Thả cả chồng bài xuống bàn lúc mở màn. */
  drop() {
    this.deck.forEach((b, i) => {
      b.off.set(Math.sin(i * 3.3) * 0.12, 5.5 + i * 0.045, 0.6);
      b.spin.set(0, Math.sin(i * 1.7) * 0.16, 0);
    });
  }

  /** Cả bộ bay vào hộp cũ: `to` là lòng hộp, bài đứng, lưng quay ra ngoài. */
  packInto(to: Vector3, done: () => void) {
    this.setOpen(false);
    this.pick(null);
    for (const b of [...this.table]) this.putInDeck(b, this.deck.length);
    const n = this.deck.length;
    this.deck.forEach((b, i) => {
      const k = n - 1 - i;
      const end = to.clone().add(v1.set(0, 0, (0.5 - i / n) * 0.42));
      const side = Math.sin(i * 2.4) * 0.5;
      b.flight = {
        t: 0,
        wait: k * 0.0075,
        time: 0.8,
        p: [
          b.pos.clone(),
          // Lướt thấp qua mép bàn rồi mới vút lên tủ, để không che mắt người xem.
          b.pos.clone().add(v1.set(side * 1.2, -1.2, -3.2)),
          end.clone().add(v1.set(side * 0.4, 2.7, 2.4)),
          end,
        ],
        q0: b.q.clone(),
        q1: new Quaternion(),
      };
      b.off.set(0, 0, 0);
      b.spin.set(0, 0, 0);
      b.flip.set(0);
    });
    this.onLanded = () => {
      for (const b of this.deck) b.hidden = true;
      this.cards.clearFaces();
      done();
    };
  }

  /** Bộ mới bay từ hộp ra bàn. */
  unpackFrom(from: Vector3, deck: DeckId, order: string[], done: () => void) {
    this.deckId = deck;
    this.cards.setBack(deck);
    this.reorder(order);
    const n = this.deck.length;
    this.deck.forEach((b, i) => {
      this.deckPose(b, i);
      const start = from.clone().add(v1.set(0, 0, (0.5 - i / n) * 0.42));
      const side = Math.sin(i * 2.4) * 0.6;
      b.hidden = false;
      b.flight = {
        t: 0,
        wait: i * 0.0075,
        time: 0.9,
        p: [
          start,
          start.clone().add(v1.set(side * 0.4, 2.8, 1)),
          tp.clone().add(v1.set(side, 0.9, -3.2)),
          tp.clone(),
        ],
        q0: new Quaternion(),
        q1: tq.clone(),
      };
      b.pos.copy(start);
      b.q.identity();
    });
    this.onLanded = done;
  }

  /** Đổi bộ tức thì, cho người chọn giảm chuyển động. */
  replace(deck: DeckId, order: string[]) {
    this.setOpen(false);
    this.pick(null);
    for (const b of [...this.table]) this.putInDeck(b, this.deck.length);
    this.deckId = deck;
    this.cards.clearFaces();
    this.cards.setBack(deck);
    this.reorder(order);
  }

  // ---------- Mỗi khung hình ----------

  private levels() {
    this.dirty = false;
    const list = this.table;
    list.sort((p, q) => p.order - q.order);
    for (let i = 0; i < list.length; i++) {
      let level = 0;
      for (let j = 0; j < i; j++)
        if (list[j].level >= level && overlap(list[i], list[j]))
          level = list[j].level + 1;
      list[i].level = level;
    }
  }

  step(dt: number, c: PerspectiveCamera, folding: number | null) {
    this.camera = c;
    const fast = this.calm ? 6 : 1;
    let active = this.holds.size > 0;

    if (folding !== null) {
      this.fold.set(folding);
      active = true;
    } else if (this.fold.step(this.open ? 0 : 1, 9.5 * fast, dt, 5e-4))
      active = true;
    else if (!this.open && !this.scrollV) this.center();

    if (this.riffle >= 0) {
      active = true;
      this.riffle += dt / 0.8;
      if (this.riffle >= 1) {
        this.riffles--;
        this.riffle = this.riffles > 0 ? 0 : -1;
        if (!this.riffles) this.onRiffled?.();
      }
    }

    active = this.tiltX.step(this.wantTiltX, 14, dt, 1e-3) || active;
    active = this.tiltY.step(this.wantTiltY, 14, dt, 1e-3) || active;

    let landed = this.onLanded !== null;
    this.deck.forEach((b, i) => {
      const slot = i + (this.gap >= 0 && i >= this.gap ? 1.1 : 0);
      if (b.slot.step(slot, 13 * fast, dt, 2e-3)) active = true;
      const up = this.open && (b === this.hover || b === this.pressed);
      if (b.lift.step(up ? 1 : 0, 22 * fast, dt, 3e-3)) active = true;
      if (b.flight) {
        active = true;
        if (!this.fly(b, b.flight, dt)) landed = false;
        return;
      }
      if (this.settle(b, i, c, dt, fast)) active = true;
    });
    if (landed) {
      const done = this.onLanded;
      this.onLanded = null;
      for (const b of this.deck) b.flight = null;
      done?.();
    }
    this.gap = -1;

    for (const b of this.table) {
      if (!b.held && b !== this.picked && (b.vx || b.vz || b.vr)) {
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        b.r += b.vr * dt;
        const k = Math.exp(-FRICTION * dt);
        b.vx *= k;
        b.vz *= k;
        b.vr *= k;
        this.keepInside(b);
        if (Math.hypot(b.vx, b.vz) < 0.05) b.vx = b.vz = 0;
        if (Math.abs(b.vr) < 0.02) b.vr = 0;
        this.dirty = active = true;
      }
      const up = b === this.hover || b === this.pressed;
      if (b.lift.step(up ? 1 : 0, 22 * fast, dt, 3e-3)) active = true;
    }
    if (this.dirty) this.levels();
    if (!Number.isNaN(this.bump)) active = true;
    for (const b of this.table)
      if (this.settle(b, 0, c, dt, fast)) active = true;
    return active;
  }

  /** Tính thế của lá trong khung hình này. Trả về true nếu còn chuyển động. */
  private settle(
    b: Body,
    i: number,
    c: PerspectiveCamera,
    dt: number,
    fast: number,
  ) {
    let moving = b.flip.step(b.faceUp ? 1 : 0, 9.5 * fast, dt, 1e-3);
    this.pose(b, i, c, dt);
    const w = (b === this.picked ? 8 : b.held ? 20 : 10.5) * fast;
    moving = b.off.step(w, dt) || moving;
    moving = b.spin.step(w, dt) || moving;
    b.pos.set(tp.x + b.off.x.x, tp.y + b.off.y.x, tp.z + b.off.z.x);
    const { x, y, z } = b.spin;
    const a = Math.hypot(x.x, y.x, z.x);
    b.q.copy(tq);
    if (a > 1e-5)
      b.q.premultiply(
        q1.setFromAxisAngle(v1.set(x.x / a, y.x / a, z.x / a), a),
      );
    // Không để cạnh lá đâm xuyên mặt bàn khi đang rơi nghiêng hoặc xoay.
    if (b !== this.picked) {
      v1.set(1, 0, 0).applyQuaternion(b.q);
      v2.set(0, 1, 0).applyQuaternion(b.q);
      const low = Math.abs(v1.y) * 0.5 + Math.abs(v2.y) * HALF;
      if (b.pos.y < TOP + low) b.pos.y = TOP + low;
    }
    return moving;
  }

  /** Bay theo đường cong Bézier; trả về true khi tới nơi. */
  private fly(b: Body, f: Flight, dt: number) {
    f.t += dt;
    const k = clamp((f.t - f.wait) / f.time, 0, 1);
    const e = smooth(0, 1, k);
    const u = 1 - e;
    b.pos
      .set(0, 0, 0)
      .addScaledVector(f.p[0], u * u * u)
      .addScaledVector(f.p[1], 3 * u * u * e)
      .addScaledVector(f.p[2], 3 * u * e * e)
      .addScaledVector(f.p[3], e * e * e);
    b.q.copy(f.q0).slerp(f.q1, smooth(0.1, 0.85, k));
    return k >= 1;
  }

  /** Đưa mọi lá và bóng của chúng lên màn hình. */
  draw() {
    const { cards } = this;
    const fold = this.fold.x;
    const closed = fold > 0.999 && this.riffle < 0;
    const thick = lerp(0.05, 1, smooth(0.2, 0.9, fold));
    this.deck.forEach((b, i) => {
      cards.place(b.i, b.pos, b.q, !b.hidden, thick);
      const h = Math.max(0, b.pos.y - TOP);
      const ground = TOP + 0.002;
      if (b.hidden) this.shade(b, ground, h, 0);
      else if (fold < 0.5) {
        // Trên dải bài mỗi lá đổ một bóng mỏng, ba bốn lá gối nhau thì vừa đậm.
        const on = Math.abs(this.angle(b)) < this.edge;
        this.shade(b, ground, h, on ? 0.17 : 0, this.yaw(b));
      } else {
        // Bóng của cả chồng do lá dưới cùng lo; lá đang bay thì chỉ vài lá đại
        // diện, để bóng không dồn lại thành đen kịt.
        const alone = i % 4 === 0 && b.pos.y > TOP + (i + 3) * THICK;
        if (alone) this.shade(b, ground, h, 0.3);
        else this.shade(b, ground, closed ? 0.5 : h, i ? 0 : 0.75);
      }
    });
    for (const b of this.table) {
      cards.place(b.i, b.pos, b.q, true);
      const ground = TOP + b.level * THICK * 1.1 + 0.0012;
      this.shade(b, ground, Math.max(0, b.pos.y - ground - THICK / 2), 0.52);
    }
    cards.commit();
  }

  /** Góc xoay trên mặt bàn của một lá trong bộ, đọc từ thế nằm hiện tại. */
  private yaw(b: Body) {
    v1.copy(Y).applyQuaternion(b.q);
    return Math.atan2(-v1.x, -v1.z);
  }

  private shade(b: Body, ground: number, h: number, dark: number, r = b.r) {
    const inside =
      Math.abs(b.pos.x) < TABLE.x + 0.3 &&
      b.pos.z > TABLE.far - 0.3 &&
      b.pos.z < TABLE.near + 0.3;
    tq.setFromAxisAngle(Y, r).multiply(FLAT);
    this.cards.placeShadow(
      b.i,
      b.pos.x,
      ground,
      b.pos.z,
      tq,
      0.05 + Math.min(1, h * 0.26),
      inside ? dark * Math.exp(-h * 0.42) : 0,
    );
  }
}
