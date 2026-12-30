"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { RingSizeSelect } from "@/components/ring-size-select";
import { useCart } from "@/lib/browser-store";
import { usePrices } from "@/lib/price-store";
import { materialOf, products, won } from "@/lib/products";

export function CartButton() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { cart, changeSize, removeFromCart } = useCart();

  // Next.js는 떠난 화면을 숨겨 둡니다. 돌아왔을 때 장바구니가 열려 있지 않게 닫습니다.
  useLayoutEffect(() => () => setOpen(false), []);

  const prices = usePrices();
  const rows = cart.flatMap((item, index) => {
    const product = products.find((p) => p.slug === item.slug);
    return product ? [{ index, product, metal: item.metal, size: item.size, price: prices[product.slug].now }] : [];
  });
  const total = rows.reduce((sum, row) => sum + row.price, 0);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div onKeyDown={(event) => event.key === "Escape" && open && close()}>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`장바구니, ${rows.length}개 담김`}
        className="flex h-11 items-center gap-1.5 pr-1.5 pl-2.5"
      >
        <Icon name="cart" />
        <span className="min-w-3.5 text-[14px] leading-[22px] font-medium">{rows.length}</span>
      </button>

      {open && (
        <div
          role="region"
          aria-label="장바구니"
          className="absolute top-full right-[max(24px,calc(50%-640px))] z-30 flex w-[min(400px,calc(100%-48px))] flex-col gap-4 border border-line-strong bg-paper p-6 shadow-[0_18px_40px_rgba(44,26,36,0.14)]"
        >
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[18px] font-medium">장바구니</h2>
            <button type="button" onClick={close} className="h-11 text-[15px] text-muted">
              닫기
            </button>
          </div>

          {rows.length === 0 ? (
            <p className="text-muted">아직 담은 주얼리가 없습니다.</p>
          ) : (
            <>
              <ul className="-mx-3 max-h-[clamp(180px,100svh-350px,460px)] overflow-y-auto px-3">
                {rows.map(({ index, product, metal, size, price }) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-4 border-t border-line py-3"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium">{product.name}</span>
                      <span className="text-[14px] text-muted">{materialOf(product, metal)}</span>
                      {product.kind === "ring" && (
                        <RingSizeSelect
                          aria-label={`${product.name} 호수`}
                          placeholder="호수 선택"
                          size={size}
                          onSize={(value) => changeSize(index, value)}
                          aria-invalid={size === null}
                          className={`mt-2 h-11 w-[126px] px-2.5 ${size === null ? "text-wine" : ""}`}
                        />
                      )}
                    </span>
                    <span className="flex flex-none items-center gap-3.5">
                      <span>{won(price)}</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(index)}
                        aria-label={`${product.name} 빼기`}
                        className="h-11 text-[14px] text-wine"
                      >
                        빼기
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="flex items-baseline justify-between border-t border-ink pt-4">
                <span>합계</span>
                <span className="text-[22px] font-medium">{won(total)}</span>
              </p>
              <Link
                href="/checkout"
                className="flex h-[54px] items-center justify-center bg-wine text-[17px] font-medium text-white hover:text-white"
              >
                주문하기
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
