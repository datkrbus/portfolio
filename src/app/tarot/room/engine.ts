import {
  AmbientLight,
  Box3,
  Color,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PlaneGeometry,
  Ray,
  Scene,
  Sphere,
  SpotLight,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Draw } from "../draw";
import {
  DECK_IDS,
  getSettings,
  saveSettings,
  TABLES,
  type DeckId,
  type Lang,
  type TableId,
} from "../settings";
import { shuffled } from "../tarot-random";
import { BOOK, Books, SHELF } from "./books";
import { inView, Rig, SPREAD_Z, type View } from "./camera";
import { CARD_H, CardMeshes } from "./cards";
import { Batch } from "./geo";
import { Hand, PILE, STEP, type Body } from "./hand";
import { Mats } from "./mats";
import {
  BELL,
  buildBell,
  buildCabinet,
  buildCandle,
  buildGlobe,
  buildLamp,
  buildShell,
  buildTable,
  CABINET,
  DRAWER,
  glare,
  GLOBE,
  sharedMaterials,
} from "./props";
import { clamp, Spring } from "./spring";

/** Những món đồ trong phòng bấm được. */
export type Spot =
  | "cabinet"
  | "globe"
  | "shelf"
  | "drawer"
  | "bell"
  | `deck:${DeckId}`
  | `book:${DeckId}`
  | `table:${TableId}`;

export type RoomEvents = {
  onDraw(id: string, draw: Draw): void;
  onReturn(id: string): void;
  onFlip(id: string): void;
  /** Chạm lần 2: xem ý nghĩa. */
  onSelect(id: string): void;
  /** Đang đọc trang nào của sách về một bộ bài; -1 là trang tựa. */
  onRead(deck: DeckId, page: number): void;
  onFanned(open: boolean): void;
  /** Mọi lá đã về bộ. */
  onCleared(): void;
  onView(view: View): void;
  /** Khung hình đầu tiên đã sẵn sàng. */
  onReady(): void;
  /** Card đồ hoạ bỏ cuộc: chuyển sang bản phẳng. */
  onLost(): void;
};

type Gesture = {
  kind: "stack" | "fan" | "card" | "room";
  mode: "idle" | "scroll" | "close" | "drag" | "look";
  spot: Spot | null;
  body: Body | null;
  pulled: boolean;
  touch: boolean;
  x0: number;
  y0: number;
  x: number;
  y: number;
  /** Con trỏ ở lần đảo mắt trước. */
  lx: number;
  ly: number;
  lt: number;
  from: Ray;
  ray: Ray;
  /** Hàng (px) đang lướt trên dải bài; NaN: lấy giữa dải. */
  row: number;
  along0: number;
  scroll0: number;
  samples: { t: number; x: number; z: number; a: number; y: number }[];
};

/** Ngón tay trên cuốn sách đang mở. */
type Flick = {
  /** Chạm vào trang trái (-1), trang phải (1) hay ngoài sách (0). */
  side: number;
  x0: number;
  y0: number;
  x: number;
  t: number;
  /** Tốc độ ngang, px mỗi mili giây. */
  v: number;
  dir: number;
  moved: boolean;
};

type Target = {
  id: Spot;
  view: View;
  shape: Box3 | Sphere;
  /** Nơi gắn nhãn chữ. */
  at: Vector3;
};

/** Vuốt lên quá khoảng này (px) thì gom dải bài lại. */
const CLOSE_PX = 60;
const IDLE_FPS = 24;
/** Không ai đụng vào thì sau chừng này nến thôi bập bùng, để đỡ hao pin. */
const SLEEP_MS = 30_000;

const v = new Vector3();
const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) =>
  new Box3(
    new Vector3(x - w / 2, y - h / 2, z - d / 2),
    new Vector3(x + w / 2, y + h / 2, z + d / 2),
  );

export class RoomEngine {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private rig = new Rig();
  private hand: Hand;
  private cards: CardMeshes;
  private books: Books;
  private mats: Mats;
  private cabinet: ReturnType<typeof buildCabinet>;
  private globe: ReturnType<typeof buildGlobe>;
  private desk: ReturnType<typeof buildTable>;
  private bell: ReturnType<typeof buildBell>;
  private candle: ReturnType<typeof buildCandle>;
  private dim: Mesh<PlaneGeometry, MeshBasicMaterial>;

  private doors = new Spring();
  private drawer = new Spring();
  private spin: Spring;
  private ring = new Spring();
  private shade = new Spring();
  private lids: Record<DeckId, Spring>;
  private lidOpen: Record<DeckId, boolean>;
  private targets: Target[] = [];
  private labels = new Map<string, HTMLElement>();
  /** Tình trạng các nhãn ở lần đặt chỗ gần nhất. */
  private placed = "";
  private sizes = new Map<
    HTMLElement,
    { text: string; w: number; h: number }
  >();
  private hover: Spot | null = null;
  /** Món đồ đang nhúc nhích để chào người mới vào. */
  private wave: Spot | null = null;
  /** Đến lúc này thì các nhãn chỉ dẫn tắt đi. */
  private hintUntil = 0;
  private focused: string | null = null;
  /** Người xem đã biết chạm vào bộ bài. */
  private known = false;

