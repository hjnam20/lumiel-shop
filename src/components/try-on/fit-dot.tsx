"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { Point } from "@/lib/try-on-fit";

const ARROWS: Record<string, Point> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** 사진 위에서 끌어 옮기는 점. 부모 요소가 사진과 같은 크기여야 합니다. */
export function FitDot({
  label,
  point,
  zoomScale,
  onMove,
}: {
  label: string;
  point: Point;
  zoomScale: number;
  onMove: (point: Point) => void;
}) {
  // 잡은 자리와 점 가운데의 차이. 살짝 빗나가게 잡아도 점이 튀지 않습니다.
  const grab = useRef<Point | null>(null);

  const pointerAt = (event: PointerEvent<HTMLButtonElement>): Point => {
    const box = event.currentTarget.parentElement!.getBoundingClientRect();
    return [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.02 : 0.004;
    onMove([point[0] + arrow[0] * step, point[1] + arrow[1] * step]);
  };

  return (
    <button
      type="button"
      aria-label={`${label}. 끌거나 방향키로 옮기기`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const [x, y] = pointerAt(event);
        grab.current = [point[0] - x, point[1] - y];
      }}
      onPointerMove={(event) => {
        if (!grab.current) return;
        const [x, y] = pointerAt(event);
        onMove([x + grab.current[0], y + grab.current[1]]);
      }}
      onLostPointerCapture={() => {
        grab.current = null;
      }}
      onKeyDown={onKeyDown}
      className="absolute -mt-[22px] -ml-[22px] size-11 cursor-grab touch-none rounded-full active:cursor-grabbing"
      style={{
        left: `${point[0] * 100}%`,
        top: `${point[1] * 100}%`,
        transform: `scale(${1 / zoomScale})`,
      }}
    >
      <span className="absolute inset-1.5 rounded-full border-2 border-white shadow-[0_0_0_1px_var(--color-ink),inset_0_0_0_1px_var(--color-ink)]" />
      <span className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full bg-wine shadow-[0_0_0_1.5px_#fff]" />
    </button>
  );
}
