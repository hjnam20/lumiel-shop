import Link from "next/link";
import { CartButton } from "@/components/cart-button";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";

export function TryOnHeader() {
  return (
    <header className="relative z-20 border-b border-line bg-paper">
      <div className="mx-auto grid max-w-[1360px] grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-x-2 px-5 py-3.5 md:gap-x-6 md:px-10">
        <Link
          href="/#shop"
          className="inline-flex h-11 min-w-11 items-center gap-2 justify-self-start text-[15px] font-medium"
        >
          <Icon name="back" size={20} />
          <span className="max-sm:sr-only">쇼핑 계속하기</span>
        </Link>
        <Logo />
        <div className="flex justify-end">
          <CartButton />
        </div>
      </div>
    </header>
  );
}
