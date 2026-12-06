/* 이야기 컷신(11월 22일 사용자 「컷신을 만들어 줘. 클로즈업 등 짧은 영화처럼」) — 장면(shot)을 차례로 이어 붙인 짧은 영상.
   대화 줄에 cut(id) 를 두면 대화 창이 그 자리에서 이 컷신을 틀고 끝나면 다음 줄로 넘어간다(storyLines.js cut · VillagePanel).
   판정 · 저장과 상관없는 화면 연출이다. 그리기는 cutsceneArt.js, 재생 창은 Cutscene.jsx.

   좌표는 가상 무대 1600 × 900. 그림 층은 아래 가운데가 기준점(x, y)이고 높이 h 로 맞춘다.
   shot 칸
     ms     장면 길이(밀리초)
     bg     바탕 — dusk(해 질 녘 마을) · dusk-dark(해가 진 뒤) · black
     layers 그림 층 [{img, x, y, h, to:[x, y](장면 동안 옮김), sway(흔들림 각도), bob(뛰는 들썩임)}]
     cam    카메라 [[x, y, 배율] 시작, [x, y, 배율] 끝] — 배율 1 이면 무대 전체, 클수록 클로즈업
     grade  색 — warm(노을) · cold(식은 푸른빛) · mono(흑백). 비우면 그대로
     accent 색 보정 뒤에 얹는 강조(흑백 화면에 붉은빛 하나) [{x, y, r, c}]
     fx     motes(떠다니는 빛 알갱이) · dust(먼지) · rings(종소리 파문) · speed(달리는 선) · shake(흔들림)
     in     장면 들어오기 — cut(바로) · black(어둠에서) · white(번쩍)
     text   아래 띠 자막
     snd    [[초, 소리 이름]] — sfx.js */
import {storyArtPath} from './storyData.js';
import {villageArtPath} from './villageData.js';

// 공통 수치 — 위아래 띠 · 자막 · 들고 나는 시간(초)
export const CUT = {
  bar: 0.12,        // 위아래 검은 띠 높이(화면 높이의 몫)
  barIn: 0.5,       // 띠가 들어오고 나가는 시간
  textFade: 0.3,    // 자막이 나타나고 사라지는 시간
  fadeIn: 0.35,     // in: black · white 가 걷히는 시간
  shakePx: 9,       // 흔들림 크기(무대 좌표)
  shakeT: 0.45,     // 흔들림이 잦아드는 시간
  loadMax: 1500,
  skipLock: 700,    // 시작 뒤 이만큼(밀리초)은 건너뛰기를 받지 않는다 — 넘기던 키가 이어져 바로 건너뛰지 않게    // 그림을 기다리는 최대 시간(밀리초) — 넘으면 있는 것만 그린다
};

const LIA = storyArtPath('portraits', 'lia');          // 512 정사각 초상 — 오른쪽 아래에 손에 쥔 시계
const LIA_BODY = storyArtPath('people', 'lia');
const BELL = villageArtPath('bell');
const GATE = villageArtPath('gate');
const GATE_DOOR = villageArtPath('gate-door');
const WAGON = storyArtPath('places', 'convoy-wagon-1');

// 초상화를 무대 가운데에 크게 세운 층 — 클로즈업은 카메라 배율로 한 부분만 잡는다
const face = (img) => ({img, x: 800, y: 900, h: 900});

