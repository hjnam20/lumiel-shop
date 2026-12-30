import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="LUMIEL 홈"
      className="pl-[0.24em] font-mark text-[29px] leading-[44px] tracking-[0.24em]"
    >
      LUMIEL
    </Link>
  );
}
