/* 「자세히 보기」 — 긴 설명은 접어 두고 누르면 창 안에 작은 팝업으로 펼친다(12월 13일 사용자).
   팝업은 가장 가까운 자리 잡힌 창(.shop · 이벤트 창) 안에 뜬다. 바깥이나 닫기를 누르면 닫힌다 */
import { useState } from "react";
import "./winter-event.css";

export default function MoreInfo({ title, children, label = "자세히 보기" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="more-btn" onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <div className="more-veil" onClick={() => setOpen(false)}>
          <div className="more-pop" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
            <header><b>{title}</b><button type="button" aria-label="닫기" onClick={() => setOpen(false)}>×</button></header>
            <div className="more-body">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}
