// 모델 그림(5:6) 위에 주얼리 그림이 놓이는 자리.
import type { Kind, Metal } from "@/lib/products";

export type Scene = "face" | "hand";
export type Tone = "light" | "medium" | "deep";
export type Side = "left" | "right";

export const SCENE_OF: Record<Kind, Scene> = {
  necklace: "face",
  earring: "face",
  ring: "hand",
  bracelet: "hand",
};

export function modelImage(scene: Scene, tone: Tone = "light"): string {
  return `/images/model-${scene}-${tone}.webp`;
}

/** box는 [왼쪽, 위, 너비, 높이]이고, stage는 그 좌표를 잰 모델 그림의 너비입니다. */
type Shape = { side?: Side; box: [number, number, number, number]; stage: number };

const SHAPES: Record<string, Shape[]> = {
  pearl: [{ box: [210, 900, 1080, 762], stage: 1500 }],
  pendant: [{ box: [259, 922, 1031, 776], stage: 1500 }],
  solitaire: [{ box: [720, 763, 462, 344], stage: 2250 }],
  twist: [{ box: [720, 755, 435, 352], stage: 2250 }],
  bangle: [{ box: [359, 1460, 424, 322], stage: 1500 }],
  beads: [{ box: [371, 1505, 413, 231], stage: 1500 }],
  hoop: [
    { side: "left", box: [432, 200, 208, 380], stage: 2250 },
    { side: "right", box: [1652, 197, 166, 237], stage: 2250 },
  ],
  drop: [
    { side: "left", box: [447, 238, 243, 356], stage: 2250 },
    { side: "right", box: [1560, 238, 243, 356], stage: 2250 },
  ],
};

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

export type WearPart = {
  src: string;
  side?: Side;
  width: number;
  height: number;
  /** 모델 그림 너비에서 이 그림이 차지하는 비율 */
  share: number;
  style: { left: string; top: string; width: string; height: string };
};

/** 상품 하나를 걸칠 때 겹쳐 놓을 그림들. 귀걸이는 왼쪽과 오른쪽 두 장입니다. */
export function wearParts(key: string, metal: Metal): WearPart[] {
  const shapes = SHAPES[key];
  if (!shapes) throw new Error(`시착 그림이 없습니다: ${key}`);
  return shapes.map(({ side, box, stage }) => {
    const [left, top, width, height] = box;
    const stageHeight = stage * 1.2;
    const file = [key, key !== "pearl" && metal, side].filter(Boolean).join("-");
    return {
      src: `/images/wear/${file}.webp`,
      side,
      width,
      height,
      share: width / stage,
      style: {
        left: percent(left, stage),
        top: percent(top, stageHeight),
        width: percent(width, stage),
        height: percent(height, stageHeight),
      },
    };
  });
}

// 착용컷에서 확대해 보여 줄 곳: 가운데 x, 가운데 y, 보이는 너비 (모델 그림에 대한 비율)
const CLOSE_UP: Record<Kind, [number, number, number]> = {
  necklace: [0.5, 0.74, 0.6],
  earring: [0.27, 0.13, 0.36],
  ring: [0.43, 0.335, 0.4],
  bracelet: [0.39, 0.845, 0.56],
};

/** 4:5 상품 칸 안에서 모델 그림을 확대해 놓을 자리 */
export function closeUp(kind: Kind) {
  const [centerX, centerY, visible] = CLOSE_UP[kind];
  const width = 1 / visible;
  const height = (1.2 * width) / 1.25;
  const offset = (size: number, center: number) =>
    Math.min(0, Math.max(1 - size, 0.5 - center * size));
  return {
    zoom: width,
    style: {
      left: percent(offset(width, centerX), 1),
      top: percent(offset(height, centerY), 1),
      width: percent(width, 1),
      height: percent(height, 1),
    },
  };
}
