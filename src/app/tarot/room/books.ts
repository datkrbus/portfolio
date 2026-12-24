import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  Euler,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  Ray,
  SRGBColorSpace,
  Vector3,
  type Material,
  type PerspectiveCamera,
  type Texture,
  type WebGLRenderer,
} from "three";
import { DECKS, inOrder } from "../decks";
import type { DeckId, Lang } from "../settings";
import { DECK_IDS } from "../settings";
import { inView } from "./camera";
import { coverArt, drawSpread, LOOK, PAGE } from "./covers";
import { Batch } from "./geo";
import { pen } from "./paint";
import { free, loadImage, type Pic } from "./pics";
import { clamp, lerp, Spring } from "./spring";

/** Khổ sách khi gập; mở ra thì rộng gấp đôi. */
export const BOOK = { w: 1.18, h: 1.64, d: 0.26 };
/** Ngăn kệ bày sách: tâm ngăn, mặt ván và chỗ gáy sách tựa vào. */
export const SHELF = { x: 8.7, y: -0.68, z: -12.08, gap: 1.66 };

const { w: W, h: H, d: D } = BOOK;
const BOARD = 0.035;
/** Phần giấy dính vào bìa trước. */
const FRONT = 0.02;
/** Hai nửa sách không mở phẳng hẳn mà hơi khum vào người đọc. */
const GAPE = 0.2;
const [PW, PH] = [W - 0.05, H - 0.1];
/** Mặt giấy bên phải và bên trái khi mở, tính từ bìa sau. */
const RIGHT = D - BOARD - FRONT;
const LEFT = D - BOARD + FRONT;
/** Số khúc của tờ giấy khi cong. */
const SEG = 14;

type PageMesh = Mesh<BufferGeometry, MeshLambertMaterial>;

type Volume = {
  id: DeckId;
  /** Gốc nằm ở gáy, ngang giữa sách; bìa trước quay về +Z. */
  group: Group;
  /** Bìa trước, xoay quanh gáy. */
  lid: Group;
  cover: PageMesh;
  home: Vector3;
  fly: Spring;
  open: Spring;
  nudge: Spring;
};

type Spread = {
  map: CanvasTexture;
  /** Trang đang vẽ trên tờ này; -1 là trang tựa. */
  page: number;
  /** Đã có cả tranh, không chỉ khung trống. */
  done: boolean;
};

const lean = new Quaternion().setFromEuler(new Euler(-0.1, 0, 0));
const at = new Vector3();
const q = new Quaternion();
const turn = new Quaternion();
const e = new Euler();

/** Một xấp giấy dày `deep`: mặt trên lấy nửa trái (0) hay nửa phải (1) của tờ đôi. */
function pad(half: 0 | 1, deep: number) {
  const g = new BoxGeometry(PW, PH, deep).translate(0, 0, -deep / 2);
  const uv = g.getAttribute("uv");
  const normal = g.getAttribute("normal");
  for (let i = 0; i < uv.count; i++)
    if (normal.getZ(i) > 0.5) uv.setX(i, (half + uv.getX(i)) / 2);
    // Cạnh giấy lấy màu ở một chỗ trống trên lề trang.
    else uv.setXY(i, 0.05 + half * 0.9, 0.02);
  return g;
}

/**
 * Ba cuốn sách trên kệ, mỗi cuốn viết về một bộ bài. Chạm vào thì sách bay ra, mở
 * bìa trước mặt; các trang dùng chung hai tờ đôi thay phiên nhau nên lật bao nhiêu
 * cũng chỉ tốn chừng ấy bộ nhớ.
 */
export class Books {
  readonly group = new Group();
  private volumes: Volume[];
  private spreads: Spread[] = [];
  /** Tờ đôi đang nằm mở. */
  private now = 0;
  private left: PageMesh;
  private right: PageMesh;
  private front: PageMesh;
  private rear: PageMesh;
  /** 0 = tờ đang lật nằm bên phải, 1 = nằm bên trái. */
  private leaf = new Spring();
  /** 1: lật tới, -1: lật lui, 0: đang yên. */
  private dir = 0;
  private held = false;
  private keep = true;
  /** Trang phải lật tiếp ngay khi tờ đang bay đáp xuống. */
  private queue: number | null = null;
  /** Tranh của trang trước và trang sau, tải sẵn để lật tới là thấy. */
  private near = new Map<number, Pic>();
  reading: DeckId | null = null;
  /** Trang đang đọc; sách có thể còn đang lật tới đó. */
  page = -1;

