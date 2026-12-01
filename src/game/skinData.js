/* ── 캐릭터 스킨 · 옷장 — 황금 진열장 상점에서 오닉스로 판다(11월 29일 사용자 그림 · 기획) ─────────────
   스킨은 겉모습만 바꾼다. 능력치는 없다.
   - job ""          : 일반 스킨. 누구나 보고 산다. 그림은 바탕 직업(검사 · 마법사 · 궁수) × 성별 4방향(무기를 든 그림 + 무기 지운 그림).
   - job "blood" 등  : 그 히든 직업 전용(rpg.js hiddenOf 와 같은 id). 그 직업이 켜진 사람만 상점 · 옷장에서 보고 입는다. 다른 히든 직업에는 보이지 않는다.
   - job "admin"     : 관리자 전용.
   관리자는 모든 스킨을 가진 것으로 본다(사용자 "관리자는 전부 지급") — 저장 값을 쓰지 않고 skinOwned 가 판단한다.
   그림: public/assets/characters/rpg/skins/<dir>[-<m|f>]/ (tools/cut-skins.py, 원본 design/skins/). g 가 "f" 하나(바니걸)면 여성 캐릭터만 입는다.
   저장: 가방 bag.sk = 가진 스킨 비트(이 목록 차례), bag.sw = 입은 스킨 차례 + 1. 목록은 저장 값의 차례라 뒤에만 더한다.
   가격은 정한 값(사용자 확인 전): 일반 240 · 히든 직업 전용 옷 360 · 바니걸 480 오닉스.
   kind(12월 1일 사용자 "옷장에서 사는 스킨") — 없으면 옷(한 벌만 입음, bag.sw). "weapon" 무기 그림 · "pet" 소환수 그림 · "fx" 평타 연출은
   옷과 따로 입는다: bag.sx = 입은 것 비트(종류마다 하나). 그림은 그 직업 그림 파일이 kind 마다 _sk 시트를 고른다(wyvernArt.js). ico 는 옷장 그림. */

