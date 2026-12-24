import { randomInt } from "./tarot-random";

/**
 * Bộ máy của mặt bàn: mỗi lá bài là một vật thể tồn tại suốt (không tạo/xoá DOM
 * khi bốc), được đặt bằng đúng một `transform` mỗi khung hình. React chỉ lo nội
 * dung lá bài; mọi chuyển động nằm ở đây nên kéo thả không gây render lại.
 *
 * Quy ước: toạ độ là tâm lá bài, tính theo px màn hình; góc tính bằng radian.
 */

export type TableCallbacks = {
  /** Lá rời bộ bài, nằm trên bàn. */
  onDraw(id: string): void;
  /** Lá úp được trả về bộ. */
  onReturn(id: string): void;
  /** Chạm lần 1: lật. */
  onFlip(id: string): void;
  /** Chạm lần 2: xem ý nghĩa. */
  onSelect(id: string): void;
  onFanned(open: boolean): void;
};

type Body = {
  id: string;
  el: HTMLElement;
  onTable: boolean;
  faceUp: boolean;
  held: boolean;
  // Trong bộ bài: vị trí (số thực) trong quạt, và độ nhô lên khi trỏ vào.
  slot: number;
  slotV: number;
  lift: number;
  liftV: number;
  // Trên bàn: vị trí nghỉ và vận tốc trượt.
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  vr: number;
  // Độ lệch so với vị trí đích, luôn lò xo về 0. Nhờ vậy đổi đích lúc nào cũng liền mạch.
  ox: number;
  oy: number;
  or: number;
  ovx: number;
  ovy: number;
  ovr: number;
  s: number;
  sv: number;
  // Vị trí đã vẽ ở khung hình trước.
  px: number;
  py: number;
  pr: number;
  z: number;
  css: string;
  cssZ: number;
  visible: boolean;
};

type Gesture = {
  kind: "stack" | "fan" | "card";
  mode: "idle" | "scroll" | "close" | "drag";
  body: Body | null;
  pulled: boolean;
  touch: boolean;
  x0: number;
  y0: number;
  x: number;
  y: number;
  // Con trỏ ở khung hình trước (để tính mô-men xoay).
  lx: number;
  ly: number;
  // Điểm cầm, trong hệ toạ độ của lá bài.
  gx: number;
  gy: number;
  scroll0: number;
  samples: { t: number; x: number; y: number }[];
};

/** Hệ số ma sát mặt bàn: quãng trượt = vận tốc / FRICTION. */
const FRICTION = 4.6;
const MAX_THROW = 2600;
/** Góc xoay tối đa khi kéo, để lá ngược/xuôi vẫn nhìn ra được. */
const MAX_ANGLE = 0.62;
/** Vuốt lên quá khoảng này (px) thì gập quạt. */
const CLOSE_PX = 60;
const Z_DECK = 100_000;
const Z_HELD = 200_000;

const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

// Lò xo tắt dần tới hạn, nghiệm chính xác: không rung, ổn định ở mọi tần số quét.
let springV = 0;
function spring(p: number, v: number, to: number, w: number, dt: number) {
  const d = p - to;
  const c = v + w * d;
  const e = Math.exp(-w * dt);
  springV = (v - w * c * dt) * e;
  return to + (d + c * dt) * e;
}
/** Vận tốc cần đá để lò xo tới hạn văng ra đúng `peak` rồi tự về. */
const kick = (peak: number, w: number) => peak * w * Math.E;

export class TableEngine {
  private bodies = new Map<string, Body>();
  /** Bộ bài từ dưới lên trên. */
  private deck: Body[] = [];
  private table: Body[] = [];

  private vw = 0;
  private vh = 0;
  private w = 100;
  private h = 171;
  private step = 32;
  private radius = 700;
  /** Góc mà tại đó lá bài vừa khuất khỏi mép màn hình. */
  private edge = 0.5;
  private cx = 0;
  private cy = 0;

  /** 0 = quạt mở hết, 1 = gập thành chồng. */
  private fold = 1;
  private foldV = 0;
  private open = false;
  private scroll = 0;
  private scrollV = 0;
  private gap = -1;
  private hover: Body | null = null;

