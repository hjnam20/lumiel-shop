import Image from "next/image";
import { WearLayer } from "@/components/wear-layer";
import type { Metal, Product } from "@/lib/products";
import { closeUp, modelImage, SCENE_OF, wearParts } from "@/lib/wear-layers";

/** 4:5 칸을 채우는 착용 사진. 걸친 자리만 확대해서 보여 줍니다. */
export function WornView({
  product,
  metal = product.metal,
  metals = [metal],
  alt = "",
  boxSizes,
  eager = false,
}: {
  product: Product;
  metal?: Metal;
  /** 미리 받아 둘 소재 색상. 색상을 바꿀 때 주얼리가 깜빡 사라지지 않습니다. */
  metals?: Metal[];
  alt?: string;
  /** 이 칸이 화면에서 차지하는 너비 */
  boxSizes: { mobileVw: number; desktopPx: number };
  eager?: boolean;
}) {
  const { zoom, style } = closeUp(product.kind);
  const stageSizes = {
    mobileVw: Math.ceil(boxSizes.mobileVw * zoom),
    desktopPx: Math.ceil(boxSizes.desktopPx * zoom),
  };
  return (
    <span className="absolute block" style={style}>
      <Image
        src={modelImage(SCENE_OF[product.kind])}
        alt={alt}
        fill
        loading={eager ? "eager" : "lazy"}
        sizes={`(max-width: 767px) ${stageSizes.mobileVw}vw, ${stageSizes.desktopPx}px`}
        className="object-cover"
      />
      {metals.map((value) => (
        <span key={value} className={value === metal ? "contents" : "hidden"}>
          {wearParts(product.key, value).map((part) => (
            <WearLayer key={part.src} part={part} stageSizes={stageSizes} eager={eager} />
          ))}
        </span>
      ))}
    </span>
  );
}