export const CUTSCENES = {
  // 1장 1-01 첫머리 — 노을 진 마을, 시계를 쥔 손, 북문을 보는 아이
  'c1-open': [
    {ms: 3400, bg: 'dusk', in: 'black', grade: 'warm', fx: ['motes'],
      layers: [{img: GATE, x: 800, y: 770, h: 430}, {img: LIA_BODY, x: 1010, y: 800, h: 190}],
      cam: [[800, 520, 1.0], [880, 570, 1.18]],
      text: '석양이 내려앉은 에르덴. 장사꾼의 웃음과 대장간 망치 소리가 들립니다.'},
    {ms: 2600, bg: 'dusk', grade: 'warm', fx: ['motes'],
      layers: [face(LIA)], cam: [[985, 790, 3.1], [1000, 750, 3.4]],
      text: '낡은 목걸이를 쥔 아이가'},
    {ms: 2800, bg: 'dusk', grade: 'warm', fx: ['motes'],
      layers: [face(LIA)], cam: [[740, 350, 2.3], [790, 330, 2.6]],
      text: '북문 쪽을 바라보고 있습니다.'},
  ],
  // 1장 1-01 끝 — 귀환 종, 달려가는 아이, 열리는 문, 사람이 없는 마차(흑백 + 붉은 이빨 자국)
  'c1-wagon': [
    {ms: 2300, bg: 'dusk', grade: 'warm', fx: ['rings', 'shake'], in: 'cut',
      layers: [{img: BELL, x: 800, y: 900, h: 780, sway: 0.08}], cam: [[800, 430, 1.75], [800, 440, 1.95]],
      text: '북문의 귀환 종이 울립니다.', snd: [[0.05, 'cutBell'], [1.1, 'cutBell']]},
    {ms: 1700, bg: 'dusk', grade: 'warm', fx: ['speed', 'motes'],
      layers: [{img: LIA_BODY, x: 560, y: 800, h: 300, to: [1040, 800], bob: 10}], cam: [[640, 650, 1.7], [1000, 650, 1.7]],
      text: '리아가 달려가다'},
    {ms: 1500, bg: 'dusk-dark', grade: 'cold',
      layers: [face(LIA)], cam: [[775, 345, 2.9], [775, 340, 3.05]],
      text: '멈춥니다.'},
    {ms: 1700, bg: 'dusk-dark', grade: 'cold', fx: ['dust'],
      layers: [{img: GATE_DOOR, x: 800, y: 860, h: 640}], cam: [[800, 560, 1.15], [800, 560, 1.5]],
      snd: [[0.2, 'cutRumble']]},
    {ms: 3600, bg: 'dusk-dark', grade: 'mono', fx: ['dust', 'shake'], in: 'white',
      layers: [{img: WAGON, x: 800, y: 830, h: 640}], cam: [[800, 520, 1.1], [990, 420, 2.0]],
      accent: [{x: 955, y: 455, r: 28, c: '#c0463a'}],   // 바퀴살에 걸린 금속 늑대의 이빨
      text: '돌아온 것은 사람이 없는 찢긴 마차 한 대.', snd: [[0, 'boom']]},
  ],
};

// 컷신 하나의 전체 길이(밀리초)
export const cutLength = (id) => (CUTSCENES[id] || []).reduce((s, x) => s + x.ms, 0);
// 걸린 시각(밀리초)이 몇 번째 장면의 몇 밀리초인지 — 끝을 넘으면 null
export function shotAt(id, ms) {
  const list = CUTSCENES[id] || [];
  let t = ms;
  for (let i = 0; i < list.length; i++) { if (t < list[i].ms) return {i, shot: list[i], t}; t -= list[i].ms; }
  return null;
}
// 컷신이 쓰는 그림 목록(미리 불러오기)
export const cutImages = (id) => [...new Set((CUTSCENES[id] || []).flatMap((s) => (s.layers || []).map((l) => l.img)))];

/* 렌더 영상 컷신(12월 5일 사용자 「엔지니어 루트 최종시험 후 컷신」 · 참고 영상은 금고 문이 차례로 풀리는 연출)
   블렌더로 뽑은 영상을 그대로 튼다(도트 변환은 나중). 원본 장면 design/cutscene/<id>/ · 재생 VideoCut.jsx.
   판정 · 저장과 상관없다 — 건너뛰거나 이미 봤어도 결과는 같다. 본 컷신은 이 기기에 적어 두고(VIDEO_SEEN) 다시 틀지 않는다.
   label [시작 초, 끝 초, 글] — 왼쪽 위 단계 이름 · text — 아래 띠 자막 · snd [[초, 소리 이름]] */
