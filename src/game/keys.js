/* ── RPG 키 설정 — 행동마다 키 두 칸. 이 기기에 남는다 ─────────────────
   기본 키는 이 표 한 곳에서 고친다. Esc 는 창을 닫는 데 쓰여 바꿀 수 없다.
   칸에는 키보드 키(e.code)나 마우스 버튼(MOUSE_BUTTONS 의 code)을 넣는다. 휠 굴리기 · DPI 버튼은 브라우저가 버튼으로 알려 주지 않아 넣지 못한다 */
import { FR_TEMP_ACTS as TEMP_ACTS } from "./dancerData.js";
export { TEMP_ACTS };
const TEMP_OLD = ["bHook", "bPierce", "bSea", "bLegion", "bOrigin", "bAwake", "bConv", "bVeil"];   // 12월 28일 전에 체온이 빌려 쓰던 칸
export const KEY_ACTIONS = [
  { id: "up", name: "위로", group: "이동", keys: ["KeyW", "ArrowUp"] },
  { id: "down", name: "아래로", group: "이동", keys: ["KeyS", "ArrowDown"] },
  { id: "left", name: "왼쪽", group: "이동", keys: ["KeyA", "ArrowLeft"] },
  { id: "right", name: "오른쪽", group: "이동", keys: ["KeyD", "ArrowRight"] },
  { id: "fire", name: "평타", group: "전투", keys: ["Space", ""] },
  { id: "skill", name: "큰 기술", group: "전투", keys: ["ShiftLeft", "ShiftRight"] },
  { id: "dash", name: "대쉬", group: "전투", keys: ["KeyQ", ""] },
  // 스킬 칸 — 일반 칸 둘(use1 · use2) · 직업 칸 하나(use5). 칸에 무엇을 넣을지는 가방 "스킬" 탭에서 고른다(shop.js SKILL_SLOTS)
  { id: "use1", name: "일반 스킬 칸 1", group: "전투", keys: ["Digit1", "Numpad1"] },
  { id: "use2", name: "일반 스킬 칸 2", group: "전투", keys: ["Digit2", "Numpad2"] },
  { id: "use5", name: "직업 스킬 칸", group: "전투", keys: ["KeyR", ""] },
  { id: "wskill", name: "무기 스킬", group: "전투", keys: ["KeyX", ""] },
  // 전직 스킬 칸 — 200레벨 1차 전직 액티브 하나. Z 는 다른 기본 키와 겹치지 않는다(저장된 키에 Z 를 이미 쓰면 loadKeys 가 비워 둔다)
  { id: "adv", name: "전직 스킬", group: "전투", keys: ["KeyZ", ""] },
  { id: "advUlt", name: "전직 궁극기(소환술사)", group: "전투", keys: ["KeyG", ""] },
  { id: "healMode", name: "치유 · 공격 평타 바꾸기(치유사)", group: "전투", keys: ["KeyV", ""] },
  // 히든 직업 BLOOD-001(11월 14일) — 문서가 제안한 Q · E · R · Shift+R · F · C 는 대쉬 · 대화 · 직업 스킬 · 큰 기술 · 스탯과 겹쳐 빈 키로 둔다(bloodJobData.js BLOOD_KEYS)
  { id: "bShot", name: "적혈탄(BLOOD-001)", group: "전투", keys: ["KeyF", ""] },
  { id: "bConv", name: "혈량 전환(BLOOD-001)", group: "전투", keys: ["KeyN", ""] },
  { id: "bSmash", name: "혈수 강타(BLOOD-001)", group: "전투", keys: ["Digit3", "Numpad3"] },
  { id: "bSword", name: "혈검(BLOOD-001)", group: "전투", keys: ["Digit4", "Numpad4"] },
  { id: "bVeil", name: "혈막(BLOOD-001)", group: "전투", keys: ["KeyB", ""] },
  { id: "bWave", name: "혈류 파동(BLOOD-001)", group: "전투", keys: ["KeyH", ""] },   // 11월 15일 — 다른 행동의 기본 키와 겹치지 않는 H · J
  { id: "bHook", name: "혈쇄 갈고리(BLOOD-001)", group: "전투", keys: ["KeyJ", ""] },
  { id: "bField", name: "혈역 증폭(BLOOD-001 · 비워 두면 큰 기술 키)", group: "전투", keys: ["", ""] },   // 11월 14일 사용자 결정 — BLOOD-001 은 큰 기술(Shift)이 혈역 증폭이다
  // 11월 16일 최종 강화 — 신규 스킬 4종 · 원초적 지배. 다른 행동의 기본 키와 겹치지 않는 빈 키(K · L · U · Y · O)
  { id: "bPierce", name: "흑혈 관통(BLOOD-001)", group: "전투", keys: ["KeyK", ""] },
  { id: "bSea", name: "혈해 개문(BLOOD-001)", group: "전투", keys: ["KeyL", ""] },
  { id: "bLegion", name: "혈형 군단(BLOOD-001)", group: "전투", keys: ["KeyU", ""] },
  { id: "bOrigin", name: "원초의 혈맥(BLOOD-001)", group: "전투", keys: ["KeyY", ""] },
  { id: "bAwake", name: "원초적 지배(BLOOD-001)", group: "전투", keys: ["KeyO", ""] },
  { id: "enForm", name: "쌍포 구성 바꾸기(엔지니어)", group: "전투", keys: ["KeyV", ""] },   // 11월 30일 — 엔지니어 쌍포 구성 켜기 · 끄기. 문자 키가 다 차서 치유사 V 와 같이 쓴다(직업이 달라 겹치지 않고 엔지니어면 이 행동이 먼저)
  // 히든 직업 011 체온 여덟 단계(12월 28일 사용자 "세카 온도 바꾸는 것도 키 설정 가능하게") — 예전에는 숫자판은 고정이고 문자 키는 혈 행동 칸을 빌렸다. 글자 칸은 이 순서로 옛 칸(TEMP_OLD)을 잇는다
  ...["KeyJ", "KeyK", "KeyL", "KeyU", "KeyY", "KeyO", "KeyN", "KeyB"].map((k, i) => ({ id: TEMP_ACTS[i], name: `체온 ${i + 1}단계`, group: "전투", keys: [`Numpad${i + 1}`, k] })),
  { id: "pot1", name: "물약 칸 1", group: "전투", keys: ["Digit5", "Numpad5"] },
  { id: "pot2", name: "물약 칸 2", group: "전투", keys: ["Digit6", "Numpad6"] },
  { id: "pot3", name: "물약 칸 3", group: "전투", keys: ["Digit7", "Numpad7"] },
  { id: "talk", name: "대화 · 상점", group: "창", keys: ["KeyE", ""] },
  { id: "chat", name: "채팅", group: "창", keys: ["Enter", ""] },
  { id: "stat", name: "스탯", group: "창", keys: ["KeyC", ""] },
  { id: "bag", name: "가방", group: "창", keys: ["KeyI", ""] },
  { id: "title", name: "칭호", group: "창", keys: ["KeyT", ""] },
  { id: "party", name: "파티", group: "창", keys: ["KeyP", ""] },
  { id: "skills", name: "스킬 설명", group: "창", keys: ["KeyM", ""] },   // 11월 17일 — M 은 기본 키에 없었다. 이미 다른 행동에 M 을 넣은 사람은 이 칸이 비고 ☰ · 레벨 칸 단추로 연다(loadKeys)
];
export const KEY_SLOTS = 2;
const STORE = "flg:rpgKeys";
// 격자 연습장 키 — 게임 키와 따로 둔다(연습장에서 바꿔도 게임 키는 그대로). 아직 없으면 게임 키에서 시작한다
export const SANDBOX_KEYS = "flg:sbKeys";
const LOCKED = ["Escape"];
const KEYS_V = 3;
// BLOOD-001 키 — 이 직업이면 겹친 키도 다른 행동보다 먼저 이 행동이 된다(keyMap first)
export const BLOOD_ACTS = ["bShot", "bConv", "bSmash", "bSword", "bVeil", "bWave", "bHook", "bField", "bPierce", "bSea", "bLegion", "bOrigin", "bAwake"];
// 예전 기본 키 — 저장된 칸이 이것 그대로면(손대지 않았으면) 새 기본 키로 바꿔 준다. 큰 기술은 Shift 만, 대쉬는 Q 로 옮겼다
// 값 끝 숫자는 "이 판보다 앞서 저장된 것만" — 그 뒤에 사람이 일부러 그 키로 넣었으면 건드리지 않는다
const OLD_DEFAULTS = { skill: [["ShiftLeft", "KeyQ"], 2], dash: [["KeyF", ""], 2], bField: [["KeyH", ""], 3] };
// 판 3(11월 14일) — 다른 행동에 F 를 써서 적혈탄 칸이 비어 버린 사람에게 F 를 돌려준다(겹치면 BLOOD-001 일 때만 적혈탄이 먼저)
const REFILL_V3 = ["bShot"];

