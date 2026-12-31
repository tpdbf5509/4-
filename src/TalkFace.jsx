import {VILLAGE_NPCS, villageArtPath} from './game/villageData.js';
import {STORY_PEOPLE, storyArtPath} from './game/storyData.js';

/* 히든 직업 루트 조사 창(엔지니어 · 네크로맨서 · 마술사 · 와이번 · 레비아탄)을 마을 대화(VillagePanel talk)처럼 그릴 때 쓰는
   말하는 사람의 큰 그림 — 12월 5일 사용자 「갈색 상자 대화도 미나 대화처럼」.
   이름으로 찾는다: 마을 주민 초상 → 이야기 인물 초상 → 초상이 없는 인물은 게임에 이미 있는 몸 그림 · 시트 칸. */
const A = '/assets/game/rpg/';
const FACES = {};
const put = (name, face) => {
  if (!FACES[name]) FACES[name] = face;
  const last = name.split(' ').at(-1);           // 「촌장 하룬」 → 「하룬」도 찾게
  if (last !== name && !FACES[last]) FACES[last] = face;
};
VILLAGE_NPCS.forEach((n) => put(n.name, {img: villageArtPath(`portrait-${n.art}`), role: n.role}));
Object.entries(STORY_PEOPLE).forEach(([id, p]) => put(p.name, {img: storyArtPath('portraits', id), role: p.role}));
put('사서', FACES['하윤']);
// 초상이 없는 인물 — 맵에 서 있는 그림에서 윗몸만 잘라 크게(crop: 그림 폭 W · 높이 H 안의 정사각형 x · y · 한 변 s)
const cut = (src, W, H, x, y, s) => ({crop: {src, W, H, x, y, s}});
put('로웬', cut(`${A}village/rowen.webp`, 512, 512, 118, 14, 280));
put('레비아탄', {img: `${A}levi-quest/leviathan.webp`});
put('003', cut(`${A}engineer-quest/e003.webp`, 1152, 384, 0, 0, 384));
const GEN = {카르돈: 0, 발테른: 1, 세리온: 2, 라에딘: 3, 오르벤: 4, 모르켄: 5, 에레보스: 6, 왕: 7, '왕의 잔영': 7};
Object.entries(GEN).forEach(([n, i]) => put(n, cut(`${A}necro-quest/generals.webp`, 1536, 768, (i % 4) * 384, Math.floor(i / 4) * 384, 384)));
['길손', '상인', '관객'].forEach((n, i) => put(n, cut(`${A}illusion-quest/people.webp`, 1536, 512, i * 512 + 136, 176, 240)));
// Kitsune 009 획득 루트 — 청하(금 간 가면, 되찾은 얼굴은 KqQuestPanel 이 고른다) · 그림자 셋(옆모습 시트에서 머리 쪽)
put('청하', cut(`${A}kq-quest/chungha_face.webp`, 1024, 512, 0, 0, 512));
['여우의 잔영', '아홉 꼬리의 잔영', '잊힌 여우 그림자'].forEach((n, i) => put(n, cut(`${A}kq-quest/foes.webp`, 1536, 512, i * 512 + 200, 40, 300)));

// 012 · 013 · 014 획득 루트 — 말하는 사람은 큰 그림, 나머지는 몸 그림에서 윗몸만
const RT = `${A}route-quest/`;
Object.entries({'판을 떠난 왕': 'king', 대성: 'sage', '이름 없는 검사': 'sword', '이름을 되찾은 검사': 'sword', 용왕: 'sea', 흑룡: 'dragon', 폰: 'pawn'}).forEach(([n, id]) => { FACES[n] = {img: `${RT}face_${id}.webp`}; });
Object.entries({'선대 집행자': ['exec', 120, 34, 260], 차사: ['imp', 110, 34, 260], 원숭이: ['monkey', 90, 50, 330], 돌원숭이: ['monkey', 90, 50, 330]}).forEach(([n, [id, x, y, s]]) => { FACES[n] = cut(`${RT}${id}.webp`, 512, 512, x, y, s); });

const find = (name) => (name ? FACES[name] || FACES[name.split(' ').at(-1)] : null);

// 지금 줄의 말하는 사람 → 없으면(서술) 조사 자리 이름. 「나」는 그림 없이
export function talkFace(speaker, spot) {
  if (speaker === '나') return null;
  return find(speaker) || find(spot);
}

// 큰 그림 — 마을 대화와 같은 자리(.village-portrait)
export default function TalkFace({face}) {
  if (!face) return null;
  if (face.img) return <img key={face.img} className={`village-portrait${face.sight ? ' sight' : ''}`} src={face.img} alt="" onError={(e) => { e.currentTarget.hidden = true; }}/>;
  const {src, W, H, x, y, s} = face.crop;
  return <div key={`${src}${x},${y}`} className="village-portrait cell" aria-hidden="true" style={{
    backgroundImage: `url(${src})`, backgroundSize: `${(W / s) * 100}% ${(H / s) * 100}%`,
    backgroundPosition: `${W > s ? (x / (W - s)) * 100 : 0}% ${H > s ? (y / (H - s)) * 100 : 0}%`}}/>;
}

// 조사 창이 상자로 남는 입력 — 숫자판 · 다이얼 · 퍼즐 · 계승 창처럼 따로 짠 틀. 나머지(대사 · 고르기 · 기록)는 자막형
export const TALK_BOX = new Set(['code', 'dial', 'multi', 'order', 'dials', 'cmd', 'quiz', 'glyph', 'contract', 'levContract',
  'chart', 'match', 'sluice', 'cards', 'pipe', 'press', 'lock']);
