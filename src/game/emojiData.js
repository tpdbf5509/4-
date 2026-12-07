/* 채팅 이모티콘(12월 7일 사용자) — 「이모찌」 폴더 스티커 7장을 잘라 128px WebP 31개로 넣었다.
   채팅에는 글자 토큰 「:id:」 만 실린다. 받는 쪽은 이 목록에 있는 id 만 그림으로 바꾸고 나머지는 글자 그대로 둔다.
   그래서 서버 검증(CHAT.max · 간격)은 그대로이고 남이 아무 그림이나 띄울 수 없다.
   목록 차례는 화면에 보이는 순서일 뿐 저장되지 않는다. id 는 이미 보낸 채팅이 깨지지 않게 바꾸지 않는다. */
export const EMOJI = [
  ["golem_cheer", "골렘 신남"], ["golem_huh", "골렘 갸웃"], ["knight_angry", "기사 화남"], ["knight_cry", "기사 울음"],
  ["demon_proud", "마족 으쓱"], ["demon_shy", "마족 부끄"], ["orc_rage", "오크 분노"], ["orc_cry", "오크 울음"],
  ["orcking_proud", "오크왕 뿌듯"], ["orcking_shock", "오크왕 깜짝"], ["skull_laugh", "해골왕 웃음"], ["skull_shock", "해골왕 충격"],
  ["rogue_cool", "암살자 여유"], ["rogue_sigh", "암살자 한숨"], ["slime_happy", "슬라임 기쁨"], ["slime_cry", "슬라임 엉엉"],
  ["mermaid_love", "인어 하트"], ["mermaid_angry", "인어 삐짐"], ["phoenix_cheer", "불새 환호"], ["phoenix_sleep", "불새 쿨쿨"],
  ["fly", "푸른새 신남"], ["sulk", "푸른새 시무룩"], ["dragon_wow", "드래곤 반짝"], ["dragon_fire", "드래곤 버럭"],
  ["snake_smug", "뱀 메롱"], ["snake_scared", "뱀 덜덜"], ["golemx_smile", "기계 방긋"], ["golemx_huh", "기계 고장"],
  ["eye_alert", "눈알 놀람"], ["eye_star", "눈알 흐뭇"], ["eye_thumb", "눈알 최고"],
].map(([id, name]) => ({ id, name, src: `/assets/game/rpg/emoji/${id}.webp` }));
export const EMOJI_BY = Object.fromEntries(EMOJI.map((e) => [e.id, e]));
export const EMOJI_TOKEN = (id) => `:${id}:`;
export const EMOJI_PER_LINE = 3;   // 한 줄에 그림으로 바꾸는 최대 개수 — 넘는 토큰은 글자로 둔다(도배 방지, 정한 값)

/* 글을 [글자 | {emoji}] 조각으로 나눈다. 목록에 없는 토큰 · 넘친 토큰은 글자 그대로 */
export function emojiParts(text) {
  const out = [];
  let last = 0, n = 0;
  for (const m of String(text).matchAll(/:([a-z_]{2,20}):/g)) {
    const e = EMOJI_BY[m[1]];
    if (!e || n >= EMOJI_PER_LINE) continue;
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(e); n++;
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
