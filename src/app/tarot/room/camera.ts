import { PerspectiveCamera, Vector3 } from "three";
import { TOP } from "./mats";
import { clamp, lerp, Spring } from "./spring";

/** Nơi người xem đang nhìn: mặt bàn, tủ bài, kệ sách hay ngăn kéo. */
export type View = "table" | "cabinet" | "shelf" | "drawer";

type Pose = { x: number; y: number; z: number; pitch: number; fov: number };

const DEG = Math.PI / 180;

/** Mỗi góc nhìn có một thế ngồi cho màn hình dọc và một cho màn hình ngang. */
const POSES: Record<View, [tall: Pose, wide: Pose]> = {
  table: [
    { x: 0, y: 5.2, z: 5.6, pitch: -38, fov: 62 },
    { x: 0, y: 5.8, z: 7.2, pitch: -34.1, fov: 52 },
  ],
  cabinet: [
    { x: 0, y: 1.1, z: -3, pitch: -10, fov: 66 },
    { x: 0, y: 1.2, z: -3.2, pitch: -13, fov: 48 },
  ],
  shelf: [
    { x: 8.7, y: 1, z: -3.6, pitch: -7, fov: 66 },
    { x: 8.7, y: 0.9, z: -6, pitch: -10, fov: 48 },
  ],
  drawer: [
    { x: 0, y: 6.3, z: 7.9, pitch: -55, fov: 62 },
    { x: 0, y: 6.6, z: 9, pitch: -53, fov: 46 },
  ],
};

/**
 * Đỉnh cung của dải bài trải trên bàn: gần người xem vừa đủ để hai đầu dải không
 * đụng chân nến và chuông.
 */
export const SPREAD_Z = -1.35;

/** Giới hạn đảo mắt quanh phòng (radian). */
const LOOK = { yaw: 0.72, up: 0.72, down: 0.16 };

/**
 * Đôi mắt người xem. Vị trí chỉ đổi theo góc nhìn đã định; người xem chỉ được
 * đảo mắt trong một khoảng, nên không bao giờ lạc hay chui qua tường.
 */
export class Rig {
  readonly camera = new PerspectiveCamera(60, 1, 0.3, 60);
  view: View = "table";
  private x = new Spring();
  private y = new Spring();
  private z = new Spring();
  private pitch = new Spring();
  private fov = new Spring();
  readonly yaw = new Spring();
  readonly tilt = new Spring();
  /** Hướng đảo mắt mong muốn; lò xo đuổi theo. */
  private wantYaw = 0;
  private wantTilt = 0;
  private coastYaw = 0;
  private coastTilt = 0;
  private lean = { x: new Spring(), y: new Spring(), tx: 0, ty: 0 };
  private w = 1;
  private h = 1;
  /** Độ cứng khi chuyển cảnh; chậm hơn lúc mới ngồi vào bàn. */
  private stiff = 5.2;
  /** 0 = ngồi thẳng, 1 = cúi xuống dải bài đang trải trên bàn. */
  private lowered = 0;
  looking = false;

  constructor() {
    this.camera.rotation.order = "YXZ";
  }

  private pose(view = this.view, lowered = this.lowered): Pose {
    const { w, h } = this;
    const k = clamp((w / h - 0.5) / 0.9, 0, 1);
    const [a, b] = POSES[view];
    const { x } = a;
    const y = lerp(a.y, b.y, k);
    const z = lerp(a.z, b.z, k);
    const pitch = lerp(a.pitch, b.pitch, k) * DEG;
    const fov = lerp(a.fov, b.fov, k);
    if (view !== "table" || !lowered) return { x, y, z, pitch, fov };

    // Cúi xuống: mắt đứng ở nơi mà lá trong dải bài to vừa tay và dải nằm ở một
    // phần tư phía trên màn hình, chừa cả phần bàn bên dưới cho lá đã bốc. Màn hình
    // thấp thì dải lùi xuống thêm một chút, để còn thấy và bấm được chuông.
    const px = Math.max(76, Math.min(w * 0.268, h * lerp(0.13, 0.148, k)));
    const row = Math.max(lerp(0.285, 0.27, k), (px * 0.86 + 50) / h);
    const t = Math.tan((fov * DEG) / 2);
    const up = Math.atan((1 - 2 * row) * t);
    const down = lerp(57, 50, k) * DEG;
    const far = h / (2 * t * px) / Math.cos(up);
    return {
      x,
      y: lerp(y, TOP + far * Math.sin(down), lowered),
      z: lerp(z, SPREAD_Z + far * Math.cos(down), lowered),
      pitch: lerp(pitch, -down - up, lowered),
      fov,
    };
  }

