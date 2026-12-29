import { useEffect, useRef, useState } from "react";
import { GUIDE, guideBark, guideNext, guideTalk, guideView } from "./game/guideData.js";

/* 첫 모험 동행 안내(guideData.js) 진행 — 화면 값(me)이 바뀔 때마다 단계를 넘기고, 대화 창 · 말풍선 · 화살표를 정한다.
   단계는 이 기기에 캐릭터 이름별로 남는다. 서버로 보내는 것은 없다 */
const HIDE = /^(race|arena|sandbox|ice|dg-|abyss|guildraid|worldboss)/;   // 진행 칸이 따로 있는 곳 — 안내를 잠깐 숨긴다

export default function useGuide({ me, getGame, seat, name, job, busy, keyName, moveHow, closeAll, open, onDone }) {
  const [at, setAt] = useState(() => { try { return localStorage.getItem(GUIDE.store + name) || ""; } catch { return ""; } });
  const [talk, setTalk] = useState(null);           // 열린 대화 { id, seq }
  const flags = useRef({ heard: false, leveled: false, told: {}, from: null, walked: false });
  const prev = useRef(null), due = useRef(null), hintAt = useRef(0);

  const go = (id) => {
    try { localStorage.setItem(GUIDE.store + name, id); } catch { /* 저장이 막혀 있으면 이번만 */ }
    setAt(id);
  };
  const live = !!me && me.loaded && !!at && at !== "done" && !HIDE.test(me.map) && !((me.dvs ?? -1) >= 0) && !me.run && !me.arun;
  const v = me && {
    leveled: flags.current.leveled, lv: me.lv, xp: Math.floor(me.xp), need: me.need, left: me.left, map: me.map, hp: me.max ? me.hp / me.max : 1, down: me.down > 0,
    req: me.self.reqs.questmaster || null, fin: (me.rec.req || 0) > 0, job, name, moveHow,
  };
  const say = (text) => {
    const m = getGame()?.guideMate;
    if (m && text) { m.say = text; m.until = performance.now() + GUIDE.sayMs; hintAt.current = performance.now() + GUIDE.hintEvery; }
  };

  useEffect(() => {
    if (!me?.loaded) return;
    const f = flags.current;
    if (!at) {                                       // 새 캐릭터 — 처음 들어온 사람만
      if (!me.admin && v.lv <= GUIDE.untilLv && !v.fin && !HIDE.test(me.map)) { go("hello"); due.current = { id: "hello", t: performance.now() + GUIDE.talkWait }; }
      else go("done");
      return;
    }
    const g = getGame();
    if (!live) { if (g) g.guideMate = null; return; }
    if (!g.guideMate) g.guideMate = {};
    const h = g.heroes[seat], now = performance.now();
    if (at === "hello" && !talk && !due.current && !f.heard) due.current = { id: "hello", t: now };   // 인사 중에 새로 고쳤다
    if (at === "move" && h) {
      f.from ||= { x: h.x, y: h.y };
      f.walked = Math.hypot(h.x - f.from.x, h.y - f.from.y) > GUIDE.walk;
    }
    if (at === "stat" && v.lv >= 2 && v.left <= 0) f.leveled = true;
    const next = guideNext(at, { ...v, ...f });
    if (next !== at) {
      go(next);
      due.current = !f.told[next] && guideTalk(next, v) ? { id: next, t: now + GUIDE.talkWait } : null;
      hintAt.current = now + 600;
      if (at !== "hello") closeAll();                // 할 일을 마친 창(의뢰 · 스탯)은 닫아 준다
    } else if (due.current && now >= due.current.t && !busy && !v.down && !talk) {
      const id = due.current.id;
      due.current = null;
      if (id !== "stat" || v.lv >= 2) f.told[id] = true;   // 같은 말은 한 번만
      closeAll(); setTalk({ id, key: performance.now(), seq: guideTalk(id, v) });
    } else if (!talk) {
      const bark = prev.current ? guideBark(prev.current, v) : "";
      if (bark) say(bark);
      else if (now >= hintAt.current && !due.current) say(guideView(at, v, keyName).say);
    }
    prev.current = v;
  }, [me]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { const g = getGame(); if (g) g.guideMate = null; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    setTalk(null); due.current = null; go("done");
    const g = getGame(); if (g) g.guideMate = null;
    onDone();
  };
  const ask = (id) => { closeAll(); setTalk({ id, key: performance.now(), seq: guideTalk(id, v) }); };
  // 대화가 끝났다 — to 는 고른 대답의 go
  const end = (to) => {
    if (to === "quit" || to === "done") return finish();
    if (to === "ask") return ask("ask");
    setTalk(null);
    if (talk?.id === "hello") flags.current.heard = true;
    if (to === "later") flags.current.leveled = true;
    if (to === "stat" || to === "quest") open(to);
  };
  const view = live ? guideView(at, v, keyName) : null;
  return { at: live ? at : "", view, talk: live ? talk : null, ask, end, finish };
}