export const SKINS = [
  { id: "bl_bunny", name: "바니걸", job: "blood", ox: 480, dir: "bl-bunny", g: "f", note: "BLOOD-001 전용. 붉은 장식을 단 검은 토끼 무대 의상입니다." },
  { id: "gm_bunny", name: "바니걸", job: "gambler", ox: 480, dir: "gm-bunny", g: "f", note: "도박꾼 전용. 초록 리본을 단 검은 토끼 무대 의상입니다." },
  { id: "gm_dealer", name: "블랙 테이블 딜러", job: "gambler", ox: 360, dir: "gm-dealer", g: "mf", note: "도박꾼 전용. 붉은 코트를 걸친 카드 딜러 차림입니다." },
  { id: "en_bunny", name: "바니걸", job: "engineer", ox: 480, dir: "en-bunny", g: "f", note: "엔지니어 전용. 검은 토끼 무대 의상입니다." },
  { id: "en_brass", name: "황동 공방장", job: "engineer", ox: 360, dir: "en-brass", g: "mf", note: "엔지니어 전용. 황동 고글과 가죽 앞치마 차림입니다." },
  { id: "nc_bunny", name: "바니걸", job: "necromancer", ox: 480, dir: "nc-bunny", g: "f", note: "네크로맨서 전용. 보랏빛 곱슬머리의 검은 토끼 무대 의상입니다." },
  { id: "nc_ash", name: "재의 근위대장", job: "necromancer", ox: 360, dir: "nc-ash", g: "mf", note: "네크로맨서 전용. 검은 망토를 두른 근위대장 제복입니다." },
  { id: "il_bunny", name: "바니걸", job: "illusionist", ox: 480, dir: "il-bunny", g: "f", note: "마술사 전용. 라벤더빛 머리의 무대 의상입니다." },
  { id: "wy_bunny", name: "바니걸", job: "wyvern", ox: 480, dir: "wy-bunny", g: "f", note: "와이번 나이트 전용. 은빛 머리의 검은 토끼 무대 의상입니다." },
  { id: "wy_frost", name: "칼등산의 서리기수", job: "wyvern", ox: 360, dir: "wy-frost", g: "mf", note: "와이번 나이트 전용. 털 망토를 두른 서리 갑옷입니다." },
  { id: "ad_bunny", name: "바니걸", job: "admin", ox: 0, dir: "ad-bunny", g: "f", note: "관리자 전용 의상입니다." },
  { id: "night", name: "밤의 수집가", job: "", ox: 240, dir: "night", base: true, note: "남색 긴 외투입니다. 직업에 맞는 무기를 함께 그립니다." },
  { id: "banquet", name: "에르덴 연회복", job: "", ox: 240, dir: "banquet", base: true, note: "버건디 연회복입니다. 직업에 맞는 무기를 함께 그립니다." },
  { id: "masque", name: "황금 가면무도회", job: "", ox: 240, dir: "masque", base: true, note: "황금 가면과 검은 예복입니다. 직업에 맞는 무기를 함께 그립니다." },
  // 12월 1일 사용자 그림 — 와이번 나이트 옷장 스킨 넷. 옷은 남성 그림 한 벌뿐이라 남성만. 가격은 정한 값
  { id: "wy_crimson", name: "진홍 사무라이", job: "wyvern", ox: 360, dir: "wy-crimson", g: "m", note: "와이번 나이트 전용. 흰 털 깃을 단 검붉은 사무라이 차림입니다." },
  { id: "wy_slash", name: "진홍 초승달", job: "wyvern", ox: 240, kind: "fx", ico: "wy-slash", note: "와이번 나이트 전용 평타 연출. 용조격이 검붉은 초승달 참격으로 바뀝니다." },
  { id: "wy_blade", name: "혈월도", job: "wyvern", ox: 300, kind: "weapon", ico: "wy-blade", note: "와이번 나이트 전용 무기 스킨. 아르카디온이 검붉은 장검으로 보입니다." },
  { id: "wy_smoke", name: "연기 도깨비", job: "wyvern", ox: 400, kind: "pet", ico: "wy-smoke", note: "와이번 나이트 전용 와이번 스킨. 부른 와이번이 붉은 뿔의 연기 도깨비로 보입니다." },
];
export const SKIN_BY_ID = Object.fromEntries(SKINS.map((s, i) => [s.id, { ...s, i }]));
export const SKIN_BIT = Object.fromEntries(SKINS.map((s, i) => [s.id, 2 ** i]));
// shortcut: 비트를 수(2의 거듭제곱 합)로 저장한다 — 31벌을 넘으면 배열로 바꾼다
export const SKIN_ALL = 2 ** SKINS.length - 1;
// 바탕 직업 그림이 있는 직업 — 일반 스킨은 이 셋 그림만 있다(전직 · 히든 직업은 바탕 직업 그림을 쓴다)
export const SKIN_BASE_JOBS = ["warrior", "mage", "archer"];

