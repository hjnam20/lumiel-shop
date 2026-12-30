import { formatTime } from "@/lib/date";
import type { PaidOrder } from "@/lib/server/checkouts";
import { formatPhone, type Shipping } from "@/lib/shipping";

export const ORDER_HEADING = "font-serif text-[26px] leading-[1.4]";
const LIST =
  "grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-line pt-5 text-[15px]";

/** 이름과 주소가 들어 있어 주문한 사람에게만 보여 줘야 합니다. */
export function ShippingInfo({ shipping }: { shipping: Shipping }) {
  return (
    <section aria-labelledby="shipping-title" className="flex flex-col gap-5">
      <h2 id="shipping-title" className={ORDER_HEADING}>
        받는 분과 배송지
      </h2>
      <dl className={LIST}>
        <dt className="text-muted">받는 분</dt>
        <dd className="break-words">{shipping.recipient}</dd>
        <dt className="text-muted">휴대폰 번호</dt>
        <dd>{formatPhone(shipping.phone)}</dd>
        <dt className="text-muted">주소</dt>
        <dd className="break-words">
          ({shipping.postcode}) {shipping.address} {shipping.addressDetail}
        </dd>
        {shipping.memo && (
          <>
            <dt className="text-muted">배송 메모</dt>
            <dd className="break-words">{shipping.memo}</dd>
          </>
        )}
      </dl>
    </section>
  );
}

export function PaymentInfo({ order }: { order: PaidOrder }) {
  return (
    <section aria-labelledby="payment-title" className="flex flex-col gap-5">
      <h2 id="payment-title" className={ORDER_HEADING}>
        주문 정보
      </h2>
      <dl className={LIST}>
        <dt className="text-muted">주문 시각</dt>
        <dd>{formatTime(order.paidAt)}</dd>
        <dt className="text-muted">결제수단</dt>
        <dd>{order.amount === 0 ? "적립금" : (order.method ?? "확인 중")}</dd>
        <dt className="text-muted">주문번호</dt>
        <dd className="break-all">{order.orderNo}</dd>
      </dl>
    </section>
  );
}

export function ReceiptLink({ order }: { order: PaidOrder }) {
  if (!order.receiptUrl?.startsWith("https://")) return null;
  return (
    <a
      href={order.receiptUrl}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-14 items-center border border-wine px-9 text-[17px] font-medium text-wine"
    >
      영수증 보기
    </a>
  );
}
