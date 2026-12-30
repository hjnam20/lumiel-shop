import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  robots: { index: false },
};

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col gap-10 px-5 pt-12 pb-[104px] md:px-10">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
