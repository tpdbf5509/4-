import { useState } from "react";
import { WEAPONMASTER_NAME, WEAPONMASTER_TITLE, WM_TRAIN_NAMES, WM_BY_ID, WM_BASIC, WM_KEYS, WM_MENU_ACT, wmSkillName, wmSkillCd } from "./game/weaponmasterData.js";
import { wmIconStyle } from "./game/weaponmasterArt.js";

/* Weapon Master 008 칸(12월 6일 — 격자 연습장에만). 틀은 다른 히든 직업 칸(.gm-bar)과 같다.
   슬롯 칸을 누르면 그 무기에 명령(손에 든 무기면 손에서 쓴다), 오른쪽 클릭이면 그 무기를 손에 든다 */
const KIND = { sword: "검", bow: "활", staff: "지팡이" };
const cdText = (cd) => (cd >= 10 ? Math.ceil(cd) : cd.toFixed(1));

export function WeaponmasterBar({ v, keyOf: key, onUse, onHand, onMenu, onFire, part }) {   // part: "stat"(이름 · 메뉴 · 메모) · "skills"(슬롯 칸만) · 없으면 둘 다(연습장)
  const handW = WM_BY_ID[v.slots[v.hand]], basic = WM_BASIC[handW?.kind || "sword"];
  const skills = (
    <div className="gm-skills">
        <button type="button" className="gm-skill" onPointerDown={(e) => { e.preventDefault(); onFire(); }} title={`${basic.name} — 손에 든 ${handW?.name || ""}`}>
          <span className="gm-ico" style={wmIconStyle(handW?.id, 40)} />
          <span className="gm-label">{basic.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {v.slots.map((id, i) => {
          const w = WM_BY_ID[id], cd = v.cd[id] || 0, away = v.away[i], hand = i === v.hand;
          return (
            <button key={id} type="button" className={`gm-skill wm-slot ${cd > 0 || away ? "wait" : ""} ${hand ? "hand" : ""}`}
              onPointerDown={(e) => { if (e.button === 2) return; e.preventDefault(); onUse(i); }}
              onContextMenu={(e) => { e.preventDefault(); onHand(i); }}
              title={`${i + 1}번 ${w.name} — ${wmSkillName(w)}(대기 ${wmSkillCd(w)}초). 오른쪽 클릭: 손에 들기`}>
              <span className="gm-ico" style={wmIconStyle(id, 40)}>{cd > 0 && <b>{cdText(cd)}</b>}</span>
              <span className="gm-label">{w.name}</span>
              {key(WM_KEYS[i]) && <kbd>{key(WM_KEYS[i])}</kbd>}
              {hand && <i className="wm-hand">손</i>}
            </button>
          );
        })}
      </div>
  );
  if (part === "skills") return <div className="gm-bar side wm-bar">{skills}</div>;
  return (
    <div className="gm-bar wm-bar">
      <div className="gm-top">
        <span className="gm-name">{WEAPONMASTER_NAME} <em>{WEAPONMASTER_TITLE} · 직업 레벨 {v.lv || 1}</em></span>
        <button type="button" className="wm-menu-btn" onClick={onMenu}>무기 메뉴{key(WM_MENU_ACT) && <kbd>{key(WM_MENU_ACT)}</kbd>}</button>
      </div>
      {part !== "stat" && skills}
      <p className="gm-notes wm-train">{WM_TRAIN_NAMES.map((n, i) => `${n} ${(v.tr?.[i] || [0])[0]}`).join(" · ")}</p>
      <p className="gm-notes">손에 든 무기 {handW?.name} · 평타 {basic.name}{v.next >= 0 ? ` · ${WM_BY_ID[v.slots[v.next]]?.name} 돌아오면 든다` : ""}{v.fight ? " · 전투 중" : ""}
        {handW?.id === "aw_flame" ? ` · 불똥 ${v.emb}` : ""}{v.buff > 0 ? ` · 멸계의 연격 ${Math.ceil(v.buff)}초` : ""}{v.win > 0 ? " · 반격! 같은 키 대검 낙하 · 평타 검기" : ""}{v.pierce ? ` · 관통 표식 ${v.pierce}` : ""}{v.re ? ` · 같은 키로 ${v.re === 2 && handW?.id === "aw_lava_bow" ? "강화 화살" : `${v.re}단계`}` : ""}</p>
    </div>
  );
}

/* 무기 메뉴 — 기본 화면(원형으로 펼친 슬롯, 누르면 손에 든다)과 무기 선택 탭(보유 무기 → 슬롯 1~8 편집, 비전투에서만). 상점 틀(.shop) */
export function WeaponmasterMenu({ v, keyOf: key, onHand, onSlots, onShow, onClose }) {
  const [tab, setTab] = useState("ring");
  const [draft, setDraft] = useState(null);           // 편집 중인 슬롯(적용 전)
  const [sel, setSel] = useState(-1);
  const list = draft || v.slots;
  const R = 104, n = v.slots.length;
  const add = (id) => {
    const cur = [...list];
    if (cur.includes(id)) { setSel(cur.indexOf(id)); return; }
    if (sel >= 0 && sel < cur.length) cur[sel] = id;
    else if (cur.length < v.max) cur.push(id);
    else return;
    setDraft(cur);
  };
  const move = (d) => {
    if (sel < 0 || sel + d < 0 || sel + d >= list.length) return;
    const cur = [...list]; [cur[sel], cur[sel + d]] = [cur[sel + d], cur[sel]];
    setDraft(cur); setSel(sel + d);
  };
  const drop = () => { if (sel < 0 || list.length <= 1) return; setDraft(list.filter((_, i) => i !== sel)); setSel(-1); };
  const changed = draft && draft.join() !== v.slots.join();
  return (
    <div className="shop wm-menu" role="dialog" aria-label="무기 메뉴">
      <div className="shop-top">
        <div className="shop-title"><b>무기 메뉴</b><span>슬롯 {v.slots.length}/{v.max} · 손에 든 무기 {WM_BY_ID[v.slots[v.hand]]?.name}</span></div>
        <label className="wm-show"><input type="checkbox" checked={!!v.show} onChange={(e) => onShow(e.target.checked)} /> 등 뒤 무기 표시</label>
        <button type="button" className="shop-x" onClick={onClose} aria-label="닫기">×</button>
      </div>
      <div className="shop-body">
        <div className="shop-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "ring"} className={tab === "ring" ? "on" : ""} onClick={() => setTab("ring")}>손에 들기</button>
          <button type="button" role="tab" aria-selected={tab === "pick"} className={tab === "pick" ? "on" : ""} onClick={() => setTab("pick")}>무기 선택</button>
        </div>
        {tab === "ring" ? (
          <div className="wm-ring" style={{ width: R * 2 + 76, height: R * 2 + 76 }}>
            {v.slots.map((id, i) => {
              const a = -Math.PI / 2 + (i / n) * Math.PI * 2, w = WM_BY_ID[id];
              return (
                <button key={id} type="button" className={`wm-ring-btn ${i === v.hand ? "on" : ""} ${v.away[i] ? "away" : ""}`}
                  style={{ left: R + 38 + Math.cos(a) * R - 34, top: R + 38 + Math.sin(a) * R - 34 }} onClick={() => onHand(i)} title={`${w.name} 손에 들기`}>
                  <span style={wmIconStyle(id, 40)} />
                  <small>{i + 1} {w.name}</small>
                </button>
              );
            })}
            <p className="wm-ring-mid">{WM_BY_ID[v.slots[v.hand]]?.name}<small>{KIND[WM_BY_ID[v.slots[v.hand]]?.kind]} · 평타 {WM_BASIC[WM_BY_ID[v.slots[v.hand]]?.kind]?.name}</small></p>
          </div>
        ) : (
          <>
            {v.fight && <p className="shop-result no">전투 중에는 슬롯을 바꿀 수 없습니다. 목록만 볼 수 있습니다.</p>}
            <div className="wm-pick">
              <div>
                <h3 className="shop-h">보유 무기 <small>누르면 고른 슬롯에 넣는다</small></h3>
                <div className="wm-own">
                  {v.own.map((id) => {
                    const w = WM_BY_ID[id], on = list.includes(id);
                    return (
                      <button key={id} type="button" className={`wm-own-btn ${on ? "on" : ""}`} disabled={v.fight} onClick={() => add(id)}>
                        <span style={wmIconStyle(id, 32)} />
                        <span><b>{w.name}</b><small>{KIND[w.kind]} · {wmSkillName(w)} {wmSkillCd(w)}초{w.inherit ? " · 계승" : " · 각성"}</small></span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <h3 className="shop-h">슬롯 <small>손에 든 무기도 한 칸</small></h3>
                <ol className="wm-slots">
                  {Array.from({ length: v.max }, (_, i) => {
                    const id = list[i], w = WM_BY_ID[id];
                    return (
                      <li key={i}>
                        <button type="button" className={`wm-slot-row ${sel === i ? "on" : ""}`} disabled={v.fight || !w} onClick={() => setSel(sel === i ? -1 : i)}>
                          <kbd>{key(WM_KEYS[i]) || i + 1}</kbd>
                          {w ? <><span style={wmIconStyle(id, 28)} /><b>{w.name}</b></> : <em>빈 슬롯</em>}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="shop-btns wm-edit">
                  <button type="button" className="shop-btn" disabled={v.fight || sel <= 0} onClick={() => move(-1)}>앞으로</button>
                  <button type="button" className="shop-btn" disabled={v.fight || sel < 0 || sel >= list.length - 1} onClick={() => move(1)}>뒤로</button>
                  <button type="button" className="shop-btn" disabled={v.fight || sel < 0 || list.length <= 1} onClick={drop}>빼기</button>
                  <button type="button" className="shop-btn main" disabled={v.fight || !changed} onClick={() => { onSlots(list); setDraft(null); setSel(-1); }}>적용</button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
