"use client";

import { useState, useTransition, type FormEvent } from "react";
import { deleteMyAddress, saveMyAddress } from "@/app/(member)/account/actions";
import { AddressFields } from "@/components/address-fields";
import { EMPTY_ADDRESS, formatPhone, type Address } from "@/lib/shipping";

/** 저장한 배송지를 보여 주고, 고치거나 지웁니다. */
export function AddressForm({ saved: first }: { saved: Address | null }) {
  const [saved, setSaved] = useState(first);
  const [editing, setEditing] = useState<Address | null>(null);
  const [note, setNote] = useState("");
  const [busy, start] = useTransition();

  const run = (action: () => Promise<string | null>, next: Address | null, done: string) =>
    start(async () => {
      setNote("");
      const problem = await action();
      if (!problem) {
        setSaved(next);
        setEditing(null);
      }
      setNote(problem ?? done);
    });

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editing) run(() => saveMyAddress(editing), editing, "배송지를 저장했습니다.");
  };

  return (
    <section aria-labelledby="address-title" className="mt-6 flex max-w-[640px] flex-col gap-5">
      <h2 id="address-title" className="font-serif text-[26px] leading-[1.4]">
        배송지
      </h2>
      {editing ? (
        <form onSubmit={save} className="flex flex-col gap-5">
          <AddressFields value={editing} onChange={(update) => setEditing((now) => now && update(now))} />
          <div className="flex flex-wrap gap-2.5">
            <button type="submit" disabled={busy} className={`${BUTTON} bg-wine text-white disabled:bg-[#a9949d]`}>
              {busy ? "저장하고 있습니다" : "저장하기"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className={`${BUTTON} border border-wine text-wine`}>
              그만두기
            </button>
          </div>
        </form>
      ) : (
        <>
          {saved ? (
            <address className="flex flex-col gap-1 not-italic">
              <span className="font-medium">{saved.recipient}</span>
              <span>{formatPhone(saved.phone.replace(/\D/g, ""))}</span>
              <span className="break-words">
                ({saved.postcode}) {saved.address} {saved.addressDetail}
              </span>
            </address>
          ) : (
            <p className="text-muted">저장한 배송지가 없습니다. 저장하면 주문서에 바로 채워집니다.</p>
          )}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setNote("");
                setEditing(saved ?? EMPTY_ADDRESS);
              }}
              className={`${BUTTON} border border-wine text-wine`}
            >
              {saved ? "고치기" : "배송지 적기"}
            </button>
            {saved && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(deleteMyAddress, null, "배송지를 지웠습니다.")}
                className={`${BUTTON} text-wine disabled:opacity-60`}
              >
                지우기
              </button>
            )}
          </div>
        </>
      )}
      <p role="status" className="min-h-6 text-[15px] text-wine">
        {note}
      </p>
    </section>
  );
}

const BUTTON = "h-[52px] px-8 font-medium disabled:cursor-default";