  constructor(
    private gl: WebGLRenderer,
    paint: Material,
    private lang: Lang,
    private plate: (deck: DeckId) => CanvasImageSource,
    private wake: () => void,
  ) {
    this.volumes = DECK_IDS.map((id, i) => this.bind(id, i, paint));
    const blank = new BufferGeometry();
    const page = (g: BufferGeometry) => {
      const mesh: PageMesh = new Mesh(
        g,
        new MeshLambertMaterial({
          emissive: "#ffffff",
          emissiveIntensity: 0.8,
        }),
      );
      mesh.visible = false;
      return mesh;
    };
    this.left = page(pad(0, FRONT));
    this.left.position.set(PW / 2, 0, -FRONT - 0.003);
    this.left.rotation.y = Math.PI;
    this.right = page(pad(1, RIGHT - BOARD));
    this.right.position.set(PW / 2, 0, RIGHT + 0.003);
    [this.front, this.rear] = [page(blank), page(blank)];
    this.buildLeaf();
  }

  // ---------- Đóng sách ----------

  private bind(id: DeckId, i: number, paint: Material): Volume {
    const rgb = (hex: string) =>
      new Color(hex).toArray() as [number, number, number];
    const { side, ink } = LOOK[id];
    const [skin, gold, paper] = [side, ink, "#e6d8b6"].map(rgb);
    const group = new Group();
    const lid = new Group();
    lid.position.z = D - BOARD;
    const still = { cast: false, receive: false };
    // Ruột sách lúc gập; nhỏ hơn các trang thật một chút để khi mở thì nằm trong.
    const block = (d: number) => new BoxGeometry(PW - 0.02, PH - 0.02, d);

    // Gáy thấp hơn mặt giấy, để lúc mở sách trang trái che kín được nó.
    const back = D - BOARD;
    const body = new Batch();
    body.add(paint, new BoxGeometry(W, H, BOARD), { x: W / 2 }, skin);
    body.add(
      paint,
      new BoxGeometry(BOARD, H, back),
      { x: -BOARD / 2, z: back / 2 },
      skin,
    );
    for (const y of [-0.52, -0.46, 0.46, 0.52])
      body.add(
        paint,
        new BoxGeometry(BOARD + 0.008, 0.022, back + 0.004),
        { x: -BOARD / 2, y: y * H * 0.8, z: back / 2 },
        gold,
      );
    body.add(paint, block(RIGHT), { x: PW / 2, z: RIGHT / 2 }, paper);
    body.into(group, still);

    const front = new Batch();
    front.add(
      paint,
      new BoxGeometry(W, H, BOARD),
      { x: W / 2, z: BOARD / 2 },
      skin,
    );
    front.add(paint, block(FRONT), { x: PW / 2, z: -FRONT / 2 }, paper);
    front.into(lid, still);
    const cover: PageMesh = new Mesh(
      new PlaneGeometry(W, H),
      new MeshLambertMaterial({ emissive: "#ffffff", emissiveIntensity: 0.34 }),
    );
    cover.position.set(W / 2, 0, BOARD + 0.003);
    lid.add(cover);
    group.add(lid);
    this.group.add(group);

    const v: Volume = {
      id,
      group,
      lid,
      cover,
      home: new Vector3(
        SHELF.x + (i - 1) * SHELF.gap,
        SHELF.y + H / 2,
        SHELF.z,
      ),
      fly: new Spring(),
      open: new Spring(),
      nudge: new Spring(),
    };
    this.dress(cover, coverArt(id, this.lang));
    this.place(v, null);
    return v;
  }

  private dress(mesh: PageMesh, map: Texture) {
    const { material } = mesh;
    const first = !material.map;
    material.map = material.emissiveMap = map;
    if (first) material.needsUpdate = true;
  }

  /** Đổi thứ tiếng trên bìa. */
  setLang(lang: Lang) {
    this.lang = lang;
    for (const { id, cover } of this.volumes) {
      cover.material.map?.dispose();
      this.dress(cover, coverArt(id, lang));
    }
    for (const s of this.spreads) this.blank(s);
    this.wake();
  }