  private gestures = new Map<number, Gesture>();
  private topZ = 1;
  private raf = 0;
  private last = 0;
  private busy = false;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private calm: boolean;
  private abort = new AbortController();

  constructor(
    private stage: HTMLElement,
    order: string[],
    private cb: TableCallbacks,
  ) {
    this.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const el of stage.querySelectorAll<HTMLElement>("[data-card]")) {
      const id = el.dataset.card!;
      this.bodies.set(id, {
        id,
        el,
        onTable: false,
        faceUp: false,
        held: false,
        slot: 0,
        slotV: 0,
        lift: 0,
        liftV: 0,
        x: 0,
        y: 0,
        r: 0,
        vx: 0,
        vy: 0,
        vr: 0,
        ox: 0,
        oy: 0,
        or: 0,
        ovx: 0,
        ovy: 0,
        ovr: 0,
        s: 1,
        sv: 0,
        px: 0,
        py: 0,
        pr: 0,
        z: 0,
        css: "",
        cssZ: -1,
        visible: false,
      });
    }
    this.deck = order.map((id) => this.bodies.get(id)!);
    this.deck.forEach((b, i) => (b.slot = i));
    this.resize();
    this.centerFan();

    // Vào trang: bộ bài được thả trượt vào mặt bàn.
    if (!this.calm)
      this.deck.forEach((b, i) => {
        b.oy = -(this.cy + this.h);
        b.or = -0.5 + (i % 7) * 0.02;
      });

    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      options: AddEventListenerOptions = {},
    ) =>
      stage.addEventListener(type, fn, {
        ...options,
        signal: this.abort.signal,
      });
    on("pointerdown", this.down);
    on("pointermove", this.move);
    on("pointerup", (e) => this.up(e, true));
    on("pointercancel", (e) => this.up(e, false));
    on("pointerleave", () => this.setHover(null));
    on("wheel", this.wheel, { passive: false });
    on("contextmenu", (e) => e.preventDefault());
    // Chặn cú click giả sau khi chạm: nếu không, nó rơi trúng hộp ý nghĩa vừa mở.
    on(
      "touchend",
      (e) => {
        if (e.cancelable && !(e.target as Element).closest("[data-ui]"))
          e.preventDefault();
      },
      { passive: false },
    );
    window.addEventListener("resize", this.onResize, {
      signal: this.abort.signal,
    });
    this.wake();
  }

  dispose() {
    this.abort.abort();
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout);
  }

  // ---------- Hình học ----------

  private onResize = () => {
    this.resize();
    this.wake();
  };

  private resize() {
    const vw = this.stage.clientWidth;
    const vh = this.stage.clientHeight;
    if (!vw || !vh) return;
    const oldStep = this.step;
    if (this.vw)
      for (const b of this.table) {
        b.x *= vw / this.vw;
        b.y *= vh / this.vh;
      }
    this.vw = vw;
    this.vh = vh;
    this.w = Math.round(clamp(Math.min(vw * 0.27, vh * 0.168), 70, 142));
    this.h = Math.round((this.w * 12) / 7);
    this.step = clamp(this.w * 0.3, 24, 42);
    this.radius = Math.max(640, vw * 1.4);
    this.edge = Math.asin(
      Math.min(0.95, (vw / 2 + this.w * 0.9) / this.radius),
    );
    this.cx = vw / 2;
    this.cy = this.h / 2 + clamp(vh * 0.045, 20, 44);
    this.scroll *= this.step / oldStep;
    this.stage.style.setProperty("--w", `${this.w}px`);
    this.stage.style.setProperty("--h", `${this.h}px`);
    for (const b of this.table) this.keepInside(b);
  }

  private get maxScroll() {
    return Math.max(0, (this.deck.length - 1) * this.step);
  }

  private centerFan() {
    this.scroll = this.maxScroll / 2;
    this.scrollV = 0;
  }

  /** Mép dưới của quạt tại hoành độ x. */
  private fanBottom(x: number) {
    const a = Math.asin(clamp((x - this.cx) / this.radius, -0.95, 0.95));
    return this.cy + this.radius * (1 - Math.cos(a)) + this.h / 2;
  }

  /** Toạ độ trên cung (px, tính từ lá đầu tiên) ứng với một điểm màn hình. */
  private arcAt(x: number, y: number) {
    const dx = x - this.cx;
    const dy = this.cy + this.radius - y;
    return {
      along: Math.atan2(dx, dy) * this.radius + this.scroll,
      out: Math.hypot(dx, dy) - this.radius,
    };
  }

  /** Lá trên cùng của quạt tại điểm này; -1 nếu trong dải quạt nhưng trượt lá; null nếu ngoài. */
  private fanHit(x: number, y: number): number | null {
    const { along, out } = this.arcAt(x, y);
    if (Math.abs(out) > this.h / 2 + 14) return null;
    const i = Math.min(
      this.deck.length - 1,
      Math.floor((along + this.w / 2) / this.step),
    );
    if (i < 0 || along - i * this.step > this.w / 2) return -1;
    return i;
  }

  private stackHit(x: number, y: number, pad = 14) {
    return (
      this.deck.length > 0 &&
      Math.abs(x - this.cx) < this.w / 2 + pad &&
      Math.abs(y - this.cy) < this.h / 2 + pad
    );
  }

  /** Vùng "thả vào đây là trả về bộ". */
  private overDeck(x: number, y: number) {
    return this.open
      ? y < this.fanBottom(x) - this.h * 0.2
      : Math.abs(x - this.cx) < this.w * 0.8 && y < this.cy + this.h * 0.55;
  }

  // Kết quả của deckPose, tránh cấp phát mỗi khung hình.
  private tx = 0;
  private ty = 0;
  private tr = 0;
  private tVisible = false;

  private deckPose(b: Body, i: number) {
    const depth = this.deck.length - 1 - i;
    const layers = Math.min(9, Math.ceil(this.deck.length / 9));
    const top = depth < layers;
    const sr = depth ? Math.sin(i * 12.9) * 0.014 : 0;

    // Quạt khép/mở bằng cách co góc trên cung, như khép quạt trong tay. Lá ngoài
    // màn hình chờ sẵn ngay sát mép để không dồn cục khi quạt khép lại.
    const f = this.fold;
    const raw = (b.slot * this.step - this.scroll) / this.radius;
    const near = Math.abs(raw) < this.edge;
    const a = clamp(raw, -this.edge, this.edge) * (1 - f);
    // Các lá giữa quạt nằm chờ trong lòng chồng bài (đã vẽ sẵn) nên lúc xòe không khựng.
    const d = top ? depth : layers / 2;
    const rad = this.radius + b.lift * 22;
    this.tx = this.cx + rad * Math.sin(a) + d * 1.2 * f;
    this.ty = this.cy + this.radius - rad * Math.cos(a) + d * 1.7 * f;
    this.tr = a + sr * f;
    this.tVisible = near || (top && f > 0.002);
  }

  // ---------- Vòng lặp ----------

  private wake() {
    if (this.raf) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (now: number) => {
    const dt = this.last ? Math.min(0.034, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    const fast = this.calm ? 6 : 1;
    let active = this.gestures.size > 0;

    // Gập / xòe
    const closing = [...this.gestures.values()].find((g) => g.mode === "close");
    if (closing) {
      this.fold = clamp((closing.y0 - closing.y) / 240, 0, 0.85);
      this.foldV = 0;
    } else {
      const to = this.open ? 0 : 1;
      this.fold = spring(this.fold, this.foldV, to, 10.5 * fast, dt);
      this.foldV = springV;
      if (Math.abs(this.fold - to) > 0.0005) active = true;
      else if (this.fold !== to) {
        this.fold = to;
        if (to) this.centerFan();
      }
    }

    // Lướt quạt: quán tính + dội mềm ở hai đầu
    const scrolling = [...this.gestures.values()].some(
      (g) => g.mode === "scroll",
    );
    if (!scrolling) {
      const bound = clamp(this.scroll, 0, this.maxScroll);
      if (bound !== this.scroll) {
        this.scroll = spring(this.scroll, this.scrollV, bound, 13 * fast, dt);
        this.scrollV = springV;
        if (Math.abs(this.scroll - bound) < 0.2) this.scroll = bound;
        active = true;
      } else if (Math.abs(this.scrollV) > 6) {
        this.scroll += this.scrollV * dt;
        this.scrollV *= Math.exp(-3 * dt);
        active = true;
      } else this.scrollV = 0;
    }

    // Lá đang cầm
    this.gap = -1;
    for (const g of this.gestures.values())
      if (g.mode === "drag" && g.body) this.dragBody(g.body, g, dt);

    const pressed = new Set<Body>();
    for (const g of this.gestures.values())
      if (g.kind === "fan" && g.mode === "idle" && g.body) pressed.add(g.body);

    let z = Z_DECK;
    for (let i = 0; i < this.deck.length; i++) {
      const b = this.deck[i];
      const slot = i + (this.gap >= 0 && i >= this.gap ? 1.1 : 0);
      if (b.slot !== slot || b.slotV) {
        b.slot = spring(b.slot, b.slotV, slot, 13 * fast, dt);
        b.slotV = springV;
        if (Math.abs(b.slot - slot) < 0.002 && Math.abs(b.slotV) < 0.02) {
          b.slot = slot;
          b.slotV = 0;
        } else active = true;
      }
      const lift = b === this.hover || pressed.has(b) ? 1 : 0;
      if (b.lift !== lift || b.liftV) {
        b.lift = spring(b.lift, b.liftV, lift, 24 * fast, dt);
        b.liftV = springV;
        if (Math.abs(b.lift - lift) < 0.004 && Math.abs(b.liftV) < 0.05) {
          b.lift = lift;
          b.liftV = 0;
        } else active = true;
      }
      const moving = this.settle(b, dt, fast);
      active ||= moving;
      this.deckPose(b, i);
      // Chỉ đánh lại z khi sai thứ tự: bốc một lá không đụng tới các lá còn lại.
      if (b.z <= z) b.z = z + 1;
      z = b.z;
      this.paint(b, this.tx, this.ty, this.tr, this.tVisible || moving);
    }

    for (const b of this.table) {
      if (!b.held && (b.vx || b.vy || b.vr)) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        const k = Math.exp(-FRICTION * dt);
        b.vx *= k;
        b.vy *= k;
        b.vr *= k;
        this.keepInside(b);
        if (Math.hypot(b.vx, b.vy) < 5) b.vx = b.vy = 0;
        if (Math.abs(b.vr) < 0.02) b.vr = 0;
        active = true;
      }
      if (this.settle(b, dt, fast)) active = true;
      this.paint(b, b.x, b.y, b.r, true);
    }

    if (active) this.raf = requestAnimationFrame(this.frame);
    else this.raf = 0;
  };

  /** Kéo độ lệch và tỉ lệ về vị trí nghỉ. Trả về true nếu còn chuyển động. */
  private settle(b: Body, dt: number, fast: number) {
    let moving = false;
    if (b.ox || b.oy || b.or || b.ovx || b.ovy || b.ovr) {
      const w = 11.5 * fast;
      b.ox = spring(b.ox, b.ovx, 0, w, dt);
      b.ovx = springV;
      b.oy = spring(b.oy, b.ovy, 0, w, dt);
      b.ovy = springV;
      b.or = spring(b.or, b.ovr, 0, w, dt);
      b.ovr = springV;
      if (
        Math.abs(b.ox) + Math.abs(b.oy) < 0.15 &&
        Math.abs(b.or) < 0.002 &&
        Math.abs(b.ovx) + Math.abs(b.ovy) < 4
      )
        b.ox = b.oy = b.or = b.ovx = b.ovy = b.ovr = 0;
      else moving = true;
    }
    const s = b.held ? 1.07 : 1;
    if (b.s !== s || b.sv) {
      b.s = spring(b.s, b.sv, s, 20 * fast, dt);
      b.sv = springV;
      if (Math.abs(b.s - s) < 0.0006 && Math.abs(b.sv) < 0.01) {
        b.s = s;
        b.sv = 0;
      } else moving = true;
    }
    return moving;
  }

  private paint(b: Body, x: number, y: number, r: number, visible: boolean) {
    b.px = x + b.ox;
    b.py = y + b.oy;
    b.pr = r + b.or;
    if (visible !== b.visible) {
      b.visible = visible;
      b.el.style.visibility = visible ? "visible" : "hidden";
    }
    if (!visible) return;
    const css = `translate3d(${b.px.toFixed(2)}px,${b.py.toFixed(2)}px,0) rotate(${b.pr.toFixed(4)}rad) scale(${b.s.toFixed(4)})`;
    if (css !== b.css) b.el.style.transform = b.css = css;
    const z = b.held ? Z_HELD : b.z;
    if (z !== b.cssZ) {
      b.cssZ = z;
      b.el.style.zIndex = String(z);
    }
  }

  /** Mép bàn: lá chạm mép thì dội nhẹ lại. */
  private keepInside(b: Body) {
    const mx = this.w * 0.46;
    const my = this.h * 0.46;
    const x = clamp(b.x, mx, this.vw - mx);
    const y = clamp(b.y, my, this.vh - my);
    if (x !== b.x) {
      b.x = x;
      b.vx *= -0.35;
      b.vr *= -0.5;
    }
    if (y !== b.y) {
      b.y = y;
      b.vy *= -0.35;
      b.vr *= -0.5;
    }
  }

  // ---------- Cầm, kéo, thả ----------

  /** Ghi nhớ điểm cầm trong hệ toạ độ của lá, và gộp độ lệch vào vị trí thật. */
  private grab(b: Body, g: Gesture) {
    b.x = b.px;
    b.y = b.py;
    b.r = b.pr;
    b.ox = b.oy = b.or = b.ovx = b.ovy = b.ovr = 0;
    b.vx = b.vy = b.vr = 0;
    const c = Math.cos(b.r);
    const s = Math.sin(b.r);
    // Cầm đúng điểm chạm ban đầu; quãng ngưỡng (vài px) được bù mượt bằng lò xo.
    const dx = g.x0 - b.x;
    const dy = g.y0 - b.y;
    g.gx = dx * c + dy * s;
    g.gy = -dx * s + dy * c;
    g.lx = g.x0;
    g.ly = g.y0;
    b.ox = g.x0 - g.x;
    b.oy = g.y0 - g.y;
  }

  private dragBody(b: Body, g: Gesture, dt: number) {
    const dx = g.x - g.lx;
    const dy = g.y - g.ly;
    g.lx = g.x;
    g.ly = g.y;
    // Cầm lệch tâm thì lá xoay theo hướng kéo, như giấy cọ trên mặt bàn.
    let c = Math.cos(b.r);
    let s = Math.sin(b.r);
    const rx = g.gx * c - g.gy * s;
    const ry = g.gx * s + g.gy * c;
    const inertia = rx * rx + ry * ry + this.h * this.h * 0.32;
    let dr = (rx * dy - ry * dx) / inertia;
    if (dr * b.r > 0) dr *= Math.max(0, 1 - (b.r / MAX_ANGLE) ** 2);
    b.r += dr;
    b.vr = b.vr * 0.7 + (dr / dt) * 0.3;
    c = Math.cos(b.r);
    s = Math.sin(b.r);
    b.x = g.x - (g.gx * c - g.gy * s);
    b.y = g.y - (g.gx * s + g.gy * c);
    // Lá úp đưa lên quạt: các lá trong quạt dạt ra chừa chỗ.
    if (!b.faceUp && this.open && this.overDeck(g.x, g.y))
      this.gap = this.slotAt(b.x, b.y);
  }

  private slotAt(x: number, y: number) {
    const { along } = this.arcAt(x, y);
    return clamp(Math.round(along / this.step), 0, this.deck.length);
  }

  // Giờ của cú chạm lấy ngay từ sự kiện: máy yếu có khi xử lý trễ cả chục mili giây,
  // đo theo giờ xử lý thì cú ném lúc mất đà, lúc văng quá tay.
  private velocity(g: Gesture, end: number) {
    const pts = g.samples.filter((p) => end - p.t < 90);
    if (pts.length < 2) return { vx: 0, vy: 0 };
    const a = pts[0];
    const z = pts[pts.length - 1];
    const dt = Math.max(0.008, (z.t - a.t) / 1000);
    const vx = (z.x - a.x) / dt;
    const vy = (z.y - a.y) / dt;
    const k = Math.min(1, MAX_THROW / Math.max(1, Math.hypot(vx, vy)));
    return { vx: vx * k, vy: vy * k };
  }

  private takeFromDeck(b: Body) {
    this.deck.splice(this.deck.indexOf(b), 1);
    this.table.push(b);
    b.onTable = true;
    b.lift = b.liftV = 0;
    b.x = b.px;
    b.y = b.py;
    b.r = b.pr;
    b.ox = b.oy = b.or = b.ovx = b.ovy = b.ovr = 0;
    b.z = ++this.topZ;
    if (this.hover === b) this.hover = null;
    this.cb.onDraw(b.id);
  }

  private putInDeck(b: Body, at: number) {
    this.table.splice(this.table.indexOf(b), 1);
    this.deck.splice(at, 0, b);
    b.onTable = b.held = b.faceUp = false;
    b.slot = at;
    b.z = 0;
    b.vx = b.vy = b.vr = b.slotV = b.lift = b.liftV = 0;
    this.deckPose(b, at);
    b.ox = b.px - this.tx;
    b.oy = b.py - this.ty;
    b.or = b.pr - this.tr;
  }

  private release(
    b: Body,
    g: Gesture,
    thrown: { vx: number; vy: number } | null,
  ) {
    b.held = false;
    b.z = ++this.topZ;
    const { vx, vy } = thrown ?? { vx: 0, vy: 0 };
    const landX = b.x + vx / FRICTION;
    const landY = b.y + vy / FRICTION;

    const pulledOut = g.pulled && (g.y - g.y0 > 80 || vy > 450);
    if (
      !b.faceUp &&
      !pulledOut &&
      (this.overDeck(g.x, g.y) || (vy < -500 && this.overDeck(landX, landY)))
    ) {
      const at = this.open
        ? this.slotAt(b.x, b.y)
        : randomInt(this.deck.length + 1);
      this.putInDeck(b, at);
      this.cb.onReturn(b.id);
      return;
    }

    b.vx = vx;
    b.vy = vy;
    b.vr = thrown && (vx || vy) ? clamp(b.vr, -5, 5) : 0;
    // Không để lá nằm lọt dưới bộ bài.
    const covered = this.open
      ? landY < this.fanBottom(landX) + this.h * 0.3
      : this.deck.length > 0 &&
        Math.abs(landX - this.cx) < this.w * 0.75 &&
        Math.abs(landY - this.cy) < this.h * 0.8;
    if (covered) {
      const y = this.open
        ? this.fanBottom(landX) + this.h * 0.36
        : this.cy + this.h * 1.02;
      b.oy = b.y - y;
      b.y = y;
      b.vy = 0;
    }
  }

  /** Chạm vào một lá trong quạt: lá tự trượt ra bàn, nằm xộc xệch ở chỗ còn trống. */
  private deal(b: Body) {
    this.takeFromDeck(b);
    const from = { x: b.px, y: b.py, r: b.pr };
    const mx = this.w * 0.62;
    let best = -1;
    let x = this.cx;
    let y = this.vh * 0.7;
    for (let k = 0; k < 14; k++) {
      const qx = mx + Math.random() * (this.vw - mx * 2);
      const top = this.fanBottom(qx) + this.h * 0.5;
      const bottom = Math.max(top + 4, this.vh - this.h * 0.5 - 52);
      const qy = top + Math.random() * (bottom - top);
      let near = Math.abs(qx - from.x) < this.vw * 0.45 ? 1e4 : 9e3;
      for (const o of this.table)
        if (o !== b) near = Math.min(near, Math.hypot(o.x - qx, o.y - qy));
      if (near > best) {
        best = near;
        x = qx;
        y = qy;
      }
    }
    b.x = x;
    b.y = y;
    b.r = (Math.random() - 0.5) * 0.52;
    this.keepInside(b);
    b.ox = from.x - b.x;
    b.oy = from.y - b.y;
    b.or = from.r - b.r;
    b.sv = kick(0.07, 20);
    this.wake();
  }

  // ---------- Pointer ----------

  private setHover(b: Body | null) {
    if (this.hover === b) return;
    this.hover = b;
    this.wake();
  }

  private setOpen(open: boolean) {
    if (this.open === open) return;
    this.open = open;
    if (open) {
      this.centerFan();
      // Quạt xòe ra đẩy những lá nằm phía dưới nó dạt xuống.
      for (const b of this.table) {
        const y = this.fanBottom(b.x) + this.h * 0.36;
        if (b.held || b.y >= y) continue;
        b.oy += b.y - y;
        b.y = y;
      }
    } else this.hover = null;
    this.cb.onFanned(open);
    this.wake();
  }

  private down = (e: PointerEvent) => {
    const target = e.target as Element;
    if (e.button !== 0 || this.busy || target.closest("[data-ui]")) return;
    const x = e.clientX;
    const y = e.clientY;
    const g: Gesture = {
      kind: "card",
      mode: "idle",
      body: null,
      pulled: false,
      touch: e.pointerType !== "mouse",
      x0: x,
      y0: y,
      x,
      y,
      lx: x,
      ly: y,
      gx: 0,
      gy: 0,
      scroll0: this.scroll,
      samples: [{ t: e.timeStamp, x, y }],
    };
    const hit = this.open ? this.fanHit(x, y) : null;
    if (hit !== null) {
      g.kind = "fan";
      g.body = hit >= 0 ? this.deck[hit] : null;
      this.scrollV = 0;
    } else if (!this.open && this.stackHit(x, y)) {
      g.kind = "stack";
    } else {
      const id = target.closest<HTMLElement>("[data-card]")?.dataset.card;
      const b = id ? this.bodies.get(id) : undefined;
      if (!b?.onTable || b.held) return;
      g.body = b;
      b.held = true;
      b.vx = b.vy = b.vr = 0;
      b.el.dataset.held = "";
    }
    this.gestures.set(e.pointerId, g);
    this.wake();
    try {
      this.stage.setPointerCapture(e.pointerId);
    } catch {
      // Ngón tay đã nhấc trước khi kịp bắt: bỏ qua, pointerup vẫn tới.
    }
  };

  private move = (e: PointerEvent) => {
    const g = this.gestures.get(e.pointerId);
    const x = e.clientX;
    const y = e.clientY;
    if (!g) {
      if (e.pointerType !== "mouse") return;
      const i = this.open && !this.busy ? this.fanHit(x, y) : null;
      this.setHover(i !== null && i >= 0 ? this.deck[i] : null);
      return;
    }
    g.x = x;
    g.y = y;
    g.samples.push({ t: e.timeStamp, x, y });
    if (g.samples.length > 12) g.samples.shift();

    const dx = x - g.x0;
    const dy = y - g.y0;
    if (g.mode === "idle" && Math.hypot(dx, dy) > (g.touch ? 8 : 5)) {
      if (g.kind === "stack") {
        // Đang gập: lướt hướng nào cũng mở, và lướt tiếp được luôn.
        this.setOpen(true);
        g.kind = "fan";
        g.mode = "scroll";
        g.x0 = x;
        g.scroll0 = this.scroll;
      } else if (g.kind === "fan") {
        if (Math.abs(dx) > Math.abs(dy) || (!g.body && dy > 0)) {
          g.mode = "scroll";
          g.x0 = x;
          g.scroll0 = this.scroll;
        } else if (dy < 0) g.mode = "close";
        else {
          const b = g.body!;
          this.takeFromDeck(b);
          b.held = true;
          b.el.dataset.held = "";
          g.pulled = true;
          g.mode = "drag";
          this.grab(b, g);
        }
      } else {
        g.mode = "drag";
        this.grab(g.body!, g);
      }
      this.setHover(null);
    }
    if (g.mode === "scroll") {
      const raw = g.scroll0 - (x - g.x0);
      const bound = clamp(raw, 0, this.maxScroll);
      this.scroll = bound + (raw - bound) * 0.35;
    }
    this.wake();
  };

  private up = (e: PointerEvent, commit: boolean) => {
    const g = this.gestures.get(e.pointerId);
    if (!g) return;
    if (commit) {
      g.x = e.clientX;
      g.y = e.clientY;
    }
    const b = g.body;
    if (g.mode === "drag" && b) this.dragBody(b, g, 1 / 60);
    this.gestures.delete(e.pointerId);
    this.gap = -1;
    if (b) delete b.el.dataset.held;

    if (g.kind === "stack") {
      if (commit) this.setOpen(true);
    } else if (g.kind === "fan" && g.mode === "scroll") {
      this.scrollV = commit ? -this.velocity(g, e.timeStamp).vx : 0;
    } else if (g.mode === "close") {
      const { vy } = this.velocity(g, e.timeStamp);
      if (commit && (g.y0 - g.y > CLOSE_PX || vy < -700)) this.setOpen(false);
    } else if (g.mode === "drag" && b) {
      const thrown = commit && !this.calm;
      this.release(b, g, thrown ? this.velocity(g, e.timeStamp) : null);
    } else if (b) {
      if (g.kind === "card") {
        b.held = false;
        b.z = ++this.topZ;
      }
      if (commit) {
        if (g.kind === "fan") this.deal(b);
        else this.tap(b.id);
      }
    }
    this.wake();
  };

  private wheel = (e: WheelEvent) => {
    if (!this.open || this.fanHit(e.clientX, e.clientY) === null) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const px = e.deltaMode === 1 ? d * 18 : d;
    this.scroll = clamp(this.scroll + px, 0, this.maxScroll);
    this.scrollV = 0;
    this.wake();
  };

  // ---------- Dùng từ React ----------

  tap(id: string) {
    const b = this.bodies.get(id);
    if (!b?.onTable || this.busy) return;
    if (b.faceUp) {
      this.cb.onSelect(id);
      return;
    }
    b.faceUp = true;
    b.z = ++this.topZ;
    // Lá nhấc khỏi mặt bàn trong lúc lật.
    b.sv = kick(0.14, 20);
    this.cb.onFlip(id);
    this.wake();
  }

  toggleFan() {
    if (this.busy || !this.deck.length) return;
    this.setOpen(!this.open);
  }

  /** Bốc lá giữa quạt (cho bàn phím). */
  dealOne() {
    if (this.busy || !this.deck.length) return;
    const i = clamp(
      Math.round(this.scroll / this.step),
      0,
      this.deck.length - 1,
    );
    this.deal(this.deck[i]);
  }

  /** Gom hết bài trên bàn, xáo, rồi gọi `done` lúc mọi lá đã úp trong chồng. */
  gather(order: string[], done: () => void) {
    if (this.busy) return false;
    this.busy = true;
    this.gestures.clear();
    this.setOpen(false);
    for (const b of [...this.table].sort((p, q) => p.z - q.z)) {
      delete b.el.dataset.held;
      this.putInDeck(b, this.deck.length);
    }
    this.wake();
    this.later(this.calm ? 60 : 640, () => {
      this.deck = order.map((id) => this.bodies.get(id)!);
      this.deck.forEach((b, i) => {
        b.slot = i;
        b.slotV = b.z = 0;
      });
      this.centerFan();
      done();
      if (!this.calm)
        for (let k = 0; k < 3; k++) this.later(k * 210, () => this.riffle(k));
      this.later(this.calm ? 0 : 720, () => (this.busy = false));
      this.wake();
    });
    return true;
  }

  /** Một nhịp xáo: nửa chồng tách sang trái, nửa sang phải rồi lùa vào nhau. */
  private riffle(k: number) {
    const top = this.deck.slice(-9);
    top.forEach((b, i) => {
      const side = (i + k) % 2 ? 1 : -1;
      b.ovx = side * kick(this.w * (0.34 + 0.03 * i), 11.5);
      b.ovr = side * kick(0.12 + (i % 3) * 0.03, 11.5);
      b.ovy = kick(((i * 5) % 7) - 3, 11.5);
    });
    this.wake();
  }

  private later(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }
}
