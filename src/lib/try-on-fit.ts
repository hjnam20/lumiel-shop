// 내 사진에 찍은 점에 맞춰 주얼리 그림을 옮기고, 돌리고, 키우는 계산.
// 모든 점은 5:6 화면에 대한 비율(0~1)입니다.
import type { CSSProperties } from "react";
import type { Kind } from "@/lib/products";
import type { Scene, Side } from "@/lib/wear-layers";

export type Point = readonly [x: number, y: number];

export type DotName =
  | "earLeft"
  | "earRight"
  | "neck"
  | "fingerLeft"
  | "fingerRight"
  | "wristLeft"
  | "wristRight";

export type Dots = Record<DotName, Point>;

export const SCENE_DOTS: Record<Scene, { name: DotName; label: string }[]> = {
  face: [
    { name: "earLeft", label: "화면 왼쪽 귓불" },
    { name: "earRight", label: "화면 오른쪽 귓불" },
    { name: "neck", label: "목 아래 가운데" },
  ],
  hand: [
    { name: "fingerLeft", label: "반지 낄 마디 왼쪽 끝" },
    { name: "fingerRight", label: "반지 낄 마디 오른쪽 끝" },
    { name: "wristLeft", label: "손목 왼쪽 끝" },
    { name: "wristRight", label: "손목 오른쪽 끝" },
  ],
};

/** 모델 그림에서 같은 점들이 있는 자리. 주얼리 그림은 이 자리에 맞춰 그려져 있습니다. */
export const MODEL_DOTS: Dots = {
  earLeft: [0.2218, 0.0955],
  earRight: [0.7782, 0.0955],
  neck: [0.5, 0.7193],
  fingerLeft: [0.3863, 0.3366],
  fingerRight: [0.4637, 0.3422],
  wristLeft: [0.2661, 0.8476],
  wristRight: [0.4947, 0.8784],
};

/** 사진을 올린 직후 점이 놓이는 자리 */
export const START_DOTS: Dots = {
  earLeft: [0.36, 0.42],
  earRight: [0.64, 0.42],
  neck: [0.5, 0.74],
  fingerLeft: [0.4, 0.4],
  fingerRight: [0.47, 0.405],
  wristLeft: [0.33, 0.85],
  wristRight: [0.6, 0.85],
};

// 크기와 각도를 재는 두 점
const SPAN: Record<Kind, [DotName, DotName]> = {
  necklace: ["earLeft", "earRight"],
  earring: ["earLeft", "earRight"],
  ring: ["fingerLeft", "fingerRight"],
  bracelet: ["wristLeft", "wristRight"],
};

const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** 주얼리가 매달리는 한 점 */
function anchor(dots: Dots, kind: Kind, side?: Side): Point {
  if (kind === "necklace") return dots.neck;
  if (kind === "earring") return side === "right" ? dots.earRight : dots.earLeft;
  const [a, b] = SPAN[kind];
  return middle(dots[a], dots[b]);
}

// 화면이 5:6이라 가로와 세로 비율을 같은 길이 단위로 바꿔서 잽니다.
function measure(dots: Dots, kind: Kind) {
  const [a, b] = SPAN[kind];
  const dx = (dots[b][0] - dots[a][0]) * 5;
  const dy = (dots[b][1] - dots[a][1]) * 6;
  return { length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
}

export function fitToPhoto(dots: Dots, size: number, kind: Kind, side?: Side): CSSProperties {
  const from = anchor(MODEL_DOTS, kind, side);
  const to = anchor(dots, kind, side);
  const model = measure(MODEL_DOTS, kind);
  const photo = measure(dots, kind);
  const scale = Math.max(0.02, (photo.length / model.length) * size);
  const percent = (value: number) => `${(value * 100).toFixed(3)}%`;
  return {
    transformOrigin: `${percent(from[0])} ${percent(from[1])}`,
    transform: `translate(${percent(to[0] - from[0])}, ${percent(to[1] - from[1])}) rotate(${(photo.angle - model.angle).toFixed(4)}rad) scale(${scale.toFixed(4)})`,
  };
}

export type ZoomId = "all" | "necklace" | "earring" | "ring" | "bracelet";
export type Zoom = { id: ZoomId; scale: number; origin: string };

export const FULL_VIEW: Zoom = { id: "all", scale: 1, origin: "50% 50%" };

export const SCENE_ZOOMS: Record<Scene, { id: ZoomId; label: string }[]> = {
  face: [
    { id: "all", label: "전체" },
    { id: "necklace", label: "목걸이" },
    { id: "earring", label: "귀걸이" },
  ],
  hand: [
    { id: "all", label: "전체" },
    { id: "ring", label: "반지" },
    { id: "bracelet", label: "팔찌" },
  ],
};

/** 확대할 자리는 버튼을 누른 순간에 정합니다. 확대한 채 점을 끌어도 화면이 따라 움직이지 않습니다. */
export function zoomTo(id: ZoomId, dots: Dots, onPhoto: boolean): Zoom {
  if (id === "all") return FULL_VIEW;
  const [x, y] = anchor(dots, id);
  const scale = id === "earring" || id === "ring" ? 2.8 : 1.9;
  const drop = id === "necklace" ? (onPhoto ? 0.06 : 0.12) : id === "earring" ? 0.03 : 0;
  const origin = (center: number) => {
    const value = (center * scale - 0.5) / (scale - 1);
    return `${(Math.min(1, Math.max(0, value)) * 100).toFixed(3)}%`;
  };
  return { id, scale, origin: `${origin(x)} ${origin(y + drop)}` };
}