  /** Tờ này coi như chưa vẽ gì. */
  private blank(s: Spread) {
    s.page = NaN;
    s.done = false;
  }

  /** Dựng sẵn hai tờ đôi và viết nháp lên đó, để cuốn đầu tiên mở ra không khựng. */
  warm() {
    const r = this.gl;
    // Giấy mịn vừa bằng cỡ hiện trên màn hình: máy to thì nét, điện thoại thì nhẹ.
    const { width, height } = r.domElement;
    const seen = width * (width > height ? 0.68 : 0.95);
    const k = clamp(seen / (PAGE.w * 2), 0.7, 1.3);
    for (let i = 0; i < 2; i++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(PAGE.w * 2 * k);
      canvas.height = Math.round(PAGE.h * k);
      drawSpread(pen(canvas), DECK_IDS[0], null, this.lang, null, canvas);
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      this.spreads.push({ map, page: NaN, done: false });
      r.initTexture(map);
    }
  }

  // ---------- Trang giấy ----------

  private buildLeaf() {
    const n = (SEG + 1) * 2;
    const pos = new BufferAttribute(new Float32Array(n * 3), 3);
    pos.setUsage(DynamicDrawUsage);
    for (const back of [false, true]) {
      const uv: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= SEG; i++) {
        const u = back ? 0.5 - i / SEG / 2 : 0.5 + i / SEG / 2;
        uv.push(u, 0, u, 1);
        if (i === SEG) continue;
        const a = i * 2;
        idx.push(
          ...(back
            ? [a, a + 1, a + 2, a + 1, a + 3, a + 2]
            : [a, a + 2, a + 1, a + 1, a + 2, a + 3]),
        );
      }
      const g = new BufferGeometry();
      const normal = new BufferAttribute(new Float32Array(n * 3), 3);
      normal.setUsage(DynamicDrawUsage);
      g.setAttribute("position", pos);
      g.setAttribute("normal", normal);
      g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const mesh = back ? this.rear : this.front;
      mesh.geometry = g;
      mesh.frustumCulled = false;
    }
  }

  /** Uốn tờ giấy đang lật: mép ngoài luôn cong trễ lại phía sau. */
  private bend(p: number) {
    const [f, b] = [this.front.geometry, this.rear.geometry];
    const pos = f.getAttribute("position") as BufferAttribute;
    const [nf, nb] = [f, b].map((g) => g.getAttribute("normal"));
    const base = p * (Math.PI - GAPE);
    const lag = this.dir * Math.sin(p * Math.PI) * 0.85;
    let x = 0;
    let z = lerp(RIGHT, LEFT, p) + 0.006;
    for (let i = 0; i <= SEG; i++) {
      const a = clamp(base - (lag * i) / SEG, 0, Math.PI);
      if (i) {
        x += (Math.cos(a) * PW) / SEG;
        z += (Math.sin(a) * PW) / SEG;
      }
      for (const k of [0, 1]) {
        const j = i * 2 + k;
        pos.setXYZ(j, x, (k - 0.5) * PH, z);
        nf.setXYZ(j, -Math.sin(a), 0, Math.cos(a));
        nb.setXYZ(j, Math.sin(a), 0, -Math.cos(a));
      }
    }
    pos.needsUpdate = nf.needsUpdate = nb.needsUpdate = true;
  }

  private cards = () => inOrder(this.reading!);

  private async draw(s: Spread, page: number) {
    const deck = this.reading!;
    const card = page < 0 ? null : this.cards()[page];
    s.page = page;
    const ink = (img: Pic | null) => {
      const c = pen(s.map.image as HTMLCanvasElement);
      drawSpread(c, deck, card, this.lang, img, this.plate(deck));
      s.map.needsUpdate = true;
      s.done = !card || !!img;
    };
    const ready = this.near.get(page) ?? null;
    ink(ready);
    if (!card || ready) return;
    const img = await loadImage(DECKS[deck].imageUrl(card)).catch(() => null);
    if (img && s.page === page && this.reading === deck) {
      ink(img);
      this.wake();
    }
    free(img);
  }

  /** Tranh mặt lưng của bộ vừa tải xong: vẽ lại trang tựa nếu đang mở. */
  plateReady(deck: DeckId) {
    const s = this.spreads[this.now];
    if (this.reading === deck && s.page < 0) void this.draw(s, -1);
  }

  /** Lấy sẵn tranh hai trang kề bên, bỏ những trang đã ở xa. */
  private stock() {
    const deck = this.reading;
    const cards = deck && this.cards();
    const want = (p: number) =>
      this.reading === deck && Math.abs(p - this.page) === 1;
    for (const [p, pic] of this.near)
      if (!want(p)) {
        free(pic);
        this.near.delete(p);
      }
    for (const p of [this.page - 1, this.page + 1])
      if (cards?.[p] && !this.near.has(p))
        loadImage(DECKS[deck!].imageUrl(cards[p])).then(
          (pic) => {
            if (!want(p) || this.near.has(p)) free(pic);
            else this.near.set(p, pic);
          },
          () => {},
        );
  }

  /** Lúc sách nằm yên thì vẽ sẵn trang kế lên tờ rảnh, để lật tới là có ngay. */
  private ahead() {
    const s = this.spreads[1 - this.now];
    const next = this.page + 1;
    if (s.page === next || !this.near.has(next)) return;
    void this.draw(s, next);
    this.gl.initTexture(s.map);
  }

  /** Mặt nào thấy tờ đôi nào, tuỳ đang lật chiều nào. */
  private deal() {
    const [old, next] = [
      this.spreads[this.now].map,
      this.spreads[this.dir ? 1 - this.now : this.now].map,
    ];
    const ahead = this.dir > 0;
    this.dress(this.left, ahead ? old : next);
    this.dress(this.right, ahead ? next : old);
    if (!this.dir) this.dress(this.right, old);
    this.dress(this.front, ahead ? old : next);
    this.dress(this.rear, ahead ? next : old);
    this.front.visible = this.rear.visible = this.dir !== 0;
    if (this.dir) this.bend(this.leaf.x);
  }

  // ---------- Đọc ----------

  /** Rút cuốn sách về bộ `id` ra và mở trang tựa. */
  open(id: DeckId) {
    this.spreads.forEach(this.blank);
    this.reading = id;
    this.page = -1;
    this.now = 0;
    this.dir = 0;
    for (const pic of this.near.values()) free(pic);
    this.near.clear();
    const v = this.volumes.find((b) => b.id === id)!;
    v.lid.add(this.left);
    v.group.add(this.right, this.front, this.rear);
    void this.draw(this.spreads[0], -1);
    this.left.visible = this.right.visible = true;
    this.deal();
    this.stock();
  }

  close() {
    this.settle();
    this.reading = null;
    this.held = false;
    this.queue = null;
  }

  has(page: number) {
    return page >= -1 && page < this.cards().length;
  }

  /** Lật tới trang `page`. Tờ trước còn đang bay thì đợi nó đáp nhanh xuống đã. */
  turn(page: number) {
    if (!this.has(page) || page === this.page) return false;
    if (this.dir && !this.held) {
      this.queue = this.page = page;
      this.stock();
    } else if (this.start(page)) this.finish(true);
    return true;
  }

  /** Nhấc tờ giấy dẫn tới trang `page` lên; tờ đang lật dở thì cho nằm xuống luôn. */
  start(page: number) {
    this.queue = null;
    this.settle();
    const from = this.spreads[this.now].page;
    if (!this.has(page) || page === from) return false;
    this.dir = Math.sign(page - from);
    this.keep = true;
    this.leaf.set(this.dir > 0 ? 0 : 1);
    const s = this.spreads[1 - this.now];
    if (s.page !== page || !s.done) void this.draw(s, page);
    this.deal();
    return true;
  }

  /** Lật hẳn (true) hay buông tờ giấy về chỗ cũ (false). */
  finish(keep: boolean) {
    this.held = false;
    this.keep = keep;
    if (keep && this.dir) {
      this.page = this.spreads[1 - this.now].page;
      this.stock();
    }
  }

  /** Ngón tay kéo tờ giấy đi được `p` phần của một lần lật. */
  pull(p: number) {
    this.held = true;
    this.leaf.set(this.dir > 0 ? p : 1 - p);
  }

  private settle() {
    if (!this.dir) return;
    if (this.keep) this.now = 1 - this.now;
    this.dir = 0;
    this.deal();
  }

  /** Tia nhìn chạm nửa trái (-1) hay nửa phải (1) của sách đang mở; 0 là ra ngoài. */
  side(ray: Ray) {
    const v = this.volumes.find((b) => b.id === this.reading);
    if (!v) return 0;
    const o = v.group.worldToLocal(at.copy(ray.origin));
    q.copy(v.group.quaternion).invert();
    const d = ray.direction.clone().applyQuaternion(q);
    const t = (RIGHT - o.z) / d.z;
    const x = o.x + d.x * t;
    const y = o.y + d.y * t;
    return t > 0 && Math.abs(x) < W && Math.abs(y) < H / 2 ? Math.sign(x) : 0;
  }

  // ---------- Chuyển động ----------

  /** Cách mắt bao xa, để lớp tối luôn nằm ngay sau cuốn sách. */
  depth = 0;

  /**
   * `slot`: chỗ sách mở ra trước mắt. `peek`: cuốn nào đang được chỉ vào.
   * Trả về true nếu còn chuyển động.
   */
  step(
    dt: number,
    fast: number,
    c: PerspectiveCamera,
    slot: { x: number; y: number; depth: number },
    peek: (id: DeckId) => boolean,
  ) {
    let moving = this.held;
    for (const v of this.volumes) {
      const on = v.id === this.reading;
      // Bay ra gần tới nơi mới mở bìa; lúc cất thì gập lại rồi mới về kệ.
      const wide = on && v.fly.x > 0.45 ? 1 : 0;
      const out = on || v.open.x > 0.5 ? 1 : 0;
      let go = v.open.step(wide, 6.4 * fast, dt, 1e-3);
      go = v.fly.step(out, 6 * fast, dt, 1e-3) || go;
      go = v.nudge.step(peek(v.id) ? 1 : 0, 9 * fast, dt, 1e-3) || go;
      if (go || v.fly.x) this.place(v, c, slot);
      moving = go || moving;
    }
    if (!this.reading && this.volumes.every((v) => !v.open.x))
      this.left.visible = this.right.visible = false;
    if (this.dir) {
      const goal = this.dir > 0 === this.keep ? 1 : 0;
      const { queue } = this;
      const speed = queue === null ? 8.5 : 20;
      // Máy đặt chế độ ít chuyển động thì sang trang luôn, khỏi lật.
      const near = fast > 1 ? 2 : queue === null ? 2e-3 : 0.03;
      if (this.held || this.leaf.step(goal, speed, dt, near))
        this.bend(this.leaf.x);
      else {
        this.settle();
        if (queue !== null && this.start(queue)) this.finish(true);
      }
      moving = true;
    }
    if (!moving && this.reading) this.ahead();
    return moving;
  }

  private place(
    v: Volume,
    c: PerspectiveCamera | null,
    slot = { x: 0, y: 0, depth: 1 },
  ) {
    const { group, lid, home } = v;
    const k = v.fly.x;
    const open = v.open.x;
    lid.rotation.y = -open * (Math.PI - GAPE);
    group.position.copy(home);
    group.position.z += v.nudge.x * 0.2;
    group.quaternion.copy(lean);
    if (c && k) {
      group.position.lerp(inView(c, slot.x, slot.y, slot.depth, at), k);
      turn.setFromEuler(e.set(-0.08, (-GAPE / 2) * open, 0));
      group.quaternion.slerp(q.copy(c.quaternion).multiply(turn), k);
      at.copy(group.position).applyMatrix4(c.matrixWorldInverse);
      if (!this.reading || this.reading === v.id) this.depth = -at.z;
    }
    // Sách gập thì giữa bìa nằm đúng chỗ; mở ra thì tới lượt gáy.
    at.set((-W / 2) * (1 - open), 0, 0).applyQuaternion(group.quaternion);
    group.position.add(at);
  }

  dispose() {
    for (const { map } of this.spreads) map.dispose();
    for (const { cover } of this.volumes) cover.material.map?.dispose();
    for (const pic of this.near.values()) free(pic);
  }
}