  /** Cúi xuống dải bài (1) hay ngồi thẳng lại (0); ở giữa khi đang vuốt để gập. */
  lower(to: number) {
    if (to === this.lowered) return;
    this.lowered = to;
    this.stiff = 6.6;
  }

  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.camera.aspect = w / h;
    this.jump();
  }

  /** Vào thẳng góc nhìn hiện tại, không chuyển động. */
  jump() {
    const p = this.pose();
    this.x.set(p.x);
    this.y.set(p.y);
    this.z.set(p.z);
    this.pitch.set(p.pitch);
    this.fov.set(p.fov);
    this.apply();
  }

  /** Mở màn: từ tư thế đứng, ngồi dần xuống ghế. */
  sitDown() {
    const p = this.pose();
    this.y.set(p.y + 3.2);
    this.z.set(p.z + 4.6);
    this.pitch.set(p.pitch + 0.3);
    this.stiff = 2.6;
    this.apply();
  }

  go(view: View) {
    this.view = view;
    this.stiff = 5.2;
    this.center();
  }

  /** Nhìn thẳng lại. */
  center() {
    this.wantYaw = this.wantTilt = 0;
    this.coastYaw = this.coastTilt = 0;
  }

  get centered() {
    return this.wantYaw === 0 && this.wantTilt === 0;
  }

  /** Kéo để đảo mắt; căn phòng trôi theo ngón tay. */
  look(dx: number, dy: number, dt: number) {
    const k = (this.camera.fov * DEG) / this.h;
    const yaw = this.wantYaw + dx * k;
    const tilt = this.wantTilt + dy * k;
    this.wantYaw = clamp(yaw, -LOOK.yaw, LOOK.yaw);
    this.wantTilt = clamp(tilt, -LOOK.down, LOOK.up);
    if (dt > 0) {
      this.coastYaw = lerp(this.coastYaw, (dx * k) / dt, 0.4);
      this.coastTilt = lerp(this.coastTilt, (dy * k) / dt, 0.4);
    }
  }

  /** Buông tay: trôi thêm một chút rồi dừng. */
  coast(keep: boolean) {
    if (!keep) this.coastYaw = this.coastTilt = 0;
  }

  /** Rê chuột làm đầu hơi nghiêng, cho thấy chiều sâu. */
  parallax(nx: number, ny: number) {
    this.lean.tx = nx * 0.2;
    this.lean.ty = -ny * 0.1;
  }

  step(dt: number, fast: number) {
    if (!this.looking && (this.coastYaw || this.coastTilt)) {
      this.wantYaw = clamp(
        this.wantYaw + this.coastYaw * dt,
        -LOOK.yaw,
        LOOK.yaw,
      );
      this.wantTilt = clamp(
        this.wantTilt + this.coastTilt * dt,
        -LOOK.down,
        LOOK.up,
      );
      const k = Math.exp(-5 * dt);
      this.coastYaw *= k;
      this.coastTilt *= k;
      if (Math.abs(this.coastYaw) + Math.abs(this.coastTilt) < 0.01)
        this.coastYaw = this.coastTilt = 0;
    }
    const p = this.pose();
    const w = this.stiff * fast;
    const l = this.looking ? 34 : 9 * fast;
    let moving = this.x.step(p.x, w, dt, 2e-4);
    moving = this.y.step(p.y, w, dt, 2e-4) || moving;
    moving = this.z.step(p.z, w, dt, 2e-4) || moving;
    moving = this.pitch.step(p.pitch, w, dt, 2e-5) || moving;
    moving = this.fov.step(p.fov, w, dt, 1e-3) || moving;
    moving = this.yaw.step(this.wantYaw, l, dt, 2e-5) || moving;
    moving = this.tilt.step(this.wantTilt, l, dt, 2e-5) || moving;
    moving = this.lean.x.step(this.lean.tx, 4, dt, 5e-4) || moving;
    moving = this.lean.y.step(this.lean.ty, 4, dt, 5e-4) || moving;
    if (moving) this.apply();
    return moving;
  }

  private apply() {
    const c = this.camera;
    c.position.set(
      this.x.x + this.lean.x.x,
      this.y.x + this.lean.y.x,
      this.z.x,
    );
    c.rotation.set(
      this.pitch.x + this.tilt.x,
      this.yaw.x - this.lean.x.x * 0.05,
      0,
    );
    c.fov = this.fov.x;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }

  /** Bản sao camera khi ngồi thẳng (0) hay cúi xuống (1), để tính vùng bàn thấy được. */
  home(out: PerspectiveCamera, lowered: 0 | 1) {
    const p = this.pose("table", lowered);
    out.fov = p.fov;
    out.aspect = this.w / this.h;
    out.near = 0.3;
    out.far = 60;
    out.position.set(0, p.y, p.z);
    out.rotation.order = "YXZ";
    out.rotation.set(p.pitch, 0, 0);
    out.updateProjectionMatrix();
    out.updateMatrixWorld();
    return out;
  }
}

/** Điểm nằm ở toạ độ màn hình (-1…1) và cách mắt `depth` theo hướng nhìn. */
export function inView(
  c: PerspectiveCamera,
  nx: number,
  ny: number,
  depth: number,
  out: Vector3,
) {
  const t = Math.tan((c.fov * DEG) / 2) * depth;
  return out.set(nx * t * c.aspect, ny * t, -depth).applyMatrix4(c.matrixWorld);
}
