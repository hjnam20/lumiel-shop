export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-serif text-[clamp(32px,3vw,42px)] leading-[1.3] tracking-[-0.01em]">
      {children}
    </h1>
  );
}
