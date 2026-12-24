import {
  BoxGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  type Texture,
} from "three";
import type { TableId } from "../settings";
import { FIRST } from "./geo";
import {
  type Draft,
  feltMat,
  MAT_H,
  MAT_W,
  stoneMat,
  velvetMat,
} from "./paint";
import { TABLE } from "./props";
import { clamp, smooth } from "./spring";

/** Mặt trên của khăn; bài luôn nằm ở độ cao này để đổi nền không phải dời bài. */
export const TOP = 0.03;
/** Bán kính cuộn khăn, và quãng mép cuộn lăn từ ngoài mép này sang ngoài mép kia. */
const ROLL = 0.34;
const SPAN = MAT_W + ROLL * 6;
const Z = (TABLE.far + TABLE.near) / 2;

type Cloth = {
  mesh: Mesh;
  /** 0 = cuộn hết ở mép trái, 1 = trải phẳng. */
  roll: { value: number };
};

/**
 * Khăn cuộn bằng vertex shader: phần chưa trải quấn thành cuộn tròn đang lăn,
 * nên không phải tính lại lưới ở CPU.
 */
function cloth(map: Texture): Cloth {
  const roll = { value: 1 };
  const material = new MeshLambertMaterial({ map });
  material.onBeforeCompile = (s) => {
    s.uniforms.uRoll = roll;
    s.vertexShader = `uniform float uRoll;\n${s.vertexShader}`
      .replace(
        "#include <beginnormal_vertex>",
        `float at = (uRoll - 0.5) * ${SPAN.toFixed(3)};
        float over = max(0.0, position.x - at);
        float rad = ${ROLL.toFixed(3)} - 0.01 * min(over / ${ROLL.toFixed(3)}, 22.0);
        float turn = over / max(0.06, rad);
        vec3 objectNormal = vec3(-sin(turn), 0.0, cos(turn));`,
      )
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = position;
        if (over > 0.0) {
          transformed.x = at + sin(turn) * rad;
          transformed.z = ${ROLL.toFixed(3)} - cos(turn) * rad;
        }`,
      );
  };
  const mesh = new Mesh(new PlaneGeometry(MAT_W, MAT_H, 220, 1), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, TOP - 0.006, Z);
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.renderOrder = FIRST.mat;
  return { mesh, roll };
}

/** Các lớp trải bàn và chuyển cảnh giữa chúng. */
export class Mats {
  readonly group = new Group();
  private drafts = new Map<TableId, Draft>();
  private cloths = new Map<TableId, Cloth>();
  private slab: Mesh | null = null;
  private now: TableId;
  private next: TableId | null = null;
  private t = 0;
  /** Vị trí mép cuộn đang lăn (x) để bài né; NaN nếu đứng yên. */
  front = NaN;

  /** `wood`: mặt bàn trần, dùng lại ảnh đã vẽ cho chính cái bàn. */
  constructor(
    first: TableId,
    private wood: Texture,
    private onChange: () => void,
  ) {
    this.now = first;
    this.show(first, 1);
  }

  /** Đặt tạm một mẩu khăn vào phòng để shader cuộn khăn được dịch trước. */
  warm(blank: Texture) {
    const { mesh, roll } = cloth(blank);
    roll.value = 0.0001;
    this.group.add(mesh);
    // Chỉ ẩn đi chứ không xoá, vì xoá thì shader cũng mất theo.
    return () => void (mesh.visible = false);
  }

  private draft(id: Exclude<TableId, "wood">) {
    let d = this.drafts.get(id);
    if (!d) {
      d = { felt: feltMat, velvet: velvetMat, stone: stoneMat }[id]();
      this.drafts.set(id, d);
    }
    return d;
  }

  /** Vẽ dần hoa văn của một nền, từng chặng ngắn một. */
  *paint(id: TableId) {
    if (id !== "wood") yield* this.draft(id).work;
  }

  /** Hoa văn đã vẽ xong của một nền; còn dở chặng nào thì vẽ nốt ngay. */
  map(id: TableId): Texture {
    if (id === "wood") return this.wood;
    const { map, work } = this.draft(id);
    while (!work.next().done);
    return map;
  }

  get busy() {
    return this.next !== null;
  }

  private show(id: TableId, k: number) {
    if (id === "wood") return;
    if (id === "stone") {
      if (!this.slab) {
        const block = new BoxGeometry(MAT_W, 0.16, MAT_H);
        // Bốn cạnh bên chỉ lấy một dải đá sát mép; mặt trên là các đỉnh 8–11.
        const uv = block.getAttribute("uv");
        for (let i = 0; i < uv.count; i++)
          if (i < 8 || i > 11) uv.setY(i, 0.004);
        this.slab = new Mesh(
          block,
          new MeshLambertMaterial({ map: this.map("stone") }),
        );
        this.slab.receiveShadow = true;
        this.slab.renderOrder = FIRST.mat;
        this.group.add(this.slab);
      }
      this.slab.visible = k > 0;
      // Phiến đá hạ từ trên cao xuống, chìm vừa đúng mặt bàn.
      const drop = 1 - k;
      this.slab.position.set(0, TOP - 0.086 + drop * drop * 9, Z);
      this.slab.rotation.z = drop * drop * 0.05;
      return;
    }
    let c = this.cloths.get(id);
    if (!c) {
      c = cloth(this.map(id));
      this.cloths.set(id, c);
      this.group.add(c.mesh);
    }
    c.mesh.visible = k > 0;
    c.roll.value = k;
  }

  set(id: TableId, calm: boolean) {
    if (this.next) this.finish();
    if (id === this.now) return;
    this.next = id;
    this.t = calm ? 1 : 0;
    this.show(id, 0.0001);
    // Lớp mới nằm trên lớp cũ một chút trong lúc trải.
    for (const [k, c] of this.cloths)
      c.mesh.position.y = TOP - (k === id ? 0.004 : 0.01);
    this.step(0);
  }

  private finish() {
    if (!this.next) return;
    this.show(this.now, 0);
    this.now = this.next;
    this.next = null;
    this.front = NaN;
    this.show(this.now, 1);
    this.onChange();
  }

  /** Trả về true khi còn đang chuyển nền. */
  step(dt: number) {
    if (!this.next) return false;
    this.t = Math.min(1, this.t + dt / 1.15);
    const k = smooth(0, 1, this.t);
    // Về mặt gỗ: cuộn khăn cũ lại, hoặc nhấc phiến đá lên.
    const back = this.next === "wood";
    const id = back ? this.now : this.next;
    const amount = back ? 1 - k : id === "stone" ? k * k : k;
    this.show(id, clamp(amount, 0.0001, 1));
    this.front = id === "stone" ? NaN : (amount - 0.5) * SPAN;
    if (this.t >= 1) this.finish();
    return true;
  }
}
