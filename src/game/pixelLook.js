/* ── 32x32 도트 캐릭터(12월 31일 사용자 「우리 게임만의 캐릭터」, B 화풍) ─────────────
   그림: public/assets/characters/rpg/px/<직업>-<성별>/ (tools/cut-pixel32.py, 원본 design/pixel32/).
   지금은 테스트 서버(?test)와 격자 연습장(?sandbox)에서만 보인다. 실제 게임에 열 때 PIXEL_ON 을 true 로 바꾼다 */
const PIXEL_ON = (() => {
  try { const q = new URLSearchParams(location.search); return q.has("test") || q.has("sandbox"); } catch { return false; }
})();
const PIXEL_BODIES = new Set(["warrior-m"]);         // 그림이 준비된 <직업>-<성별>

// 앞 그림 한 장으로 양쪽 비스듬한 보기(front · turn)를 함께 쓰고, 무기를 들지 않은 몸이라 -bare 도 같은 그림이다
export function pixelArtPath(body, view) {
  if (!PIXEL_ON || !PIXEL_BODIES.has(body)) return null;
  return `/assets/characters/rpg/px/${body}/${view.replace("-bare", "").replace("turn", "front")}.webp`;
}
export const isPixel = (im) => !!im && im.src.includes("/rpg/px/");

// 손 [x, y, 칼날 방향(도)] — 자른 그림 크기(252 x 288) 기준. off 는 쌍검의 반대 손
export const PIXEL_HAND = { front: [50, 220, 124], turn: [202, 220, 56], side: [144, 220, 134], back: [202, 216, 59] };
export const PIXEL_OFF_HAND = { front: [202, 220, 55], turn: [50, 220, 125], side: [112, 212, 45], back: [50, 216, 125] };
