"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { AddressFields } from "@/components/address-fields";
import { startCheckout } from "@/app/checkout/actions";
import { OrderLines, OrderTotal } from "@/components/checkout/order-lines";
import { PointsField, usablePoints } from "@/components/checkout/points-field";
import { AGREEMENT_ID, METHODS_ID, useTossWidgets } from "@/components/checkout/use-toss-widgets";
import { Field } from "@/components/field";
import { RingSizeSelect } from "@/components/ring-size-select";
import { rememberOrder, useCart } from "@/lib/browser-store";
import { needsSize, orderTotal, toOrderLines, type CartItem } from "@/lib/order";
import { refreshPrices, usePrices } from "@/lib/price-store";
import { materialOf, products } from "@/lib/products";
import { EMPTY_ADDRESS, type Address } from "@/lib/shipping";

const CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "";

/** 로그인한 회원이 저장한 배송지와 쓸 수 있는 적립금. 비회원은 null입니다. */
type Member = { address: Address | null; points: number } | null;

const noChange = () => () => {};

/** 장바구니는 브라우저에만 있어서, 브라우저에서 읽은 뒤에 화면을 정합니다. */
export function Checkout({ member }: { member: Member }) {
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
  return <CheckoutForm cart={cart} changeSize={changeSize} member={member} />;
}

function CheckoutForm({
  cart,
  changeSize,
  member,
}: {
  cart: CartItem[];
  changeSize: (index: number, size: number | null) => void;
  member: Member;
}) {
  const lines = toOrderLines(cart, usePrices());
  const subtotal = orderTotal(lines);
  const [address, setAddress] = useState(member?.address ?? EMPTY_ADDRESS);
  const [balance, setBalance] = useState(member?.points ?? 0);
  const [typedPoints, setTypedPoints] = useState("");
  const points = usablePoints(typedPoints, balance, subtotal);
  const total = subtotal - points;
  const { toss, failed } = useTossWidgets(CLIENT_KEY, total);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const pay = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || (total > 0 && !toss)) return;
    const form = new FormData(event.currentTarget);

    setBusy(true);
    let leaving = false;
    setNote("");
    try {
      // 가상계좌는 입금 확인 알림을 받는 기능이 있어야 해서 아직 받지 않습니다.
      const payment = total > 0 ? toss : null;
      const chosen = await payment?.methods.getSelectedPaymentMethod();
      if (chosen?.method === "VIRTUAL_ACCOUNT") {
        setNote("가상계좌는 아직 쓸 수 없습니다. 다른 결제수단을 골라 주세요.");
        return;
      }

      const started = await startCheckout({
        items: cart,
        shipping: { ...address, memo: String(form.get("memo") ?? "") },
        points,
        keepAddress: form.get("keepAddress") === "on",
        expected: total,
      });
      if (!started.ok) {
        if (started.priceChanged) await refreshPrices();
        if (started.balance !== undefined) setBalance(started.balance);
        setNote(started.message);
        return;
      }

      rememberOrder(started.orderNo);
      if (!payment) {
        // 주문은 이미 끝났으므로, 화면이 바뀔 때까지 버튼을 다시 누르지 못하게 둡니다.
        leaving = true;
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/checkout/complete?order=${started.orderNo}`);
        return;
      }
      await payment.widgets.requestPayment({
        orderId: started.orderNo,
        orderName: started.orderName,
        customerName: address.recipient,
        customerMobilePhone: address.phone.replace(/\D/g, ""),
        successUrl: `${window.location.origin}/checkout/confirm`,
        failUrl: `${window.location.origin}/checkout/fail`,
      });
    } catch (error) {
      setNote(messageOf(error));
    } finally {
      if (!leaving) setBusy(false);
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
        {!member && (
          <p className="-mb-4 text-[15px]">
            회원이라면{" "}
            <Link href="/login?next=/checkout" className="font-medium text-wine">
              로그인
            </Link>
            하고 주문해 주세요. 저장한 배송지와 적립금을 쓸 수 있습니다. 비회원도 주문할 수 있습니다.
          </p>
        )}
        <fieldset className="flex flex-col gap-5">
          <legend className="mb-5 font-serif text-[26px] leading-[1.4]">받는 분과 배송지</legend>
          <p className="bg-rose p-4 text-[15px]">
            연습용이라 배송되지 않습니다. 실제 이름과 주소 대신 지어낸 내용을 적어 주세요.
          </p>
          <AddressFields value={address} onChange={setAddress} />
          <Field label="배송 메모 (선택)" name="memo" maxLength={100} />
          {member && (
            <label className="flex items-start gap-3 text-[15px]">
              <input
                type="checkbox"
                name="keepAddress"
                defaultChecked
                className="mt-0.5 size-5 flex-none accent-wine"
              />
              <span>
                다음 주문에도 이 배송지 쓰기
                <span className="mt-1 block text-[14px] text-muted">내 정보에서 고치거나 지울 수 있습니다.</span>
              </span>
            </label>
          )}
        </fieldset>

        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className="font-serif text-[26px] leading-[1.4]">
            결제수단
          </h2>
          {total === 0 && <Notice>적립금으로 모두 내서 결제수단을 고르지 않아도 됩니다.</Notice>}
          {!CLIENT_KEY && (
            <Notice>
              결제 키가 아직 없습니다. 프로젝트 폴더의 .env.local에 토스페이먼츠 테스트 키를 넣고
              서버를 다시 켜 주세요.
            </Notice>
          )}
          {failed && (
            <Notice>결제수단을 불러오지 못했습니다. 새로 고침해도 같으면 결제 키를 확인해 주세요.</Notice>
          )}
          {CLIENT_KEY && !failed && !toss && total > 0 && <Notice>결제수단을 불러오고 있습니다.</Notice>}
          {/* 토스페이먼츠가 안쪽 여백까지 그리므로, 글자 줄에 맞게 바깥으로 넓힙니다. */}
          <div hidden={total === 0} className="-mx-5 md:-mx-7">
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

        {member && (
          <PointsField
            balance={balance}
            subtotal={subtotal}
            typed={typedPoints}
            onType={setTypedPoints}
          />
        )}
        <OrderTotal amount={total} points={points} />
        <button
          type="submit"
          disabled={busy || (total > 0 && !toss)}
          className="h-[58px] bg-wine text-[17px] font-medium text-white disabled:cursor-default disabled:bg-[#a9949d]"
        >
          {busy ? "결제를 준비하고 있습니다" : total === 0 ? "주문하기" : "결제하기"}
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