export const VIDEO_SEEN = 'flg:cutSeen';
export const VIDEO_CUTS = {
  'eq-vault': {
    live: false,   // 12월 5일 사용자 「컷신은 아직 넣지마」 — true 로 바꾸면 시험 통과 뒤 단말기가 저절로 열리고 컷신이 나온다
    src: '/assets/game/rpg/cutscene/eq-vault.mp4',
    label: [[0.9, 1.6, '톱니 구동'], [1.6, 2.6, '분절 잠금 해제'], [2.6, 3.5, '주 볼트 후퇴'], [3.5, 4.3, '잠금 고리 정렬'], [4.3, 5.1, '압력 피스톤 개방'], [5.1, 6.2, '금고 문 이동'],
      // 2 · 3장(12월 5일 사용자 「금고문 안으로 들어가면 2, 3번」) — 굴 끝 동력핵 방
      [10.8, 12.6, '중앙 동력핵 상승'], [12.6, 14.6, '기계 장치 회전'], [14.6, 16.4, '푸른 에너지 확산'], [16.4, 18.8, '관리자 권한 승인']],
    text: [[0.2, 2.4, '중앙 단말기 — 관리자 후보 승인. 심층 금고를 엽니다.'], [6.0, 8.6, '고대 기계 문명의 관리자 권한이 깨어난다.'],
      [11.0, 13.8, '잠들어 있던 중앙 동력핵이 떠오른다.'], [16.6, 19.0, '관리자 권한 승인 — 고대 기계 문명이 새 관리자를 맞는다.']],
    snd: [[0.9, 'eqBeep'], [1.6, 'eqBeep'], [2.6, 'eqBeep'], [3.5, 'eqBeep'], [4.3, 'eqBeep'], [6.0, 'lvup'], [10.8, 'eqBeep'], [12.6, 'eqBeep'], [14.6, 'eqBeep'], [16.4, 'lvup']],
  },
  // 레비아탄 007 계승(12월 6일 사용자) — 침몰 방파제에서 「승낙한다」를 누르면 화면이 어두워지고 바로 나온다(본 적 있어도 승낙은 한 번뿐).
  // 장면 design/cutscene/lv-contract/sea.py(블렌더 렌더) → make.sh. 넘기기 단추는 테스트 서버(?test)에서만(skipTest)
  'lv-contract': {
    live: true,
    src: '/assets/game/rpg/cutscene/lv-contract.mp4',
    dim: 1400,         // 승낙 뒤 화면이 어두워지는 시간(밀리초) — 다 어두워지면 영상이 시작된다
    skipTest: true,
    label: [[0.4, 4.1, '고요'], [4.3, 7.0, '심해의 빛'], [7.0, 11.4, '해룡의 부상'], [11.4, 14.4, '눈을 뜨다'], [14.4, 18.0, '계약'], [18.0, 20.4, 'LEVIATHAN 007']],
    text: [[0.8, 3.9, '바다가 숨을 죽인다.'], [4.5, 6.9, '깊은 물 아래에서 푸른 빛이 차오른다.'], [7.6, 11.0, '심해의 주인이 수면을 가르고 솟아오른다.'],
      [11.8, 14.3, '레비아탄 — 「사슬을 끊은 자여. 나의 바다를 너에게 맡기겠다.」'], [15.0, 17.9, '계약의 빛이 몸에 스며든다.'], [18.3, 20.4, '히든 직업 「Leviathan 007 — 레비아탄」을 얻었다.']],
    snd: [[0.2, 'lvWave'], [3.0, 'lvWave'], [4.3, 'lqRise'], [7.0, 'cutRumble'], [7.5, 'lvWave'], [8.6, 'cutRumble'], [11.6, 'lqChord'], [14.6, 'lvWave'], [16.6, 'lqChord'], [18.2, 'lvup']],
  },
};
export const videoSeen = (id) => { try { return JSON.parse(localStorage.getItem(VIDEO_SEEN) || '[]').includes(id); } catch { return false; } };
export const markVideoSeen = (id) => { try { const a = JSON.parse(localStorage.getItem(VIDEO_SEEN) || '[]'); if (!a.includes(id)) localStorage.setItem(VIDEO_SEEN, JSON.stringify([...a, id].slice(-40))); } catch { /* 저장 못 해도 진행은 같다 */ } };
