import Link from "next/link";
import { Suspense } from "react";
import { CartButton } from "@/components/cart-button";
import { Logo } from "@/components/logo";
import { MemberLink } from "@/components/member/member-link";
import { SectionLink } from "@/components/section-link";
import { KINDS } from "@/lib/products";

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-line bg-paper">
      <div className="mx-auto grid max-w-[1360px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-8 px-5 py-3.5 max-md:gap-x-2 md:px-10 nav:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <nav
          aria-label="주요 메뉴"
          className="order-3 col-span-full flex flex-wrap gap-x-6 text-[15px] leading-[44px] font-medium max-md:justify-between max-md:gap-x-2 nav:order-none nav:col-span-1 nav:gap-x-7"
        >
          {Object.entries(KINDS).map(([kind, label]) => (
            <SectionLink key={kind} href={`/?kind=${kind}#shop`}>
              {label}
            </SectionLink>
          ))}
          <Link href="/try-on" className="text-wine">
            가상 시착
          </Link>
        </nav>
        <Logo />
        <div className="flex items-center justify-end">
          <Suspense>
            <MemberLink />
          </Suspense>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
