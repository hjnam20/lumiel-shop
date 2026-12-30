import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "결제 실패" };

// 주소에 적힌 설명은 누구나 바꿀 수 있어서, 코드만 읽고 문장은 여기서 고릅니다.
const REASONS: Record<string, string> = {
  PAY_PROCESS_CANCELED: "결제를 취소했습니다.",
  PAY_PROCESS_ABORTED: "결제가 중간에 멈췄습니다. 다시 시도해 주세요.",
  REJECT_CARD_COMPANY: "카드사에서 결제를 거절했습니다. 카드 정보를 확인하거나 다른 결제수단을 골라 주세요.",
  NOT_FOUND_PAYMENT_SESSION: "결제 시간이 지났습니다. 주문서에서 다시 결제해 주세요.",
  ORDER_NOT_FOUND: "주문 내용을 찾지 못했습니다. 주문서에서 다시 결제해 주세요.",
  POINTS_SHORT: "쓸 수 있는 적립금이 모자라서 결제를 멈췄습니다. 주문서에서 적립금을 다시 정해 주세요.",
  AMOUNT_MISMATCH: "주문 금액과 결제 금액이 달라서 결제를 멈췄습니다.",
};

type Props = PageProps<"/checkout/fail">;

export default function FailPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[360px]" />}>
      <FailedOrder searchParams={searchParams} />
    </Suspense>
  );
}

const BUTTON =
  "inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white";

async function FailedOrder({ searchParams }: Pick<Props, "searchParams">) {
  const query = await searchParams;
  const text = (name: string) => (typeof query[name] === "string" ? query[name] : "");
  const code = text("code");

  if (code === "RESULT_UNKNOWN") {
    const again = new URLSearchParams({
      paymentKey: text("paymentKey"),
      orderId: text("orderId"),
      amount: text("amount"),
    });
    return (
      <>
        <PageTitle>결제 결과를 확인하지 못했습니다</PageTitle>
        <p className="text-[17px]">
          결제가 이미 됐을 수 있으니 다시 결제하지 마세요. 아래 버튼을 눌러도 두 번 결제되지 않습니다.
        </p>
        <div>
          {/* 서버에서 처리하고 다른 화면으로 보내는 주소라 Link가 아닌 a를 씁니다. */}
          <a href={`/checkout/confirm?${again}`} className={BUTTON}>
            결과 다시 확인하기
          </a>
        </div>
      </>
    );
  }

  return (
    <>
      <PageTitle>결제하지 못했습니다</PageTitle>
      <p className="text-[17px]">
        {Object.hasOwn(REASONS, code)
          ? REASONS[code]
          : "결제가 승인되지 않았습니다. 잠시 뒤 다시 시도해 주세요."}{" "}
        장바구니는 그대로 있습니다.
      </p>
      <div>
        <Link href="/checkout" className={BUTTON}>
          주문서로 돌아가기
        </Link>
      </div>
    </>
  );
}
