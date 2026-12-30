"use client";

import { useEffect, useRef } from "react";

/** 주소가 #id로 끝나면 그 구역으로 내려갑니다. 구역이 나중에 채워지는 화면에서는 Next.js가 찾지 못해 맨 위에 머뭅니다. */
export function ScrollToHash({ id }: { id: string }) {
  // 다른 화면에 갔다가 뒤로 돌아왔을 때는 보던 위치를 그대로 둡니다.
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (window.location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
  }, [id]);
  return null;
}