export const defaultKeys = () => Object.fromEntries(KEY_ACTIONS.map((a) => [a.id, a.keys.slice(0, KEY_SLOTS)]));

// 저장된 키 — 없거나 망가졌으면 기본값. 새로 생긴 행동은 기본 키를 쓴다
export function loadKeys(store = STORE) {
  const base = defaultKeys();
  try {
    const v = JSON.parse(localStorage.getItem(store) || (store !== STORE && localStorage.getItem(STORE)) || "null");
    if (!v || typeof v !== "object") return base;
    const ver = v.v || 0;
    const moved = [];                               // 새 기본 키로 옮긴 행동
    KEY_ACTIONS.forEach((a) => {
      const k = v[a.id];
      if (!Array.isArray(k)) return;
      const od = OLD_DEFAULTS[a.id];
      if (od && ver < od[1] && od[0].every((c, i) => (k[i] || "") === c)) { moved.push(a.id); return; }
      base[a.id] = [0, 1].map((i) => (typeof k[i] === "string" && !LOCKED.includes(k[i]) ? k[i] : ""));
    });
    // 체온 칸이 생기기 전에 저장한 키 — 빌려 쓰던 칸에 넣어 둔 키를 그대로 가져온다
    TEMP_ACTS.forEach((id, i) => { const k = v[TEMP_OLD[i]]; if (!Array.isArray(v[id]) && Array.isArray(k)) base[id] = [base[id][0], base[TEMP_OLD[i]].find(Boolean) || ""]; });
    if (ver < 3) REFILL_V3.forEach((id) => { if (!base[id].some(Boolean)) base[id] = defaultKeys()[id]; });
    // 옮긴 새 기본 키가 다른 칸과 겹치면 그 칸에서 뺀다
    moved.forEach((id) => base[id].forEach((c) => {
      if (!c) return;
      KEY_ACTIONS.forEach((a) => { if (a.id !== id) base[a.id] = base[a.id].map((x) => (x === c ? "" : x)); });
    }));
    // 새로 생긴 행동(예: 전직 스킬 Z)의 기본 키를 사람이 이미 다른 행동에 쓰고 있으면 새 행동 칸을 비운다 — 쓰던 키를 빼앗지 않는다
    const taken = new Set(KEY_ACTIONS.filter((a) => Array.isArray(v[a.id])).flatMap((a) => base[a.id]).filter(Boolean));
    // BLOOD-001 키는 빼앗지 않고 함께 둔다 — 이 직업일 때만 keyMap 이 먼저 고른다
    KEY_ACTIONS.forEach((a) => { if (!Array.isArray(v[a.id]) && !BLOOD_ACTS.includes(a.id) && !TEMP_ACTS.includes(a.id) && a.id !== "enForm") base[a.id] = base[a.id].map((x) => (taken.has(x) ? "" : x)); });
  } catch { /* 저장이 막혀 있으면 기본값 */ }
  return base;
}
export function saveKeys(binds, store = STORE) {
  try { localStorage.setItem(store, JSON.stringify({ ...binds, v: KEYS_V })); } catch { /* 저장이 막혀 있으면 이번만 */ }
}

