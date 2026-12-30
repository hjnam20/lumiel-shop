"use client";

import { useRef, useState } from "react";
import { Field } from "@/components/field";
import type { Address } from "@/lib/shipping";

// 카카오 우편번호 서비스: https://postcode.map.kakao.com/guide
const SEARCH_SCRIPT = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

type Found = {
  zonecode: string;
  userSelectedType: "R" | "J";
  roadAddress: string;
  jibunAddress: string;
  buildingName: string;
};
type Search = {
  Postcode: new (options: {
    oncomplete: (found: Found) => void;
    onresize: (size: { height: number }) => void;
    width: string;
    height: string;
  }) => { embed: (element: HTMLElement) => void };
};

let loading: Promise<Search> | null = null;

/** 주소 찾기를 누를 때 한 번만 불러옵니다. */
function loadSearch(): Promise<Search> {
  loading ??= new Promise<Search>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SEARCH_SCRIPT;
    script.onload = () => {
      const { kakao } = window as unknown as { kakao?: Search };
      if (kakao?.Postcode) resolve(kakao);
      else reject(new Error("주소 찾기를 쓸 수 없습니다."));
    };
    script.onerror = () => reject(new Error("주소 찾기를 불러오지 못했습니다."));
    document.head.append(script);
  }).catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
}

export function AddressFields({
  value,
  onChange,
}: {
  value: Address;
  /** 주소를 찾는 동안 다른 칸을 고쳐도 지워지지 않게, 바꾸는 순간의 값에 더합니다. */
  onChange: (update: (now: Address) => Address) => void;
}) {
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const detail = useRef<HTMLInputElement>(null);
  const change = (part: Partial<Address>) => onChange((now) => ({ ...now, ...part }));

  const search = async () => {
    if (searching) {
      setSearching(false);
      return;
    }
    setFailed(false);
    setSearching(true);
    try {
      const { Postcode } = await loadSearch();
      const element = box.current;
      if (!element) return;
      element.replaceChildren();
      new Postcode({
        width: "100%",
        height: "100%",
        onresize: ({ height }) => {
          element.style.height = `${Math.min(Math.max(height, 420), 560)}px`;
        },
        oncomplete: ({ zonecode, userSelectedType, roadAddress, jibunAddress, buildingName }) => {
          const road = buildingName ? `${roadAddress} (${buildingName})` : roadAddress;
          change({
            postcode: zonecode,
            address: userSelectedType === "R" ? road : jibunAddress,
            addressDetail: "",
          });
          setSearching(false);
          detail.current?.focus();
        },
      }).embed(element);
    } catch (error) {
      console.error(error);
      setSearching(false);
      setFailed(true);
    }
  };

  const bind = (name: keyof Address) => ({
    name,
    value: value[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => change({ [name]: event.target.value }),
  });

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field {...bind("recipient")} label="받는 분" autoComplete="name" maxLength={40} required />
        <Field
          {...bind("phone")}
          label="휴대폰 번호"
          type="tel"
          autoComplete="tel"
          placeholder="010-0000-0000"
          pattern="0[\d\- ]{8,14}"
          title="숫자로 된 전화번호를 적어 주세요."
          required
        />
      </div>
      <div className="flex items-end gap-2.5">
        <Field
          {...bind("postcode")}
          label="우편번호"
          autoComplete="postal-code"
          inputMode="numeric"
          pattern="\d{5}"
          maxLength={5}
          title="숫자 다섯 자리를 적어 주세요."
          className="min-w-0 flex-1 sm:max-w-[200px]"
          required
        />
        <button
          type="button"
          onClick={search}
          aria-expanded={searching}
          className="h-[52px] flex-none border border-wine px-5 font-medium text-wine"
        >
          {searching ? "닫기" : "주소 찾기"}
        </button>
      </div>
      {failed && (
        <p role="alert" className="-mt-2 text-[15px] text-wine">
          주소 찾기를 불러오지 못했습니다. 우편번호와 주소를 직접 적어 주세요.
        </p>
      )}
      <div ref={box} hidden={!searching} className="h-[420px] border border-line-strong" />
      <Field
        {...bind("address")}
        label="주소"
        autoComplete="address-line1"
        maxLength={200}
        required
      />
      <Field
        {...bind("addressDetail")}
        ref={detail}
        label="상세 주소 (선택)"
        autoComplete="address-line2"
        maxLength={100}
      />
    </>
  );
}
