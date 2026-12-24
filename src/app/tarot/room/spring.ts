/**
 * Lò xo tắt dần tới hạn, tính bằng nghiệm chính xác: không rung và cho cùng một
 * kết quả dù máy vẽ 30 hay 120 khung hình mỗi giây.
 */
export class Spring {
  v = 0;

  constructor(public x = 0) {}

  /** Tiến về `to` với độ cứng `w`. Trả về true nếu còn chuyển động. */
  step(to: number, w: number, dt: number, eps = 1e-4) {
    const d = this.x - to;
    if (Math.abs(d) < eps && Math.abs(this.v) < eps * w) {
      this.x = to;
      this.v = 0;
      return false;
    }
    const c = this.v + w * d;
    const e = Math.exp(-w * dt);
    this.v = (this.v - w * c * dt) * e;
    this.x = to + (d + c * dt) * e;
    return true;
  }

  /** Đá một cái để lò xo văng ra đúng `peak` rồi tự về. */
  kick(peak: number, w: number) {
    this.v += peak * w * Math.E;
  }

  set(x: number) {
    this.x = x;
    this.v = 0;
  }
}

/** Độ lệch ba chiều luôn tắt dần về 0: nhờ vậy đổi đích lúc nào cũng liền mạch. */
export class Drift {
  readonly x = new Spring();
  readonly y = new Spring();
  readonly z = new Spring();

  step(w: number, dt: number) {
    const a = this.x.step(0, w, dt);
    const b = this.y.step(0, w, dt);
    const c = this.z.step(0, w, dt);
    return a || b || c;
  }

  set(x: number, y: number, z: number) {
    this.x.set(x);
    this.y.set(y);
    this.z.set(z);
  }
}

export const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smooth = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};