// 한 칸에 키를 넣는다 — 같은 키가 다른 칸에 있으면 그 칸은 비운다. Esc 는 받지 않는다
// scope(지금 직업이 쓰는 행동, keyScope.js activeActs)를 주면 그 안에서만 비운다 — 다른 직업의 키는 지우지 않는다
export function bindKey(binds, id, slot, code, scope) {
  if (LOCKED.includes(code)) return binds;
  const next = {};
  Object.entries(binds).forEach(([a, ks]) => { next[a] = scope && !scope.has(a) ? ks : ks.map((k) => (k === code ? "" : k)); });
  next[id] = next[id].slice();
  next[id][slot] = code;
  return next;
}
export function clearKey(binds, id, slot) {
  const next = { ...binds, [id]: binds[id].slice() };
  next[id][slot] = "";
  return next;
}

// 011 — 체온이 쓰는 숫자판 키는 스킬 · 물약의 기본 숫자판 칸에서 뺀다(저장된 키는 그대로). 체온이 먼저라 어차피 안 눌리던 칸이다
export function frostKeys(binds) {
  const mine = new Set(TEMP_ACTS.flatMap((a) => binds[a]).filter((k) => k.startsWith("Numpad")));
  return Object.fromEntries(Object.entries(binds).map(([a, ks]) => [a, TEMP_ACTS.includes(a) ? ks : ks.map((k) => (mine.has(k) ? "" : k))]));
}

