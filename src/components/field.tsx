import type { ComponentProps } from "react";

export function Field({
  label,
  className = "",
  ...input
}: { label: string } & ComponentProps<"input">) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-[15px] font-medium">{label}</span>
      <input
        {...input}
        className="h-[52px] w-full border border-[#a9949d] bg-paper px-3.5 placeholder:text-muted"
      />
    </label>
  );
}