  private gestures = new Map<number, Gesture>();
  private flick: Flick | null = null;
  private w = 1;
  private h = 1;
  private left = 0;
  private topPx = 0;
  private ratio: number;
  private raf = 0;
  private nap: ReturnType<typeof setTimeout> | undefined;
  private last = 0;
  private clock = 0;
  private touched = 0;
  private busy = false;
  /** Khung hình vừa rồi có thứ gì đang chuyển động, không kể ngọn nến. */
  private moving = false;
  private lang: Lang;
  private deck: DeckId;
  private table: TableId;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private abort = new AbortController();
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Đo độ mượt để tự hạ độ nét trên máy yếu.
  private pace = {
    gaps: [] as number[],
    work: 0,
    before: 0,
    done: false,
    good: false,
  };
  private dead = false;
  /** Shader đã dịch xong; vẽ sớm hơn thì cả trang phải đứng chờ. */
  private live = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private overlay: HTMLElement,
    order: string[],
    private on: RoomEvents,
  ) {
    const s = getSettings();
    this.lang = s.lang;
    this.deck = s.deck;
    this.table = s.table;
    this.ratio = Math.min(devicePixelRatio || 1, 2);
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    const r = this.renderer;
    // Đọc nhật ký lỗi shader bắt cả trang đứng chờ card đồ hoạ, chỉ cần khi viết mã.
    r.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    r.toneMapping = NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    r.shadowMap.needsUpdate = true;

    const { scene } = this;
    scene.background = new Color("#0c0806");
    const m = sharedMaterials();
    const still = new Batch();
    scene.add(buildShell(m, still), buildLamp(m));
    this.desk = buildTable(m, still);
    this.cabinet = buildCabinet(m, still);
    this.globe = buildGlobe(m, still);
    this.bell = buildBell(m, still);
    this.candle = buildCandle(m, still);
    // Bao quanh người xem nên lúc nào cũng thấy một phần: khỏi xét khuất tầm nhìn.
    still.into(scene, { cull: false });
    this.mats = new Mats(s.table, this.desk.top, () => this.wake());
    scene.add(
      this.desk.group,
      this.cabinet.group,
      this.globe.group,
      this.bell.group,
      this.candle.group,
      this.mats.group,
    );
    for (const b of this.cabinet.boxes) b.repaint(this.lang);
    this.spin = new Spring(this.globe.angle(this.lang));
    this.lidOpen = { rws: false, marseille: false, office: false };
    this.lidOpen[this.deck] = true;
    this.lids = {
      rws: new Spring(+this.lidOpen.rws),
      marseille: new Spring(+this.lidOpen.marseille),
      office: new Spring(+this.lidOpen.office),
    };

    scene.add(new HemisphereLight("#aab2dc", "#7a5136", 2.1));
    scene.add(new AmbientLight("#ffd9b0", 0.12));
    const lamp = new SpotLight("#ffe3c0", 3.3, 0, 0.98, 0.75, 0);
    lamp.position.set(0, 8.4, -0.8);
    lamp.target.position.set(0, 0, -0.8);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.camera.near = 2;
    lamp.shadow.camera.far = 20;
    lamp.shadow.bias = -0.0006;
    lamp.shadow.radius = 4;
    scene.add(lamp, lamp.target);

    this.cards = new CardMeshes(order.length, s.deck, s.lang, () =>
      this.wake(),
    );
    this.books = new Books(
      r,
      m.paint,
      s.lang,
      (deck) => this.cards.back(deck).image as HTMLCanvasElement,
      () => this.wake(),
    );
    this.cards.onBack = (deck) => this.books.plateReady(deck);
    scene.add(this.cards.group, this.books.group);
    this.hand = new Hand(
      order,
      this.cards,
      s.deck,
      {
        onDraw: (id, d) => on.onDraw(id, d),
        onReturn: (id) => on.onReturn(id),
        onFlip: (id) => on.onFlip(id),
        onFanned: (open) => {
          this.known = true;
          on.onFanned(open);
        },
      },
      this.calm,
    );

    this.dim = new Mesh(
      new PlaneGeometry(1, 1),
      glare("#070410", { opacity: 0, depthWrite: false }),
    );
    this.dim.renderOrder = 20;
    this.dim.visible = false;
    this.dim.frustumCulled = false;
    scene.add(this.dim);

    this.targets = this.buildTargets();
    this.collectLabels();
    this.listen();
    this.resize();
    if (!this.calm) {
      this.rig.sitDown();
      this.hand.drop();
    }
    this.applyProps();
    this.start();
  }

  private async start() {
    // Dịch shader rồi vẽ nháp một khung có đủ mọi thứ (mặt bài, khăn, lớp tối)
    // trong lúc màn hình còn che, để cú chạm đầu tiên không bị khựng.
    const hide = [
      await this.cards.warm(),
      this.mats.warm(this.mats.map(this.table)),
    ];
    this.books.warm();
    this.dim.visible = true;
    await this.renderer
      .compileAsync(this.scene, this.rig.camera)
      .catch(() => {});
    if (this.dead) return;
    this.renderer.render(this.scene, this.rig.camera);
    for (const f of hide) f();
    this.dim.visible = false;
    this.live = true;
    this.touched = performance.now();
    this.wake();
    this.on.onReady();
    this.later(this.calm ? 300 : 1700, () => this.greet());
    this.later(2600, () => this.prepare());
  }

  dispose() {
    this.dead = true;
    this.abort.abort();
    cancelAnimationFrame(this.raf);
    clearTimeout(this.nap);
    this.timers.forEach(clearTimeout);
    this.cards.dispose();
    this.books.dispose();
    this.renderer.dispose();
  }

  // ---------- Đồ vật bấm được ----------

  private buildTargets(): Target[] {
    const { z } = CABINET;
    const t: Target[] = [
      {
        id: "globe",
        view: "table",
        shape: new Sphere(new Vector3(GLOBE.x, 2.12, z + 0.15), 1.05),
        at: new Vector3(GLOBE.x, 1.12, z + 1.1),
      },
      {
        id: "cabinet",
        view: "table",
        shape: box(0, -1.4, z, 7.2, 7.2, 2),
        at: new Vector3(0, 0.62, z + 1.1),
      },
      {
        id: "shelf",
        view: "table",
        shape: box(SHELF.x, -1.6, SHELF.z - 0.2, 6, 12, 1.7),
        at: new Vector3(SHELF.x, SHELF.y - 0.16, SHELF.z + 0.5),
      },
      {
        id: "bell",
        view: "table",
        shape: new Sphere(new Vector3(BELL.x, 0.3, BELL.z), 0.68),
        at: new Vector3(BELL.x, 0.98, BELL.z),
      },
      {
        id: "drawer",
        view: "table",
        shape: box(0, -0.8, DRAWER.z, DRAWER.w, 1.8, 0.7),
        at: new Vector3(0, -0.34, DRAWER.z + 0.2),
      },
    ];
    for (const b of this.cabinet.boxes)
      t.push({
        id: `deck:${b.id}`,
        view: "cabinet",
        shape: box(b.x, CABINET.shelf + 1, b.z, 1.6, 2.4, 0.9),
        at: new Vector3(b.x, CABINET.shelf - 0.12, b.z + 0.5),
      });
    DECK_IDS.forEach((id, i) => {
      const x = SHELF.x + (i - 1) * SHELF.gap;
      const y = SHELF.y + BOOK.h / 2;
      t.push({
        id: `book:${id}`,
        view: "shelf",
        shape: box(x, y, SHELF.z + 0.2, SHELF.gap, 1.95, 0.7),
        at: new Vector3(x, SHELF.y - 0.12, SHELF.z + 0.5),
      });
    });
    const tray = new Vector3(0, DRAWER.y, DRAWER.z + DRAWER.out);
    for (const { id, mesh } of this.desk.drawer.swatches) {
      const c = tray.clone().add(mesh.position);
      t.push({
        id: `table:${id}`,
        view: "drawer",
        shape: box(c.x, c.y, c.z, 1.86, 0.4, 1.22),
        at: c.clone().add(new Vector3(0, 0.1, 0.36)),
      });
    }
    return t;
  }

  private collectLabels() {
    this.labels.clear();
    for (const el of this.overlay.querySelectorAll<HTMLElement>("[data-spot]"))
      this.labels.set(el.dataset.spot!, el);
  }

  private spotAt(ray: Ray): { id: Spot; t: number } | null {
    let best: { id: Spot; t: number } | null = null;
    for (const { id, view, shape } of this.targets) {
      if (view !== this.rig.view) continue;
      const hit =
        shape instanceof Box3
          ? ray.intersectBox(shape, v)
          : ray.intersectSphere(shape, v);
      if (!hit) continue;
      const t = hit.distanceTo(ray.origin);
      if (!best || t < best.t) best = { id, t };
    }
    return best;
  }

  /** Bàn phím dừng ở một món đồ: nó nhúc nhích như khi được rê chuột tới. */
  focusSpot(id: Spot | null) {
    if (id) this.rig.center();
    this.setHover(id, null);
  }

  /** Bấm vào một món đồ; bàn phím cũng gọi hàm này. */
  activate(id: Spot) {
    if (this.busy) return;
    this.touched = performance.now();
    if (id === "cabinet" || id === "shelf" || id === "drawer") this.go(id);
    else if (id === "globe") this.turnGlobe();
    else if (id === "bell") this.shuffle();
    else if (id.startsWith("deck:")) this.chooseDeck(id.slice(5) as DeckId);
    else if (id.startsWith("book:")) {
      const deck = id.slice(5) as DeckId;
      this.books.open(deck);
      this.setHover(null, null);
      this.on.onRead(deck, -1);
    } else {
      const table = id.slice(6) as TableId;
      this.table = table;
      saveSettings({ table });
      this.mats.set(table, this.calm);
    }
    this.wake();
  }

  go(view: View) {
    if (this.rig.view === view) return;
    if (view !== "table") this.hand.setOpen(false);
    this.rig.go(view);
    if (view === "drawer") this.prepare();
    if (this.calm) this.rig.jump();
    this.hover = null;
    this.hintUntil = 0;
    this.on.onView(view);
    this.wake();
  }

  /** Về lại bàn từ tủ bài, kệ sách hay ngăn kéo. */
  back = () => this.go("table");

  private turnGlobe() {
    const lang: Lang = this.lang === "vi" ? "en" : "vi";
    this.lang = lang;
    // Quay thêm trọn một vòng rồi dừng ở nơi nói thứ tiếng mới.
    const goal = this.globe.angle(lang);
    const full = Math.PI * 2;
    this.spin.x = goal - full - ((((goal - this.spin.x) % full) + full) % full);
    this.globeGoal = goal;
    saveSettings({ lang });
    this.later(this.calm ? 0 : 260, () => {
      this.cards.setLang(lang);
      this.books.setLang(lang);
      for (const b of this.cabinet.boxes) b.repaint(lang);
    });
  }
  private globeGoal = NaN;

  /** Rung chuông: gom hết bài và xáo lại. */
  shuffle() {
    if (this.busy || this.rig.view !== "table") return;
    this.busy = true;
    this.gestures.clear();
    this.ring.kick(1, 26);
    this.rig.center();
    const had = this.hand.table.length > 0 || this.hand.open;
    const finish = this.hand.gather(
      shuffled([...this.hand.bodies.keys()]),
      () => this.on.onCleared(),
      () => (this.busy = false),
    );
    this.later(this.calm ? 60 : had ? 760 : 160, () => {
      finish();
      this.wake();
    });
    this.wake();
  }

  /** Bài trên bàn chui vào hộp cũ, bộ mới từ hộp của nó bay ra. */
  private chooseDeck(id: DeckId) {
    if (id === this.deck) {
      this.back();
      return;
    }
    const order = shuffled([...this.hand.bodies.keys()]);
    const old = this.deck;
    this.deck = id;
    if (this.calm) {
      this.hand.replace(id, order);
      this.lidOpen[old] = false;
      this.lidOpen[id] = true;
      this.on.onCleared();
      saveSettings({ deck: id });
      this.go("table");
      return;
    }
    this.busy = true;
    const inside = (d: DeckId) => {
      const b = this.cabinet.boxes.find((x) => x.id === d)!;
      return new Vector3(b.x, CABINET.shelf + 0.08 + CARD_H / 2, b.z);
    };
    this.hand.packInto(inside(old), () => {
      this.on.onCleared();
      this.lidOpen[old] = false;
      this.lidOpen[id] = true;
      saveSettings({ deck: id });
      this.later(420, () => {
        this.hand.unpackFrom(inside(id), id, order, () => {
          this.hand.shuffle(() => (this.busy = false));
        });
        this.later(500, () => this.go("table"));
        this.wake();
      });
    });
  }

  /**
   * Vẽ sẵn các tấm khăn và lưng bài của những bộ khác, mỗi lượt một việc cho khỏi
   * khựng: vào lúc rảnh tay, hoặc làm ngay nếu ngăn kéo đã được kéo ra.
   */
  private prepare() {
    const now = this.rig.view === "drawer";
    const quiet =
      now || (!this.moving && performance.now() - this.touched > 500);
    if (quiet && this.chores.next().done) return;
    this.later(now ? 24 : quiet ? 50 : 200, () => this.prepare());
  }

  private *paintAhead() {
    // Hàng mẫu ngoài cùng của ngăn kéo lộ ra trước nên vẽ trước.
    for (const id of [...TABLES].reverse()) {
      yield* this.mats.paint(id);
      const map = this.mats.map(id);
      this.renderer.initTexture(map);
      this.desk.drawer.paint(id, map);
      this.wake();
      yield;
    }
    for (const id of DECK_IDS) {
      this.renderer.initTexture(this.cards.back(id));
      yield;
    }
  }
  private chores = this.paintAhead();

  // ---------- Nhãn chỉ dẫn ----------

  /** Lần lượt từng món đồ nhúc nhích một cái, kèm nhãn, cho biết là bấm được. */
  private greet() {
    this.hint(6500);
    if (this.calm) return;
    const order: Spot[] = ["cabinet", "globe", "shelf", "bell", "drawer"];
    [...order, null].forEach((id, i) =>
      this.later(500 + i * 380, () => {
        this.wave = id;
        this.wake();
      }),
    );
  }

  /** Cho nhãn của mọi món đồ hiện lên một lúc. */
  private hint(ms: number) {
    this.hintUntil = performance.now() + ms;
    this.later(ms + 30, () => this.wake());
    this.wake();
  }

  private placeLabels(turned: boolean) {
    const { view } = this.rig;
    const all = performance.now() < this.hintUntil && !this.hand.picked;
    if (this.focused) this.placeFocus(this.focused);
    // Mắt không đổi hướng và không nhãn nào bật tắt thì khỏi tính lại.
    const { reading } = this.books;
    const now = `${view} ${all} ${this.busy} ${reading} ${this.known} ${this.hover} ${this.lang} ${this.w} ${this.h}`;
    if (!turned && now === this.placed) return;
    this.placed = now;
    const taken: DOMRectReadOnly[] = [];
    for (const { id, view: where, at } of this.targets) {
      const el = this.labels.get(id);
      if (!el) continue;
      const here = where === view && !this.busy && !reading;
      const on = here && (view !== "table" || all || this.hover === id);
      if (on !== (el.dataset.on === "")) el.toggleAttribute("data-on", on);
      if (here) this.pin(el, v.copy(at), taken);
    }
    const pile = this.labels.get("pile");
    if (pile) {
      // Chỉ mời chạm vào bộ bài khi chưa ai chạm.
      const on = all && !this.known && view === "table";
      pile.toggleAttribute("data-on", on);
      if (on) this.pin(pile, v.set(PILE.x, 0.1, PILE.z + 1.25), taken);
    }
  }

  private size(el: HTMLElement) {
    const text = `${el.textContent}${el.dataset.off}`;
    let s = this.sizes.get(el);
    if (s?.text !== text) {
      s = { text, w: el.offsetWidth, h: el.offsetHeight };
      if (s.w) this.sizes.set(el, s);
    }
    return s!;
  }

  /** Đặt nhãn vào chỗ điểm `at` hiện trên màn hình: không tràn mép, không đè nhau. */
  private pin(el: HTMLElement, at: Vector3, taken: DOMRectReadOnly[]) {
    at.project(this.rig.camera);
    // Món đồ ở ngoài màn hình: nhãn nép vào mép và chỉ về phía nó.
    const off = at.x > 1 ? "right" : at.x < -1 ? "left" : "";
    if (el.dataset.off !== off) el.dataset.off = off;
    const { w, h } = this.size(el);
    const x = clamp(((at.x + 1) / 2) * this.w, w / 2 + 6, this.w - w / 2 - 6);
    let y = clamp(((1 - at.y) / 2) * this.h, h / 2 + 6, this.h - h / 2 - 6);
    for (const r of taken)
      if (
        Math.abs(x - (r.left + r.right) / 2) < (w + r.width) / 2 + 4 &&
        Math.abs(y - (r.top + r.bottom) / 2) < (h + r.height) / 2 + 4
      )
        y = r.bottom + h / 2 + 5;
    taken.push(new DOMRectReadOnly(x - w / 2, y - h / 2, w, h));
    const css = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (el.style.transform !== css) el.style.transform = css;
  }

  /** Bàn phím đang đứng ở lá này: đặt khung nhấn đúng chỗ lá bài trên màn hình. */
  focusCard(id: string | null) {
    this.focused = id;
    const b = id ? this.hand.bodies.get(id) : null;
    this.hand.hover = b ?? null;
    this.wake();
  }

  private placeFocus(id: string) {
    const el = this.overlay.querySelector<HTMLElement>(`[data-key="${id}"]`);
    const b = this.hand.bodies.get(id);
    if (!el || !b) return;
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [sx, sy] of [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ]) {
      v.set(sx, sy * CARD_H, 0)
        .applyQuaternion(b.q)
        .add(b.pos);
      v.project(this.rig.camera);
      const x = ((v.x + 1) / 2) * this.w;
      const y = ((1 - v.y) / 2) * this.h;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    el.style.transform = `translate(${x0 - 4}px,${y0 - 4}px)`;
    el.style.width = `${x1 - x0 + 8}px`;
    el.style.height = `${y1 - y0 + 8}px`;
  }

  // ---------- Vòng lặp ----------

  private wake() {
    clearTimeout(this.nap);
    this.nap = undefined;
    if (this.raf || this.dead || !this.live) return;
    this.raf = requestAnimationFrame(this.frame);
  }

  private later(ms: number, fn: () => void) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  private resize = () => {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.w = r.width;
    this.h = r.height;
    this.left = r.left;
    this.topPx = r.top;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(this.w, this.h, false);
    this.rig.resize(this.w, this.h);
    this.sizes.clear();
    this.hand.layout((c, lowered) => this.rig.home(c, lowered));
    this.placeShow();
    this.wake();
  };

  /**
   * Chỗ một vật rộng `w` cao `h` đứng khi xem: phía trên tờ chữ, hoặc bên trái nó.
   * `fill`: phần bề ngang còn trống mà nó được chiếm.
   */
  private slot(w: number, h: number, fill: number) {
    const c = this.rig.camera;
    const t = 2 * Math.tan((c.fov * Math.PI) / 360);
    const tall = this.h >= this.w;
    const panel = tall ? 0 : Math.min(440, this.w * 0.46) / this.w;
    const wide = (1 - panel) * fill * c.aspect * t;
    return {
      x: -panel,
      y: tall ? 0.49 : 0,
      depth: Math.max(h / ((tall ? 0.46 : 0.8) * t), w / wide),
    };
  }

  private placeShow() {
    Object.assign(this.hand.show, this.slot(1, CARD_H, 0.8));
  }

  // Hai trang mở khum về phía mắt nên trông cao hơn khổ sách một chút.
  private bookSlot = () => this.slot(BOOK.w * 2, BOOK.h * 1.12, 0.82);

  private frame = (now: number) => {
    const begun = performance.now();
    this.raf = 0;
    const gap = this.last ? (now - this.last) / 1000 : 1 / 60;
    const dt = clamp(gap, 0.001, 0.034);
    this.last = now;
    this.clock += dt;
    const fast = this.calm ? 6 : 1;

    let active = this.gestures.size > 0 || this.busy;
    let folding: number | null = null;
    for (const g of this.gestures.values()) {
      if (g.mode === "close") folding = clamp((g.y0 - g.y) / 240, 0, 0.85);
      if (g.mode === "look") {
        this.rig.look(g.x - g.lx, g.y - g.ly, (now - g.lt) / 1000);
        g.lx = g.x;
        g.ly = g.y;
        g.lt = now;
      }
    }
    // Trải bài ra thì cúi xuống nhìn, gom lại thì ngồi thẳng lên.
    this.rig.lower(this.hand.open ? 1 - (folding ?? 0) : 0);
    const turned = this.rig.step(dt, fast);
    active = turned || active;
    // Mắt đang di chuyển thì thứ nằm dưới ngón tay cũng đổi theo.
    if (turned) for (const g of this.gestures.values()) this.follow(g);
    active = this.stepProps(dt, fast) || active;
    active = this.stepBooks(dt, fast) || active;
    active = this.coastFan(dt, fast) || active;
    active = this.hand.step(dt, this.rig.camera, folding) || active;
    this.hand.draw();
    active = this.cards.refresh() || active;
    active = this.fade(dt, fast) || active;
    this.candle.flicker(this.calm ? 0 : this.clock);
    this.placeLabels(turned);
    this.renderer.render(this.scene, this.rig.camera);

    this.moving = active;
    if (active) {
      this.measure(gap, (performance.now() - begun) / 1000);
      this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.pace.gaps.length = this.pace.work = 0;
    // Lúc nghỉ chỉ còn ngọn nến: vẽ thưa hơn, rồi dừng hẳn.
    if (this.calm || performance.now() - this.touched > SLEEP_MS) {
      this.last = 0;
      return;
    }
    this.nap = setTimeout(() => {
      this.nap = undefined;
      this.last = 0;
      this.wake();
      this.clock += 1 / IDLE_FPS;
    }, 1000 / IDLE_FPS);
  };

  /**
   * Card đồ hoạ không theo kịp thì giảm số điểm ảnh; giảm mà không nhanh hơn thì
   * trả lại. Chậm vì CPU thì giảm cũng vô ích, nên cứ để nguyên cho nét.
   */
  private measure(gap: number, work: number) {
    const p = this.pace;
    if (p.done || gap > 0.2) return;
    p.work += work;
    if (p.gaps.push(gap) < 45) return;
    // Bỏ vài khung chậm nhất: một cú khựng lẻ không có nghĩa là máy yếu.
    const usual = p.gaps.sort((a, b) => a - b).slice(0, 40);
    const mean = usual.reduce((a, b) => a + b) / usual.length;
    const cpu = p.work / 45 / mean;
    p.gaps.length = p.work = 0;
    if (p.before) {
      if (mean > p.before * 0.88) {
        this.ratio = Math.min(this.ratio / 0.75, devicePixelRatio || 1, 2);
        p.done = true;
        this.renderer.setPixelRatio(this.ratio);
        return;
      }
      p.before = 0;
    }
    // Dưới chừng 0,75 triệu điểm ảnh thì bắt đầu nhoè thấy rõ: không xuống nữa.
    const floor = Math.max(0.6, Math.sqrt(750_000 / (this.w * this.h)));
    const slow = mean >= 0.0215;
    // Đang chạy tốt mà chậm đi một nhịp thì chờ xem nhịp kế, kẻo giảm nét oan.
    const wait = p.good;
    p.good = !slow;
    if (!slow || wait || cpu > 0.45 || this.ratio <= floor) return;
    p.before = mean;
    this.ratio = Math.max(floor, this.ratio * 0.75);
    this.renderer.setPixelRatio(this.ratio);
  }

  private stepProps(dt: number, fast: number) {
    const { view } = this.rig;
    const inCabinet = view === "cabinet";
    let static_ = true;
    const peek = (id: Spot) =>
      view === "table" && (this.hover === id || this.wave === id) ? 1 : 0;
    if (
      this.doors.step(
        inCabinet ? 1 : peek("cabinet") * 0.1,
        (inCabinet ? 4.6 : 7) * fast,
        dt,
        1e-3,
      )
    )
      static_ = false;
    if (
      this.drawer.step(
        view === "drawer" ? 1 : peek("drawer") * 0.07,
        6 * fast,
        dt,
        1e-3,
      )
    )
      static_ = false;
    for (const id of DECK_IDS)
      if (this.lids[id].step(+this.lidOpen[id], 9 * fast, dt, 2e-3))
        static_ = false;
    const goal = Number.isNaN(this.globeGoal)
      ? this.globe.angle(this.lang)
      : this.globeGoal;
    if (this.spin.step(goal + peek("globe") * 0.25, 2.6 * fast, dt, 1e-3))
      static_ = false;
    const rung = this.ring.step(peek("bell") * 0.12, 26, dt, 1e-3);
    if (!static_ || rung) this.applyProps();
    const rolling = this.mats.step(dt);
    this.hand.bump = this.mats.front;
    return !static_ || rung || rolling;
  }

  private stepBooks(dt: number, fast: number) {
    const near = this.rig.view === "shelf";
    const all = !near && (this.hover === "shelf" || this.wave === "shelf");
    return this.books.step(
      dt,
      fast,
      this.rig.camera,
      this.bookSlot(),
      (id) => all || (near && this.hover === `book:${id}`),
    );
  }

  private applyProps() {
    this.cabinet.setDoors(this.doors.x);
    this.cabinet.light.intensity = 9 + this.doors.x * 7;
    this.desk.drawer.set(this.drawer.x);
    for (const b of this.cabinet.boxes)
      b.lid.rotation.x = -this.lids[b.id].x * 1.9;
    this.globe.set(this.spin.x);
    const k = this.ring.x;
    this.bell.knob.position.y = -0.06 * clamp(k, 0, 1);
    this.bell.dome.rotation.z = Math.sin(k * 9) * 0.06 * k;
    this.renderer.shadowMap.needsUpdate = true;
  }

  private fade(dt: number, fast: number) {
    const { reading, depth: page } = this.books;
    const on = this.hand.picked || reading ? 0.66 : 0;
    const moving = this.shade.step(on, 9 * fast, dt, 2e-3);
    const { dim } = this;
    dim.visible = this.shade.x > 0.003;
    if (!dim.visible) return moving;
    const c = this.rig.camera;
    const depth =
      this.rig.view === "shelf" ? page + 0.7 : this.hand.show.depth + 0.9;
    inView(c, 0, 0, depth, dim.position);
    dim.quaternion.copy(c.quaternion);
    const t = Math.tan((c.fov * Math.PI) / 360) * depth * 2.1;
    dim.scale.set(t * c.aspect, t, 1);
    dim.material.opacity = this.shade.x;
    return moving;
  }

  /** Dải bài trôi theo quán tính và dội mềm ở hai đầu. */
  private coastFan(dt: number, fast: number) {
    const { hand } = this;
    for (const g of this.gestures.values())
      if (g.mode === "scroll") return true;
    const bound = clamp(hand.scroll, 0, hand.maxScroll);
    if (bound !== hand.scroll) {
      const s = new Spring(hand.scroll);
      s.v = hand.scrollV;
      s.step(bound, 13 * fast, dt, 1e-3);
      hand.scroll = s.x;
      hand.scrollV = s.v;
      return true;
    }
    if (Math.abs(hand.scrollV) > 0.05) {
      hand.scroll += hand.scrollV * dt;
      hand.scrollV *= Math.exp(-3 * dt);
      return true;
    }
    hand.scrollV = 0;
    return false;
  }

  // ---------- Pointer ----------

  private listen() {
    const { signal } = this.abort;
    const c = this.canvas;
    c.addEventListener("pointerdown", (e) => this.down(e), { signal });
    c.addEventListener("pointermove", this.move, { signal });
    c.addEventListener("pointerup", (e) => this.up(e, true), { signal });
    c.addEventListener("pointercancel", (e) => this.up(e, false), { signal });
    c.addEventListener("pointerleave", () => this.setHover(null, null), {
      signal,
    });
    c.addEventListener("wheel", this.wheel, { signal, passive: false });
    c.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
    // Chạm vào nhãn cũng như chạm vào chính món đồ của nó, kể cả khi lướt từ đó.
    for (const [id, el] of this.labels) {
      const spot = id === "pile" ? null : (id as Spot);
      el.addEventListener("pointerdown", (e) => this.down(e, id), { signal });
      el.addEventListener("pointerenter", () => this.setHover(spot, null), {
        signal,
      });
      el.addEventListener("pointerleave", () => this.setHover(null, null), {
        signal,
      });
    }
    // Chặn cú click giả sau khi chạm, không thì nó rơi trúng thứ vừa hiện ra.
    for (const el of [c, ...this.labels.values()])
      el.addEventListener(
        "touchend",
        (e) => e.cancelable && e.preventDefault(),
        { signal, passive: false },
      );
    window.addEventListener("resize", this.resize, { signal });
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape" || this.books.reading) return;
        if (this.rig.view !== "table") this.back();
      },
      { signal },
    );
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) return;
        this.last = 0;
        this.wake();
      },
      { signal },
    );
    c.addEventListener(
      "webglcontextlost",
      () =>
        this.later(
          4000,
          () => this.renderer.getContext().isContextLost() && this.on.onLost(),
        ),
      { signal },
    );
    c.addEventListener(
      "webglcontextrestored",
      () => {
        this.renderer.shadowMap.needsUpdate = true;
        this.wake();
      },
      { signal },
    );
  }

  private cast(x: number, y: number, ray: Ray) {
    const c = this.rig.camera;
    ray.origin.setFromMatrixPosition(c.matrixWorld);
    ray.direction
      .set(
        ((x - this.left) / this.w) * 2 - 1,
        1 - ((y - this.topPx) / this.h) * 2,
        0.5,
      )
      .unproject(c)
      .sub(ray.origin)
      .normalize();
    return ray;
  }

  /** Ngón tay ở cột `x` đang chỉ vào đâu dọc theo dải bài. */
  private alongAt(x: number, row: number) {
    const { hand } = this;
    if (Number.isNaN(row)) {
      v.set(0, 0, SPREAD_Z).project(this.rig.camera);
      row = this.topPx + ((1 - v.y) / 2) * this.h;
    }
    return hand.onArc(this.cast(x, row, this.rowRay)).along - hand.scroll;
  }
  private rowRay = new Ray();

  /** Cập nhật thứ đang cầm hay đang lướt theo chỗ ngón tay hiện tại. */
  private follow(g: Gesture) {
    this.cast(g.x, g.y, g.ray);
    if (g.mode !== "scroll") return;
    const { hand } = this;
    const raw = g.scroll0 - (this.alongAt(g.x, g.row) - g.along0);
    const bound = clamp(raw, 0, hand.maxScroll);
    hand.scroll = bound + (raw - bound) * 0.35;
  }

  // Giờ của cú chạm lấy ngay từ sự kiện: máy yếu có khi xử lý trễ cả chục mili giây,
  // đo theo giờ xử lý thì cú ném lúc mất đà, lúc văng quá tay.
  private sample(g: Gesture, t: number) {
    const { ray } = g;
    const far = (0.8 - ray.origin.y) / ray.direction.y;
    const ok = far > 0 && far < 30;
    g.samples.push({
      t,
      x: ok ? ray.origin.x + ray.direction.x * far : 0,
      z: ok ? ray.origin.z + ray.direction.z * far : NaN,
      a: this.alongAt(g.x, g.row),
      y: g.y,
    });
    if (g.samples.length > 12) g.samples.shift();
  }

  private velocity(g: Gesture, end: number) {
    const pts = g.samples.filter((p) => end - p.t < 90 && !Number.isNaN(p.z));
    if (pts.length < 2) return { x: 0, z: 0, a: 0, y: 0 };
    const a = pts[0];
    const b = pts[pts.length - 1];
    const dt = Math.max(0.008, (b.t - a.t) / 1000);
    return {
      x: (b.x - a.x) / dt,
      z: (b.z - a.z) / dt,
      a: (b.a - a.a) / dt,
      y: (b.y - a.y) / dt,
    };
  }

  private setHover(spot: Spot | null, body: Body | null) {
    if (this.hover === spot && this.hand.hover === body) return;
    this.hover = spot;
    if (!this.focused) this.hand.hover = body;
    this.canvas.style.cursor = body ? "grab" : spot ? "pointer" : "";
    this.touched = performance.now();
    this.wake();
  }

  /** Thứ gần mắt nhất dưới con trỏ. */
  private probe(ray: Ray) {
    const { hand } = this;
    if (this.rig.view !== "table")
      return { kind: "room", body: null, spot: this.spotAt(ray)?.id } as const;
    if (hand.open) {
      const i = hand.fanHit(ray);
      if (i !== null)
        return { kind: "fan", body: i >= 0 ? hand.deck[i] : null } as const;
    }
    const card = hand.cardHit(ray);
    const spot = this.spotAt(ray);
    const pile = hand.open ? Infinity : hand.pileHit(ray);
    const near = Math.min(card?.t ?? Infinity, spot?.t ?? Infinity, pile);
    if (near === Infinity) return { kind: "room", body: null } as const;
    if (card && near === card.t)
      return { kind: "card", body: card.body } as const;
    if (near === pile) return { kind: "stack", body: null } as const;
    return { kind: "room", body: null, spot: spot!.id } as const;
  }

  private down = (e: PointerEvent, label?: string) => {
    this.touched = performance.now();
    if (e.button !== 0 || this.busy || this.hand.picked || this.books.reading)
      return;
    const x = e.clientX;
    const y = e.clientY;
    const ray = this.cast(x, y, new Ray());
    const hit = !label
      ? this.probe(ray)
      : label === "pile"
        ? ({ kind: "stack", body: null } as const)
        : ({ kind: "room", body: null, spot: label as Spot } as const);
    if (hit.body?.held) return;
    const g: Gesture = {
      kind: hit.kind,
      mode: "idle",
      spot: ("spot" in hit && hit.spot) || null,
      body: hit.body,
      pulled: false,
      touch: e.pointerType !== "mouse",
      x0: x,
      y0: y,
      x,
      y,
      lx: x,
      ly: y,
      lt: performance.now(),
      from: ray.clone(),
      ray,
      row: hit.kind === "fan" ? y : NaN,
      along0: 0,
      scroll0: 0,
      samples: [],
    };
    if (g.kind === "fan") this.hand.scrollV = 0;
    if (g.body) {
      this.hand.pressed = g.body;
      if (g.kind === "card") g.body.vx = g.body.vz = g.body.vr = 0;
    }
    this.sample(g, e.timeStamp);
    this.gestures.set(e.pointerId, g);
    this.wake();
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ngón tay đã nhấc trước khi kịp bắt: bỏ qua, pointerup vẫn tới.
    }
  };

  private move = (e: PointerEvent) => {
    const g = this.gestures.get(e.pointerId);
    const x = e.clientX;
    const y = e.clientY;
    if (!g) {
      if (e.pointerType !== "mouse" || this.busy || this.hand.picked) return;
      if (!this.calm)
        this.rig.parallax((x / this.w) * 2 - 1, (y / this.h) * 2 - 1);
      const hit = this.probe(this.cast(x, y, this.probeRay));
      const spot = ("spot" in hit && hit.spot) || null;
      this.setHover(spot, hit.body);
      if (hit.kind === "stack") this.canvas.style.cursor = "pointer";
      this.touched = performance.now();
      this.wake();
      return;
    }
    g.x = x;
    g.y = y;
    this.follow(g);
    const dx = x - g.x0;
    const dy = y - g.y0;
    if (g.mode === "idle" && Math.hypot(dx, dy) > (g.touch ? 8 : 5))
      this.begin(g, dx, dy);
    this.sample(g, e.timeStamp);
    this.wake();
  };
  private probeRay = new Ray();

  /** Ngón tay đã đi đủ xa: quyết định đây là cử chỉ gì. */
  private begin(g: Gesture, dx: number, dy: number) {
    const { hand } = this;
    const scroll = () => {
      g.kind = "fan";
      g.mode = "scroll";
      g.along0 = this.alongAt(g.x, g.row);
      g.scroll0 = hand.scroll;
    };
    if (g.kind === "stack") {
      // Đang là chồng: lướt hướng nào cũng trải ra, và lướt tiếp được luôn.
      hand.setOpen(true);
      this.rig.center();
      this.hintUntil = 0;
      scroll();
    } else if (g.kind === "card") {
      g.mode = "drag";
      hand.grab(g.body!, g.ray, g.from);
    } else if (g.kind === "fan" || hand.open) {
      if (Math.abs(dx) > Math.abs(dy) || (!g.body && dy > 0)) scroll();
      else if (dy < 0) {
        g.mode = "close";
      } else {
        g.pulled = true;
        g.mode = "drag";
        hand.takeFromDeck(g.body!);
        hand.grab(g.body!, g.ray, g.from);
      }
    } else {
      g.mode = "look";
      this.rig.looking = true;
      this.hint(60_000);
    }
    hand.pressed = null;
    this.setHover(null, null);
    this.canvas.style.cursor = "grabbing";
  }

  private up = (e: PointerEvent, commit: boolean) => {
    const g = this.gestures.get(e.pointerId);
    if (!g) return;
    const { hand } = this;
    this.gestures.delete(e.pointerId);
    this.touched = performance.now();
    if (g.body === hand.pressed) hand.pressed = null;
    this.canvas.style.cursor = "";
    if (commit) {
      g.x = e.clientX;
      g.y = e.clientY;
      this.cast(g.x, g.y, g.ray);
    }
    const b = g.body;
    if (g.mode === "scroll") {
      const { a } = this.velocity(g, e.timeStamp);
      hand.scrollV = commit ? clamp(-a, -30, 30) : 0;
    } else if (g.mode === "close") {
      const { y } = this.velocity(g, e.timeStamp);
      if (commit && (g.y0 - g.y > CLOSE_PX || y < -700)) hand.setOpen(false);
    } else if (g.mode === "look") {
      this.rig.looking = false;
      this.rig.coast(commit && e.timeStamp - g.lt < 80);
      this.hint(2200);
    } else if (g.mode === "drag" && b) {
      const s = this.velocity(g, e.timeStamp);
      hand.release(
        b,
        commit && !this.calm ? { x: s.x, z: s.z } : null,
        g.pulled && (g.y - g.y0 > 80 || s.y > 450),
      );
    } else if (commit) this.tapped(g);
    this.wake();
  };

  private tapped(g: Gesture) {
    const { hand } = this;
    if (g.kind === "stack") {
      this.rig.center();
      this.hintUntil = 0;
      hand.setOpen(true);
    } else if (g.kind === "fan") {
      if (g.body) hand.deal(g.body);
    } else if (g.body) this.tap(g.body.id);
    else if (g.spot) this.activate(g.spot);
    else if (this.rig.view !== "table") this.back();
    else if (!this.rig.centered) this.rig.center();
  }

  private wheel = (e: WheelEvent) => {
    e.preventDefault();
    const { hand } = this;
    if (!hand.open || this.rig.view !== "table") return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const px = e.deltaMode === 1 ? d * 18 : d;
    hand.scroll = clamp(hand.scroll + (px / 110) * STEP * 3, 0, hand.maxScroll);
    hand.scrollV = 0;
    this.touched = performance.now();
    this.wake();
  };

  // ---------- Dùng từ React ----------

  /** Chạm vào một lá trên bàn: lật, rồi lần sau thì xem ý nghĩa. */
  tap(id: string) {
    const b = this.hand.bodies.get(id);
    if (!b?.onTable || this.busy || this.hand.picked) return;
    this.touched = performance.now();
    if (!b.faceUp) this.hand.flipUp(b);
    else {
      this.placeShow();
      this.hand.pick(b);
      this.on.onSelect(id);
    }
    this.wake();
  }

  /** Cất lá đang xem về chỗ cũ trên bàn, cất sách đang đọc về kệ. */
  putBack() {
    if (this.books.reading) this.books.close();
    else if (this.hand.picked) this.hand.pick(null);
    else return;
    this.flick = null;
    this.touched = performance.now();
    this.wake();
  }

  /** Nghiêng lá đang xem theo ngón tay, trong giới hạn nhỏ. */
  tiltCard(nx: number, ny: number) {
    this.hand.wantTiltY = clamp(nx, -1, 1) * 0.5;
    this.hand.wantTiltX = clamp(ny, -1, 1) * 0.36;
    this.wake();
  }

  // Hộp thoại phủ lên cả phòng, nên ngón tay trên sách đi qua mấy hàm dưới đây.

  /** Mở sách tới trang `page`; -1 là trang tựa. */
  turnTo(page: number) {
    const { books } = this;
    if (books.reading && books.turn(page)) this.read();
  }

  private read() {
    this.on.onRead(this.books.reading!, this.books.page);
    this.touched = performance.now();
    this.wake();
  }

  holdPage(x: number, y: number, t: number) {
    const side = this.books.side(this.cast(x, y, this.probeRay));
    this.flick = { side, x0: x, y0: y, x, t, v: 0, dir: 0, moved: false };
  }

  /** Tờ giấy đi theo ngón tay. */
  dragPage(x: number, y: number, now: number) {
    const f = this.flick;
    const { books } = this;
    if (!f || !books.reading) return;
    const dx = x - f.x0;
    if (Math.hypot(dx, y - f.y0) > 10) f.moved = true;
    if (!f.dir) {
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(y - f.y0) * 1.2) return;
      const dir = -Math.sign(dx);
      if (this.calm || !books.start(books.page + dir)) return;
      f.dir = dir;
    }
    if (now > f.t) f.v = f.v * 0.6 + ((x - f.x) / (now - f.t)) * 0.4;
    f.x = x;
    f.t = now;
    const t = 2 * Math.tan((this.rig.camera.fov * Math.PI) / 360);
    const span = (BOOK.w * 1.7 * this.h) / (t * this.bookSlot().depth);
    books.pull(clamp((-dx * f.dir - 12) / span, 0, 1));
    this.wake();
  }

  /**
   * Buông tay; `commit` là false khi trình duyệt giành mất ngón tay. `page`: ngón tay
   * đặt ở phần để trống cho sách, nên một cú chạm cũng lật trang. Trả về true nếu đó
   * là cú chạm ra ngoài cuốn sách.
   */
  dropPage(x: number, now: number, commit: boolean, page = false) {
    const f = this.flick;
    const { books } = this;
    this.flick = null;
    if (!f || !books.reading) return false;
    const dx = x - f.x0;
    if (f.dir) {
      const p = -dx * f.dir;
      const quick = now - f.t < 80 && -f.v * f.dir > 0.35;
      books.finish(commit && p > 0 && (quick || p > this.w * 0.22));
      this.read();
      return false;
    }
    if (f.moved || !commit || !page) {
      if (this.calm && commit && Math.abs(dx) > 50)
        this.turnTo(books.page - Math.sign(dx));
      return false;
    }
    if (f.side) this.turnTo(books.page + f.side);
    return !f.side;
  }

  toggleFan() {
    if (this.busy || !this.hand.deck.length) return;
    this.go("table");
    this.rig.center();
    this.hand.setOpen(!this.hand.open);
    this.wake();
  }

  /** Bốc lá giữa dải bài (cho bàn phím). */
  dealOne() {
    const { hand } = this;
    if (this.busy || !hand.deck.length) return;
    this.go("table");
    const i = clamp(Math.round(hand.scroll / STEP), 0, hand.deck.length - 1);
    hand.deal(hand.open ? hand.deck[i] : hand.deck[hand.deck.length - 1]);
    this.wake();
  }
}
