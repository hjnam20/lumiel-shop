"use client";

import type { ComponentProps } from "react";
import { RING_SIZES } from "@/lib/products";

type Props = Omit<ComponentProps<"select">, "size" | "value" | "onChange" | "children"> & {
  /** 고르기 전에 보이는 글 */
  placeholder: string;
  size: number | null;
  onSize: (size: number | null) => void;
};

export function RingSizeSelect({ placeholder, size, onSize, className = "", ...rest }: Props) {
  return (
    <select
      {...rest}
      value={size ?? ""}
      onChange={(event) => onSize(event.target.value ? Number(event.target.value) : null)}
      className={`border border-[#a9949d] bg-paper aria-invalid:border-wine ${className}`}
    >
      <option value="">{placeholder}</option>
      {RING_SIZES.map((value) => (
        <option key={value} value={value}>
          {value}호
        </option>
      ))}
    </select>
  );
}
