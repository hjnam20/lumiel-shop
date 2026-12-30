"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { Scene } from "@/lib/wear-layers";

/** 라벨 전체를 눌러도, 사진을 끌어다 놓아도 열리도록 투명한 입력칸을 위에 덮습니다. */
export function PhotoLabel({
  label,
  className,
  onFile,
  children,
}: {
  label: string;
  className: string;
  onFile: (file: File) => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`${className} cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-wine`}
    >
      {children}
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

const GUIDE: Record<Scene, string> = {
  face: "정면을 보고, 양쪽 귓불과 목 아래가 함께 보이는 사진이 가장 잘 맞습니다.",
  hand: "손등이 위로 오고, 손가락과 손목이 함께 보이는 사진이 가장 잘 맞습니다.",
};

export function PhotoUpload({
  scene,
  error,
  onFile,
}: {
  scene: Scene;
  error: string;
  onFile: (file: File) => void;
}) {
  return (
    <PhotoLabel
      label="시착할 사진 고르기"
      onFile={onFile}
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-rose p-5 text-center -outline-offset-4 md:p-10"
    >
      <Icon name="camera" size={36} />
      <span className="font-serif text-[30px] leading-[1.4]">사진을 올려 주세요</span>
      <span className="max-w-[24em] leading-[1.7]">{GUIDE[scene]}</span>
      <span className="mt-2 inline-flex h-[52px] items-center bg-wine px-8 font-medium text-white">
        사진 고르기
      </span>
      <span className="text-[14px] text-muted">
        사진은 이 화면에서만 쓰이고 저장되지 않습니다.
      </span>
      <span aria-live="polite" className="min-h-6 text-[15px] text-wine">
        {error}
      </span>
    </PhotoLabel>
  );
}
