import type { Metadata } from "next";
import { Gothic_A1, Gowun_Batang, Marcellus } from "next/font/google";
import { PricesProvider } from "@/lib/price-store";
import { cachedPrices } from "@/lib/server/prices";
import "./globals.css";

// 한글 글꼴은 100개가 넘는 조각으로 나뉘어 있습니다. 미리 받지 않고, 화면에 쓰인 글자 조각만 받습니다.
const gothicA1 = Gothic_A1({
  variable: "--font-gothic-a1",
  weight: ["400", "500"],
  preload: false,
});

const gowunBatang = Gowun_Batang({
  variable: "--font-gowun-batang",
  weight: "400",
  preload: false,
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "LUMIEL", template: "%s | LUMIEL" },
  description:
    "매일 걸치는 한 점부터 오래 간직할 한 점까지. 화면에서 먼저 걸쳐 보고 고르는 주얼리.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${gothicA1.variable} ${gowunBatang.variable} ${marcellus.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <PricesProvider prices={await cachedPrices()}>{children}</PricesProvider>
      </body>
    </html>
  );
}
