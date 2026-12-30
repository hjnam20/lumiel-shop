import Image from "next/image";
import type { WearPart } from "@/lib/wear-layers";

/** 모델 그림 위에 겹치는 주얼리 한 겹. stageSizes는 모델 그림이 화면에서 차지하는 너비입니다. */
export function WearLayer({
  part,
  stageSizes,
  eager = false,
}: {
  part: WearPart;
  stageSizes: { mobileVw: number; desktopPx: number };
  eager?: boolean;
}) {
  const { src, width, height, share, style } = part;
  return (
    <Image
      src={src}
      alt=""
      width={width}
      height={height}
      sizes={`(max-width: 767px) ${Math.ceil(stageSizes.mobileVw * share)}vw, ${Math.ceil(stageSizes.desktopPx * share)}px`}
      loading={eager ? "eager" : "lazy"}
      draggable={false}
      className="pointer-events-none absolute max-w-none"
      style={style}
    />
  );
}
