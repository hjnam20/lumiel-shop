/** 받는 분과 배송지. 전화번호는 숫자만 저장합니다. */
export type Address = {
  recipient: string;
  phone: string;
  postcode: string;
  address: string;
  addressDetail: string;
};

export type Shipping = Address & { memo: string };

export const EMPTY_ADDRESS: Address = {
  recipient: "",
  phone: "",
  postcode: "",
  address: "",
  addressDetail: "",
};

const MAX_MEMO = 100;

const text = (value: unknown, name: string): string => {
  const found = (value as Record<string, unknown> | null)?.[name];
  return typeof found === "string" ? found.trim() : "";
};

/** 앞뒤 빈칸을 지우고 확인합니다. 빠지거나 잘못된 것이 있으면 null입니다. */
export function cleanAddress(value: unknown): Address | null {
  const address: Address = {
    recipient: text(value, "recipient"),
    phone: text(value, "phone").replace(/\D/g, ""),
    postcode: text(value, "postcode"),
    address: text(value, "address"),
    addressDetail: text(value, "addressDetail"),
  };
  const valid =
    address.recipient.length >= 1 &&
    address.recipient.length <= 40 &&
    /^0\d{8,10}$/.test(address.phone) &&
    /^\d{5}$/.test(address.postcode) &&
    address.address.length >= 1 &&
    address.address.length <= 200 &&
    address.addressDetail.length <= 100;
  return valid ? address : null;
}

export function cleanShipping(value: unknown): Shipping | null {
  const address = cleanAddress(value);
  const memo = text(value, "memo");
  return address && memo.length <= MAX_MEMO ? { ...address, memo } : null;
}

/** 01012345678 → 010-1234-5678 */
export function formatPhone(phone: string): string {
  return phone.replace(/^(02|0\d\d)(\d{3,4})(\d{4})$/, "$1-$2-$3");
}
