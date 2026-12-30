"use client";

import { PhotoLabel } from "@/components/try-on/photo-upload";
import type { Scene } from "@/lib/wear-layers";

const GUIDE: Record<Scene, { title: string; text: string }> = {
  face: {
    title: "점 세 개를 맞춰 주세요",
    text: "점을 끌어 양쪽 귓불과 목 아래 가운데에 놓으면 크기와 각도가 함께 맞춰집니다.",
  },
  hand: {
    title: "점 네 개를 맞춰 주세요",
    text: "점을 끌어 반지 낄 마디의 양 끝과 손목의 양 끝에 놓으면 크기와 각도가 함께 맞춰집니다.",
  },
};

export function PhotoFitPanel({
  scene,
  size,
  onSize,
  dotsShown,
  onToggleDots,
  onReset,
  onFile,
  error,
}: {
  scene: Scene;
  size: number;
  onSize: (size: number) => void;
  dotsShown: boolean;
  onToggleDots: () => void;
  onReset: () => void;
  onFile: (file: File) => void;
  error: string;
}) {
  return (
    <div className="flex flex-col gap-4 bg-rose p-5 md:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[17px] font-medium">{GUIDE[scene].title}</h2>
        <p className="text-[15px] leading-[1.7]">{GUIDE[scene].text}</p>
      </div>
      <label className="flex min-h-11 items-center gap-4 text-[15px]">
        <span className="flex-none">주얼리 크기</span>
        <input
          type="range"
          min="0.6"
          max="1.6"
          step="0.01"
          value={size}
          onChange={(event) => onSize(Number(event.target.value))}
          className="h-11 min-w-0 flex-1 accent-wine"
        />
      </label>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={onToggleDots}
          className="h-12 bg-wine px-6 text-[15px] font-medium text-white"
        >
          {dotsShown ? "다 맞췄어요" : "점 다시 맞추기"}
        </button>
        <button type="button" onClick={onReset} className="h-12 border-b border-ink text-[15px]">
          처음 위치로
        </button>
        <PhotoLabel
          label="다른 사진 고르기"
          onFile={onFile}
          className="relative inline-flex h-12 items-center overflow-hidden border-b border-ink text-[15px]"
        >
          다른 사진 고르기
        </PhotoLabel>
      </div>
      <p aria-live="polite" className="text-[15px] text-wine empty:hidden">
        {error}
      </p>
    </div>
  );
}
