import Link from "next/link";
import { Icon } from "@/components/icons";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="-mb-6 inline-flex h-11 items-center gap-2 self-start text-[15px]">
      <Icon name="back" size={18} />
      {children}
    </Link>
  );
}
