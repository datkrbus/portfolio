import {
  type BufferGeometry,
  CanvasTexture,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SRGBColorSpace,
  Vector3,
  Color,
  Group,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { DeckId, Lang } from "../settings";
import { DECKS } from "../decks";
import type { Draw } from "../draw";
import { fanGeometry, FIRST, rimGeometry, roundedRect } from "./geo";
import { moon, pen, seeded, spark, stops, TAU } from "./paint";
import {
  drawFace,
  FACE_H,
  FACE_W,
  free,
  loadImage,
  NAME_FONT,
  SAMPLE,
  type Pic,
} from "./pics";

export const CARD_H = 12 / 7;
/** Bề dày một lá; cả bộ 78 lá cao chừng nửa bề ngang lá. */
export const THICK = 0.006;
const ROUND = 0.07;

type Ctx = CanvasRenderingContext2D;

// ---------- Mặt lưng ----------

const BACK_W = 448;
const BACK_H = 768;
/** Dải giấy trơn ở đáy ảnh, dành cho cạnh và mặt trong của lá. */
const PAPER = 16;

function drawBack(c: Ctx, deck: DeckId, office: Pic | null) {
  const [w, h] = [BACK_W, BACK_H];
  c.fillStyle = "#efe6cf";
  c.fillRect(0, 0, w, h + PAPER);
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  if (deck === "office") {
    c.fillStyle = "#12343f";
    c.fillRect(0, 0, w, h);
    if (office) c.drawImage(office, 0, 0, w, h);
    c.restore();
    return;
  }
  const red = deck === "marseille";
  const ink = red ? "#f0dfb8" : "#d8b46a";
  c.fillStyle = stops(c.createLinearGradient(0, 0, w * 0.4, h), [
    [0, red ? "#8a2823" : "#3d2d70"],
    [1, red ? "#5a1513" : "#1f1638"],
  ]);
  c.fillRect(0, 0, w, h);
  c.strokeStyle = c.fillStyle = ink;
  // Lưới trám có hoa ở giữa.
  const s = red ? 42 : 56;
  c.globalAlpha = red ? 0.55 : 0.34;
  c.lineWidth = red ? 2.4 : 2;
  for (let k = -h; k < w + h; k += s) {
    c.beginPath();
    c.moveTo(k, 0);
    c.lineTo(k + h, h);
    c.moveTo(k + h, 0);
    c.lineTo(k, h);
    c.stroke();
  }
  c.globalAlpha = red ? 0.8 : 0.55;
  for (let y = 0, j = 0; y <= h; y += s / 2, j++)
    for (let x = (j % 2) * (s / 2); x <= w; x += s)
      if (red) {
        c.beginPath();
        c.arc(x, y + s / 2, 3.4, 0, TAU);
        c.fill();
      } else spark(c, x, y + s / 2, 7);
  c.globalAlpha = 1;
  if (!red) {
    // Huy hiệu trăng sao đối xứng, nhìn mặt lưng không đoán được xuôi hay ngược.
    const base = "#2a1f4f";
    c.save();
    c.translate(w / 2, h / 2);
    c.fillStyle = base;
    c.beginPath();
    c.arc(0, 0, 116, 0, TAU);
    c.fill();
    c.fillStyle = ink;
    c.lineWidth = 4;
    for (const r of [116, 104]) {
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      c.save();
      c.rotate((i * TAU) / 16);
      c.beginPath();
      c.moveTo(0, i % 2 ? -76 : -94);
      c.lineTo(8, -46);
      c.lineTo(-8, -46);
      c.fill();
      c.restore();
    }
    c.beginPath();
    c.arc(0, 0, 42, 0, TAU);
    c.fill();
    c.fillStyle = base;
    for (const s2 of [1, -1]) moon(c, s2 * 7, 0, 30, s2 * 0.74);
    c.restore();
    for (const y of [120, h - 120]) {
      c.fillStyle = base;
      c.beginPath();
      c.arc(w / 2, y, 40, 0, TAU);
      c.fill();
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = ink;
      spark(c, w / 2, y, 28);
    }
  }
  c.strokeStyle = ink;
  c.lineWidth = 9;
  c.strokeRect(16, 16, w - 32, h - 32);
  c.lineWidth = 2.5;
  c.strokeRect(29, 29, w - 58, h - 58);
  c.restore();
}

type Face = {
  mesh: Mesh<PlaneGeometry, MeshLambertMaterial>;
  draw: Draw;
  image: Pic | null;
  dirty: boolean;
  /** Đã được lật lên; trước đó thì chưa cần vẽ gì khi tranh còn đang tải. */
  seen: boolean;
  /** Tranh đã nằm trên mặt bài. */
  done: boolean;
};

// ---------- Cả bộ bài ----------

const m = new Matrix4();
const one = new Vector3(1, 1, 1);
const none = new Vector3(0, 0, 0);
const size = new Vector3();

export class CardMeshes {
  readonly group = new Group();
  private pack: InstancedMesh<BufferGeometry, MeshLambertMaterial>;
  private backs = new Map<DeckId, CanvasTexture>();
  private faces = new Map<number, Face>();
  private spare: Face["mesh"][] = [];
  private faceGeo = fanGeometry(
    roundedRect(1, CARD_H, ROUND),
    1,
    CARD_H,
    -THICK / 2 - 0.0009,
    -1,
  );
  private shadow: InstancedMesh;
  private soft: InstancedBufferAttribute;

  constructor(
    readonly count: number,
    deck: DeckId,
    private lang: Lang,
    private wake: () => void,
  ) {
    const ring = roundedRect(1, CARD_H, ROUND);
    const back = fanGeometry(ring, 1, CARD_H, THICK / 2, 1);
    const inside = fanGeometry(ring, 1, CARD_H, -THICK / 2, -1);
    const rim = rimGeometry(ring, -THICK / 2, THICK / 2);
    // Ảnh mặt lưng nằm phần trên của texture, dải giấy trơn nằm dưới đáy.
    const paper = PAPER / (BACK_H + PAPER);
    for (const g of [back, inside, rim]) {
      const uv = g.getAttribute("uv");
      for (let i = 0; i < uv.count; i++)
        if (g === back) uv.setY(i, paper + uv.getY(i) * (1 - paper));
        else uv.setXY(i, 0.5, paper / 2);
    }
    const map = this.back(deck);
    this.pack = new InstancedMesh(
      mergeGeometries([back, inside, rim]),
      new MeshLambertMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0.22,
      }),
      count,
    );
    this.pack.instanceMatrix.setUsage(DynamicDrawUsage);
    this.pack.frustumCulled = false;
    this.pack.renderOrder = FIRST.cards;
    this.pack.receiveShadow = true;
    const rnd = seeded(5);
    const c = new Color();
    for (let i = 0; i < count; i++)
      this.pack.setColorAt(i, c.setScalar(0.9 + rnd() * 0.1));

    this.soft = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
    this.soft.setUsage(DynamicDrawUsage);
    const quad = new PlaneGeometry(1, 1);
    quad.setAttribute("aSoft", this.soft);
    this.shadow = new InstancedMesh(
      quad,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        // Bóng là hình chữ nhật bo góc làm nhoè, tính thẳng trong shader.
        vertexShader: `
          attribute vec2 aSoft;
          varying vec2 vAt;
          varying vec2 vSoft;
          void main() {
            vAt = position.xy * (vec2(1.0, ${CARD_H.toFixed(4)}) + aSoft.x * 2.2);
            vSoft = aSoft;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(vAt, 0.0, 1.0);
          }`,
        fragmentShader: `
          varying vec2 vAt;
          varying vec2 vSoft;
          void main() {
            float r = ${ROUND.toFixed(3)} + vSoft.x * 0.6;
            vec2 q = abs(vAt) - vec2(0.5, ${(CARD_H / 2).toFixed(4)}) + r;
            float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
            float a = smoothstep(vSoft.x, -vSoft.x, d) * vSoft.y;
            if (a < 0.004) discard;
            gl_FragColor = vec4(0.045, 0.016, 0.0, a);
          }`,
      }),
      count,
    );
    this.shadow.instanceMatrix.setUsage(DynamicDrawUsage);
    this.shadow.frustumCulled = false;
    this.shadow.renderOrder = 1;
    this.group.add(this.shadow, this.pack);
  }

  /** Mặt lưng của một bộ; vẽ lần đầu khi cần tới rồi giữ lại. */
  back(deck: DeckId) {
    const old = this.backs.get(deck);
    if (old) return old;
    const canvas = document.createElement("canvas");
    canvas.width = BACK_W;
    canvas.height = BACK_H + PAPER;
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    this.backs.set(deck, map);
    drawBack(pen(canvas), deck, null);
    if (deck === "office")
      loadImage("/tarot-office/back.webp").then(
        (img) => {
          drawBack(pen(canvas), deck, img);
          free(img);
          map.needsUpdate = true;
          this.onBack(deck);
          this.wake();
        },
        // Mất mạng: dùng tạm lưng trơn, lần sau chọn lại bộ này thì tải lại.
        () => this.backs.delete(deck),
      );
    return map;
  }

  /** Mặt lưng của một bộ vừa tải xong. */
  onBack: (deck: DeckId) => void = () => {};

  setBack(deck: DeckId) {
    const { material } = this.pack;
    material.map = material.emissiveMap = this.back(deck);
    this.wake();
  }

  private blank() {
    const canvas = document.createElement("canvas");
    canvas.width = FACE_W;
    canvas.height = FACE_H;
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const mesh = new Mesh(
      this.faceGeo as PlaneGeometry,
      new MeshLambertMaterial({
        map,
        emissiveMap: map,
        emissive: "#ffffff",
        emissiveIntensity: 0.34,
      }),
    );
    mesh.matrixAutoUpdate = false;
    mesh.frustumCulled = false;
    mesh.renderOrder = FIRST.cards;
    mesh.receiveShadow = true;
    return mesh;
  }

  /** Tô nháp sẵn một mặt bài để lá đầu tiên không khựng; trả về hàm dọn. */
  async warm() {
    const mesh = this.blank();
    const map = mesh.material.map as CanvasTexture;
    const c = (map.image as HTMLCanvasElement).getContext("2d")!;
    const pic = await loadImage(SAMPLE).catch(() => null);
    if (pic) c.drawImage(pic, 0, 0, FACE_W, FACE_H);
    c.strokeRect(1.5, 1.5, FACE_W - 3, FACE_H - 3);
    c.font = NAME_FONT(34);
    c.fillText("Tarot", 40, 40);
    map.needsUpdate = true;
    mesh.matrix.makeScale(0, 0, 0);
    this.group.add(mesh);
    return () => {
      this.group.remove(mesh);
      this.spare.push(mesh);
    };
  }

  /** Lá `i` được bốc: chuẩn bị mặt trước, tranh tải xong thì tự hiện. */
  setFace(i: number, draw: Draw) {
    this.clearFace(i);
    const mesh = this.spare.pop() ?? this.blank();
    const face: Face = {
      mesh,
      draw,
      image: null,
      dirty: true,
      seen: false,
      done: false,
    };
    this.faces.set(i, face);
    this.group.add(mesh);
    this.load(i, face);
  }

  /** Lấy tranh cho mặt bài; có rồi thì khung hình kế tiếp sẽ tô. */
  private load(i: number, face: Face) {
    const { deck, card } = face.draw;
    loadImage(DECKS[deck].imageUrl(card)).then(
      (img) => {
        if (this.faces.get(i) !== face) return free(img);
        free(face.image);
        face.image = img;
        face.dirty = true;
        this.wake();
      },
      () => {},
    );
  }

  /** Lá sắp được lật: phải có gì đó để xem, dù tranh chưa tải xong. */
  reveal(i: number) {
    const f = this.faces.get(i);
    if (f) f.seen = true;
  }

  clearFace(i: number) {
    const f = this.faces.get(i);
    if (!f) return;
    this.faces.delete(i);
    free(f.image);
    this.group.remove(f.mesh);
    f.mesh.material.emissiveIntensity = 0.34;
    this.spare.push(f.mesh);
  }

  clearFaces() {
    for (const i of [...this.faces.keys()]) this.clearFace(i);
  }

  setLang(lang: Lang) {
    this.lang = lang;
    for (const [i, f] of this.faces)
      if (!f.done) f.dirty = true;
      // Bộ này ghi tên lá ngay trên mặt bài.
      else if (f.draw.deck === "office") this.load(i, f);
    this.wake();
  }

  /** Vẽ lại tối đa một mặt bài mỗi khung hình để không khựng. */
  refresh() {
    for (const f of this.faces.values()) {
      if (!f.dirty || !(f.image || f.seen)) continue;
      f.dirty = false;
      const map = f.mesh.material.map as CanvasTexture;
      const canvas = map.image as HTMLCanvasElement;
      drawFace(canvas.getContext("2d")!, f.draw, this.lang, f.image);
      if (f.image) {
        free(f.image);
        f.image = null;
        f.done = true;
      }
      map.needsUpdate = true;
      return true;
    }
    return false;
  }

  /** Độ sáng riêng của mặt bài, để đọc rõ khi đưa lên trước mắt. */
  light(i: number, v: number) {
    const f = this.faces.get(i);
    if (f) f.mesh.material.emissiveIntensity = v;
  }

  /** `thick`: độ dày so với thật; lá trên dải bài mỏng bớt để viền giấy khỏi lấm tấm. */
  place(i: number, pos: Vector3, q: Quaternion, visible: boolean, thick = 1) {
    m.compose(pos, q, visible ? size.set(1, 1, thick) : none);
    this.pack.setMatrixAt(i, m);
    const f = this.faces.get(i);
    if (f) {
      f.mesh.matrix.copy(m);
      f.mesh.matrixWorldNeedsUpdate = true;
      f.mesh.visible = visible;
    }
  }

  placeShadow(
    i: number,
    x: number,
    y: number,
    z: number,
    q: Quaternion,
    soft: number,
    dark: number,
  ) {
    m.compose(shadowAt.set(x, y, z), q, dark > 0 ? one : none);
    this.shadow.setMatrixAt(i, m);
    this.soft.setXY(i, soft, dark);
  }

  commit() {
    this.pack.instanceMatrix.needsUpdate = true;
    this.shadow.instanceMatrix.needsUpdate = true;
    this.soft.needsUpdate = true;
  }

  dispose() {
    for (const map of this.backs.values()) map.dispose();
    for (const mesh of [
      ...this.spare,
      ...[...this.faces.values()].map((f) => f.mesh),
    ])
      mesh.material.map?.dispose();
  }
}

const shadowAt = new Vector3();
