"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { startCheckout } from "@/app/checkout/actions";
import { OrderLines, OrderTotal } from "@/components/checkout/order-lines";
import { AGREEMENT_ID, METHODS_ID, useTossWidgets } from "@/components/checkout/use-toss-widgets";
import { Field } from "@/components/field";
import { RingSizeSelect } from "@/components/ring-size-select";
import { rememberOrder, useCart, useIsMember } from "@/lib/browser-store";
import { needsSize, orderTotal, toOrderLines, type CartItem } from "@/lib/order";
import { refreshPrices, usePrices } from "@/lib/price-store";
import { materialOf, products } from "@/lib/products";

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "";

const noChange = () => () => {};

/** 장바구니는 브라우저에만 있어서, 브라우저에서 읽은 뒤에 화면을 정합니다. */
export function Checkout() {
  const inBrowser = useSyncExternalStore(noChange, () => true, () => false);
  const { cart, changeSize } = useCart();

  if (!inBrowser) return <div className="min-h-[640px]" />;
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6">
        <p className="text-[17px]">아직 담은 주얼리가 없습니다.</p>
        <Link
          href="/#shop"
          className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
        >
          주얼리 보러 가기
        </Link>
      </div>
    );
  }
  return <CheckoutForm cart={cart} changeSize={changeSize} />;
}

function CheckoutForm({
  cart,
  changeSize,
}: {
  cart: CartItem[];
  changeSize: (index: number, size: number | null) => void;
}) {
  const lines = toOrderLines(cart, usePrices());
  const total = orderTotal(lines);
  const { toss, failed } = useTossWidgets(CLIENT_KEY, total);
  const isMember = useIsMember();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const pay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!toss || busy) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");

    setBusy(true);
    setNote("");
    try {
      // 가상계좌는 입금 확인 알림을 받는 기능이 있어야 해서 아직 받지 않습니다.
      const { method } = await toss.methods.getSelectedPaymentMethod();
      if (method === "VIRTUAL_ACCOUNT") {
        setNote("가상계좌는 아직 쓸 수 없습니다. 다른 결제수단을 골라 주세요.");
        return;
      }

      const shipping = {
        recipient: text("recipient"),
        phone: text("phone"),
        postcode: text("postcode"),
        address: text("address"),
        addressDetail: text("addressDetail"),
        memo: text("memo"),
      };
      const started = await startCheckout(cart, shipping);
      if (!started.ok) {
        setNote(started.message);
        return;
      }
      if (started.amount !== total) {
        await refreshPrices();
        setNote("방금 가격이 바뀌었습니다. 새 금액을 확인하고 다시 눌러 주세요.");
        return;
      }

      rememberOrder(started.orderNo);
      await toss.widgets.requestPayment({
        orderId: started.orderNo,
        orderName: started.orderName,
        customerName: shipping.recipient,
        customerMobilePhone: shipping.phone.replace(/\D/g, ""),
        successUrl: `${window.location.origin}/checkout/confirm`,
        failUrl: `${window.location.origin}/checkout/fail`,
      });
    } catch (error) {
      setNote(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  const unsized = cart.flatMap((item, index) => {
    const product = products.find(({ slug }) => slug === item.slug);
    return product && needsSize(item)
      ? [{ index, label: `${product.name} (${materialOf(product, item.metal)})` }]
      : [];
  });

  return (
    <form onSubmit={pay} className="grid items-start gap-12 nav:grid-cols-[minmax(0,1fr)_380px] xl:gap-x-20">
      <div className="flex min-w-0 flex-col gap-12">
        {!isMember && (
          <p className="-mb-4 text-[15px]">
            회원이라면{" "}
            <Link href="/login?next=/checkout" className="font-medium text-wine">
              로그인
            </Link>
            하고 주문해 주세요. 비회원도 주문할 수 있습니다.
          </p>
        )}
        <fieldset className="flex flex-col gap-5">
          <legend className="mb-5 font-serif text-[26px] leading-[1.4]">받는 분과 배송지</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="받는 분" name="recipient" autoComplete="name" maxLength={40} required />
            <Field
              label="휴대폰 번호"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="010-0000-0000"
              pattern="0[\d\- ]{8,14}"
              title="숫자로 된 전화번호를 적어 주세요."
              required
            />
          </div>
          <Field
            label="우편번호"
            name="postcode"
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="\d{5}"
            maxLength={5}
            title="숫자 다섯 자리를 적어 주세요."
            className="sm:max-w-[200px]"
            required
          />
          <Field label="주소" name="address" autoComplete="address-line1" maxLength={200} required />
          <Field
            label="상세 주소 (선택)"
            name="addressDetail"
            autoComplete="address-line2"
            maxLength={100}
          />
          <Field label="배송 메모 (선택)" name="memo" maxLength={100} />
        </fieldset>

        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className="font-serif text-[26px] leading-[1.4]">
            결제수단
          </h2>
          {!CLIENT_KEY && (
            <Notice>
              결제 키가 아직 없습니다. 프로젝트 폴더의 .env.local에 토스페이먼츠 테스트 키를 넣고
              서버를 다시 켜 주세요.
            </Notice>
          )}
          {failed && (
            <Notice>결제수단을 불러오지 못했습니다. 새로 고침해도 같으면 결제 키를 확인해 주세요.</Notice>
          )}
          {CLIENT_KEY && !failed && !toss && <Notice>결제수단을 불러오고 있습니다.</Notice>}
          {/* 토스페이먼츠가 안쪽 여백까지 그리므로, 글자 줄에 맞게 바깥으로 넓힙니다. */}
          <div className="-mx-5 md:-mx-7">
            <div id={METHODS_ID} />
            <div id={AGREEMENT_ID} />
          </div>
        </section>
      </div>

      <section
        aria-labelledby="summary-title"
        className="flex min-w-0 flex-col gap-5 border border-line-strong p-6 nav:sticky nav:top-8"
      >
        <h2 id="summary-title" className="font-serif text-[22px] leading-[1.4]">
          주문 상품
        </h2>
        <OrderLines lines={lines} />

        {unsized.length > 0 && (
          <div className="flex flex-col gap-3 bg-rose p-4">
            <p className="text-[15px] font-medium text-wine">반지 호수를 골라 주세요</p>
            {unsized.map(({ index, label }) => (
              <label key={index} className="flex items-center justify-between gap-3 text-[15px]">
                <span>{label}</span>
                <RingSizeSelect
                  placeholder="호수 선택"
                  size={null}
                  onSize={(size) => changeSize(index, size)}
                  className="h-11 w-[126px] flex-none px-2.5"
                  required
                />
              </label>
            ))}
          </div>
        )}

        <OrderTotal amount={total} />
        <button
          type="submit"
          disabled={!toss || busy}
          className="h-[58px] bg-wine text-[17px] font-medium text-white disabled:cursor-default disabled:bg-[#a9949d]"
        >
          {busy ? "결제를 준비하고 있습니다" : "결제하기"}
        </button>
        <p aria-live="polite" className="-mt-2 min-h-6 text-[15px] text-wine">
          {note}
        </p>
      </section>
    </form>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 bg-rose p-5 text-[15px]">{children}</p>;
}

/** 토스페이먼츠 오류에는 구매자에게 그대로 보여 줄 수 있는 한국어 설명이 들어 있습니다. */
function messageOf(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    if (error.code === "USER_CANCEL") return "결제를 취소했습니다.";
    if ("message" in error && typeof error.message === "string") return error.message;
  }
  console.error(error);
  return "결제를 시작하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
}