const n0 = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
const has = (mask, i) => Math.floor(mask / 2 ** i) % 2 === 1;
export const skinBits = (bag) => n0(bag && bag.sk, SKIN_ALL);
// 가진 스킨인가 — 관리자는 모두 가진다
export const skinOwned = (h, id) => {
  const s = SKIN_BY_ID[id];
  return !!s && (!!(h && h.admin) || has(skinBits(h && h.bag), s.i));
};
// 바니걸(g "f" 하나)은 여성 캐릭터만 입는다(11월 29일 사용자). 관리자도 같다. g "m" 하나(남성 그림만 있는 옷)는 남성만
export const skinFits = (h, s) => !!s && (s.g === "f" ? !!(h && h.gender === "f") : s.g === "m" ? !(h && h.gender === "f") : true);
export const skinGenderText = (s) => (s && s.g === "f" ? "여성 캐릭터만 입을 수 있습니다" : "남성 캐릭터만 입을 수 있습니다");
// 옷 밖의 스킨(무기 · 소환수 · 연출) — 입은 비트(bag.sx), 가진 것만
export const SKIN_EXTRA_KINDS = ["weapon", "pet", "fx"];
export const skinExtraBits = (h) => {
  const own = h && h.admin ? SKIN_ALL : skinBits(h && h.bag);
  let m = n0(h && h.bag && h.bag.sx, SKIN_ALL), out = 0;
  SKINS.forEach((s, i) => { if (s.kind && has(m, i) && has(own, i)) out += 2 ** i; });
  return out;
};
export const skinExtraWorn = (h, id) => { const s = SKIN_BY_ID[id]; return !!s && has(skinExtraBits(h), s.i); };
/* 지금 그릴 옷 밖 스킨 — 남의 화면은 스냅샷 값 h.sxv. 그 직업 전용이면 그 직업일 때만(관리자는 늘) */
export function skinExtraOf(h, kind, hidden) {
  if (!h) return null;
  const m = h.sxv !== undefined ? h.sxv : skinExtraBits(h);
  const i = SKINS.findIndex((s, j) => s.kind === kind && has(m, j));
  const s = i >= 0 ? SKINS[i] : null;
  return s && (h.admin || s.job === "" || s.job === hidden) ? s : null;
}
// 입기 — 같은 종류의 다른 것은 벗는다. 벗기는 off
export function setSkinExtra(bag, id, on) {
  const s = SKIN_BY_ID[id]; if (!s || !s.kind) return;
  let m = n0(bag.sx, SKIN_ALL);
  SKINS.forEach((k, i) => { if (k.kind === s.kind && has(m, i)) m -= 2 ** i; });
  if (on) m += 2 ** s.i;
  if (m) bag.sx = m; else delete bag.sx;
}
// 이 사람이 상점 · 옷장에서 볼 수 있는가 — 히든 직업 전용은 그 직업만, 관리자 전용은 관리자만. 관리자는 모두 본다
export const skinSeen = (h, s, hidden) => !!s && (!!(h && h.admin) || (s.job === "" ? true : s.job !== "admin" && s.job === hidden));
// 입은 스킨 차례 + 1(가방) — 가진 것이 아니면 0
export const skinWornIdx = (h) => {
  const i = n0(h && h.bag && h.bag.sw, SKINS.length) - 1;
  return i >= 0 && !SKINS[i].kind && skinOwned(h, SKINS[i].id) ? i + 1 : 0;
};
/* 지금 그릴 스킨 — 남의 화면은 스냅샷 값 h.skv(입은 차례 + 1). 히든 직업 전용은 그 직업이 켜져 있을 때만 그린다(관리자는 늘) */
export function skinLookOf(h, hidden) {
  if (!h) return null;
  const k = h.skv !== undefined ? h.skv : skinWornIdx(h);
  const s = k > 0 ? SKINS[k - 1] : null;
  if (!s || s.kind) return null;
  if (!skinFits(h, s)) return null;
  if (h.admin) return s;
  if (s.job === "admin") return null;
  return s.job === "" || s.job === hidden ? s : null;
}
// 그림 길 — 히든 · 관리자 스킨은 <dir>[-g]/<보기>, 일반 스킨은 <dir>/<바탕 직업>-<g>/<보기>
export function skinArtPath(s, h, view, baseJob) {
  if (s.ico) return `/assets/characters/rpg/skins/${s.ico}/icon.webp`;   // 옷 밖 스킨 — 옷장 그림만
  const g = h && h.gender === "f" ? "f" : "m";
  if (s.base) return `/assets/characters/rpg/skins/${s.dir}/${SKIN_BASE_JOBS.includes(baseJob) ? baseJob : "warrior"}-${g}/${view}.webp`;
  return `/assets/characters/rpg/skins/${s.g === "mf" ? `${s.dir}-${g}` : `${s.dir}-${s.g}`}/${view}.webp`;
}

/* 저장 정리 — cleanBag 이 부른다 */
export function cleanSkin(d, b) {
  const sk = skinBits(d);
  if (sk) b.sk = sk;
  const sw = n0(d && d.sw, SKINS.length);
  if (sw && has(sk, sw - 1) && !SKINS[sw - 1].kind) b.sw = sw;
  const sx = n0(d && d.sx, SKIN_ALL) ;
  let m = 0; SKINS.forEach((s, i) => { if (s.kind && has(sx, i) && has(sk, i)) m += 2 ** i; });
  if (m) b.sx = m;
}
/* 화면 저장 · 계정 만들기 — 가진 스킨은 장부에 있던 만큼만. 입는 것(sw)은 가진 것 안에서 화면이 바꿔도 된다 */
export function protectSkin(bag, ob) {
  const sk = skinBits(ob);
  if (sk) bag.sk = sk; else delete bag.sk;
  const sw = n0(bag.sw, SKINS.length);
  if (sw && has(sk, sw - 1) && !SKINS[sw - 1].kind) bag.sw = sw; else delete bag.sw;
  const sx = n0(bag.sx, SKIN_ALL);
  let m = 0; SKINS.forEach((s, i) => { if (s.kind && has(sx, i) && has(sk, i)) m += 2 ** i; });
  if (m) bag.sx = m; else delete bag.sx;
}