// 키 → 행동
export function keyMap(binds, first = []) {
  const m = {};
  first.forEach((a) => (binds[a] || []).forEach((k) => { if (k && !m[k]) m[k] = a; }));
  Object.entries(binds).forEach(([a, ks]) => ks.forEach((k) => { if (k && !m[k]) m[k] = a; }));
  return m;
}

// 마우스 버튼 — MouseEvent.button 값 차례. B1~B5 는 마우스 버튼 번호(왼쪽 · 오른쪽 · 휠 클릭 · 옆 버튼 둘)
export const MOUSE_BUTTONS = [
  { code: "Mouse0", label: "좌클릭" },
  { code: "Mouse2", label: "우클릭" },
  { code: "Mouse1", label: "휠 클릭" },
  { code: "Mouse3", label: "옆 버튼 뒤" },
  { code: "Mouse4", label: "옆 버튼 앞" },
];
const MOUSE_LABEL = Object.fromEntries(MOUSE_BUTTONS.map((b) => [b.code, b.label]));
// 누른 마우스 버튼 → 칸에 넣는 이름. 다섯 밖의 버튼은 ""
export const mouseCode = (button) => (MOUSE_LABEL[`Mouse${button}`] ? `Mouse${button}` : "");
export const isMouseCode = (code) => !!MOUSE_LABEL[code];

// 화면에 보이는 키 이름
const NAMED = {
  Space: "Space", Enter: "Enter", Tab: "Tab", Backspace: "Backspace",
  ShiftLeft: "Shift", ShiftRight: "오른 Shift", ControlLeft: "Ctrl", ControlRight: "오른 Ctrl", AltLeft: "Alt", AltRight: "오른 Alt",
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", NumpadEnter: "숫자판 Enter",
  Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backquote: "`", Backslash: "\\",
};
export function keyLabel(code) {
  if (!code) return "";
  if (NAMED[code]) return NAMED[code];
  if (MOUSE_LABEL[code]) return MOUSE_LABEL[code];
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad")) return `숫자판 ${code.slice(6)}`;
  return code;
}
// 행동의 첫 키 이름 — 안내 문구에 쓴다. all 이면 두 칸 모두
export const keyOf = (binds, id, all) => (all ? (binds[id] || []).filter(Boolean).map(keyLabel).join(" · ") : keyLabel((binds[id] || []).find(Boolean) || ""));
