/* ── 히든 직업 Engineer 003 도트 이펙트 시트 규격(11월 17일) ─────────────
   외부 이펙트 라이브러리 없이 design/effects/engineer/make.py 가 한 칸씩 직접 그린 시트다(Gambler 002 와 같은 방식).
   값은 그 스크립트가 낸 design/effects/engineer/manifest.json 과 같아야 한다(tools/engineer.test.mjs 가 본다). 그리기는 engineerArt.js. */
export const ENGINEER_PX_SRC = "/assets/game/rpg/effects/hidden-jobs/engineer/px/";

// w · h 한 칸, cols 열 수, n 한 줄 칸 수, cx · cy 그릴 때 (x, y) 에 오는 점(1배 픽셀), loop 반복 시트, rows 색 줄 수, r 그림 속 판정 반지름
export const ENGINEER_PX = {
  en_pulse: { w: 12, h: 12, cols: 4, n: 4, cx: 6, cy: 6, loop: 1, rows: 3 },   // 펄스 발진 — 사각 전기탄(줄 = 연마 색 셋)
  en_spark: { w: 48, h: 48, cols: 8, n: 8, cx: 24, cy: 24 },   // 명중 — 코어 섬광·잔류 전류·금속 파편
  en_flash: { w: 32, h: 32, cols: 5, n: 5, cx: 16, cy: 16 },   // 총구 섬광 — 청백 코어·금빛 방사선
  en_laser: { w: 8, h: 5, cols: 3, n: 3, cx: 0, cy: 2 },   // 짧은 레이저 마디(가로로 늘림, 왼쪽 끝이 기준)
  en_turret: { w: 32, h: 36, cols: 15, n: 15, cx: 16, cy: 33, rows: 3 },   // 센트리 터렛(발밑 기준) — 0~3 솟음 · 4~11 여덟 방향(오른쪽부터 시계 방향) · 12~14 접힘
  en_drone: { w: 26, h: 18, cols: 4, n: 4, cx: 13, cy: 9, loop: 1, rows: 3 },   // 지원 드론 — 날개 회전 반복
  en_mech: { w: 64, h: 64, cols: 8, n: 8, cx: 28, cy: 61, rows: 3 },   // 강철 수호자(발밑 기준, 오른쪽을 본다) — 0 서기 · 1~4 걷기 · 5~7 주먹
  en_hex: { w: 48, h: 30, cols: 8, n: 8, cx: 24, cy: 15 },   // 육각 소환 표시 — 0~3 나타남 · 4~7 반복
  en_field: { w: 210, h: 168, cols: 4, n: 8, cx: 105, cy: 84, r: 100 },   // 자기장 포획(그림 속 반지름 r) — 0~2 퍼짐 · 3~4 전자기장 · 5~7 끊어짐
  en_rail: { w: 16, h: 12, cols: 4, n: 4, cx: 0, cy: 6 },   // 레일포 마디(가로로 늘림) — 0 가장 밝음 → 3 잔광
  en_boom: { w: 100, h: 100, cols: 4, n: 8, cx: 50, cy: 58, r: 46 },   // 수호자 코어 폭발(그림 속 반지름 r)
  en_strike: { w: 72, h: 128, cols: 7, n: 7, cx: 36, cy: 114 },   // 궤도 포격 한 번(바닥 기준)
  en_beam: { w: 88, h: 304, cols: 10, n: 10, cx: 44, cy: 294 },   // 궤도 광선(바닥 기준) — 0~2 내려옴 · 3~6 굵은 광선 · 7~9 사라짐
  en_shock: { w: 360, h: 290, cols: 4, n: 8, cx: 180, cy: 145, r: 175 },   // 지면 충격파(그림 속 반지름 r)
  en_zap: { w: 20, h: 20, cols: 4, n: 4, cx: 10, cy: 10, loop: 1, rows: 2 },   // 오버클럭 전류 테두리 — 줄 0 푸른 번개 · 1 과열 주황
  en_icons: { w: 24, h: 24, cols: 8, n: 8, cx: 0, cy: 0 },   // 스킬 아이콘 8칸 — 펄스 · 터렛 · 드론 · 자기장 · 레일포 · 수호자 · 오버클럭 · 궤도
  en_assembly: { w: 96, h: 72, cols: 5, n: 10, cx: 48, cy: 48 },   // 기계 조립 — 모여드는 금속 패널과 육각 발판
  en_charge: { w: 64, h: 64, cols: 8, n: 8, cx: 32, cy: 32, rows: 3 },   // 응축 코일 — 8칸 · 연마 색 셋
  en_exhaust: { w: 24, h: 40, cols: 6, n: 6, cx: 12, cy: 2, loop: 1, rows: 2 },   // 추진 불꽃 — 6칸 · 청록/과열 두 색
  en_target: { w: 112, h: 80, cols: 5, n: 10, cx: 56, cy: 40 },   // 표적 지정 회로 — 진행되는 눈금과 수렴 고리
  en_bits: { w: 16, h: 16, cols: 8, n: 8, cx: 8, cy: 8, rows: 6 },   // 범위를 채우는 작은 입자(11월 17일 밀도 보강) — 줄 0 청록 스파크 · 1 금빛 스파크 · 2 불씨 · 3 금속 파편(칸 = 회전) · 4 연기 · 5 짧은 전류 줄기
};
// 아이콘 칸 차례(en_icons)
// pixelfx(MIT, github.com/patch-gg/pixelfx)로 뽑은 연출(11월 21일 사용자 "pixelfx를 통해서 이팩트만 바꿔봐" → "pixelfx로 새롭게 다시 그려줘").
// 값은 design/effects/pixelfx/engineer/manifest.json 과 같아야 한다(시험이 본다). per 한 색 줄이 차지하는 칸 줄 수(색 차례 = 청록 · 청백 · 금빛)
export const ENGINEER_PFX = {
  en_pf_rune: { w: 136, h: 100, cols: 10, n: 40, per: 4, cx: 68, cy: 80, fps: 10, loop: 1 },   // rune-circle — 도는 바닥 진(그림 속 반지름 46)
  en_pf_cast: { w: 200, h: 220, cols: 10, n: 29, per: 3, cx: 100, cy: 192, fps: 15, loop: 0 },   // magic-circle-cast 1.5~3.4초 — 진이 번쩍이고 흰 기둥이 솟아 흩어짐
  en_pf_burst: { w: 112, h: 108, cols: 8, n: 16, per: 2, cx: 56, cy: 94, fps: 15, loop: 0 },   // collect-burst — 흰 섬광 · 퍼지는 고리 · 반짝이
  en_pf_shot: { w: 144, h: 60, cols: 6, n: 12, per: 2, cx: 108, cy: 30, fps: 15, loop: 1 },   // plasma-shot — 펄스 발진 탄(오른쪽으로 난다, 기준점이 탄 머리)
  en_pf_zap: { w: 144, h: 112, cols: 7, n: 14, per: 2, cx: 76, cy: 56, fps: 15, loop: 0 },   // zap-hit — 전기 명중
  en_pf_crit: { w: 216, h: 136, cols: 6, n: 11, per: 2, cx: 84, cy: 106, fps: 15, loop: 0 },   // crit-hit — 큰 명중(기준점 바닥, 맞는 점은 26 위)
  en_pf_plasma: { w: 224, h: 200, cols: 8, n: 22, per: 3, cx: 112, cy: 100, fps: 15, loop: 0 },   // plasma-explosion — 플라즈마 폭발(가운데 기준)
  en_pf_emp: { w: 152, h: 116, cols: 9, n: 27, per: 3, cx: 76, cy: 84, fps: 15, loop: 0 },   // emp-blast — 자기장 거품(그림 속 반지름 56)
  en_pf_clap: { w: 288, h: 156, cols: 7, n: 19, per: 3, cx: 144, cy: 124, fps: 15, loop: 0 },   // thunderclap — 섬광 · 갈래 번개 · 땅 충격 고리(그림 속 반지름 104)
  en_pf_bolt: { w: 240, h: 264, cols: 9, n: 26, per: 3, cx: 120, cy: 228, fps: 15, loop: 0 },   // lightning-strike — 궤도 번개 한 번(2칸째 땅에 닿음)
  en_pf_slam: { w: 288, h: 208, cols: 10, n: 20, per: 2, cx: 144, cy: 164, fps: 15, loop: 0 },   // ground-slam — 착지 땅 충격 · 먼지
  en_pf_halo: { w: 128, h: 128, cols: 2, n: 2, per: 1, cx: 64, cy: 64, fps: 0, loop: 0 },   // 은은한 빛 번짐(pack.py 가 그러데이션으로 그림) — 칸 0 둥근 · 1 기둥, 매끈하게 늘려 그린다
};
export const ENGINEER_ICON = { pulse: 0, turret: 1, drone: 2, magnet: 3, rail: 4, mech: 5, oc: 6, orbit: 7 };
/* 패러독스 쌍포(11월 29일 사용자 기획안) — design/effects/engineer/twin.py 가 직접 그린 시트. 값은 twin-manifest.json 과 같아야 한다(tools/engineer-twin.test.mjs 가 본다) */
export const ENGINEER_TWIN = {
  en_tw_blue: { w: 687, h: 440, cols: 6, n: 6, cx: 40, cy: 222, s: 5 },   // 쌍포 한 대(A · B 같은 그림) — 사용자 그림(design/engineer-job/twin/cannon-closed · open.png)을 좌우로 뒤집어 총구(번개 턱)가 오른쪽, 기준점 = 뒤 끝 이음매 · s 화면 1단위당 픽셀. 0~1 닫힘 · 2~4 입을 벌림 · 5 발사 섬광
  en_tw_visor: { w: 240, h: 84, cols: 4, n: 4, cx: 120, cy: 42, rows: 2, s: 6 },   // 얼굴 홀로그램 — 줄 0 앞 · 1 옆(왼쪽을 본다), 4칸 훑는 줄
  en_tw_bolt: { w: 32, h: 14, cols: 4, n: 4, cx: 0, cy: 7, loop: 1, rows: 2 },   // 전류 마디(가로로 이어 그린다) — 줄 0 하늘색 · 1 금빛, 4칸 반복
  en_tw_tracer: { w: 16, h: 7, cols: 4, n: 4, cx: 0, cy: 3 },   // 가느다란 관통탄 띠(가로로 늘림) — 0 가장 밝음 → 3 잔광
  en_tw_mark: { w: 60, h: 44, cols: 6, n: 6, cx: 30, cy: 22 },   // 좌표 표식 — 모서리가 꺾인 조준틀(바닥) · 0~3 잠김 · 4 평소 · 5 밝음
  en_tw_num: { w: 11, h: 7, cols: 3, n: 3, cx: 5, cy: 3, rows: 2 },   // 번호 01~03 — 줄 0 바닥 하늘색 · 1 적 위 흰 글자
  en_tw_ring: { w: 100, h: 70, cols: 7, n: 7, cx: 50, cy: 38, r: 40 },   // 노란 충격 고리(바닥, 그림 속 반지름 r)
  en_tw_flash: { w: 32, h: 32, cols: 4, n: 4, cx: 16, cy: 16, rows: 2 },   // 섬광 — 줄 0 청백 · 1 금빛
  en_tw_shard: { w: 48, h: 40, cols: 6, n: 6, cx: 24, cy: 22 },   // 파란 표식 파편
  en_tw_icons: { w: 24, h: 24, cols: 3, n: 3, cx: 0, cy: 0 },   // 아이콘 — 좌표 각인 · 역행 포격 · 쌍포 구성
};
export const EN_TWIN_ICON = { mark: 0, blast: 1, form: 2 };
/* 쌍포 구성 신규 스킬 연출(12월 4일 사용자 "이팩트는 pixelfx를 통해서 만들어") — pixelfx(MIT) 시트를 design/effects/pixelfx/engineer/pack_twin2.py 가 한 줄(청백)로 묶었다.
   값은 manifest-twin2.json 과 같아야 한다(tools/engineer-twin.test.mjs 가 본다). bx · by · bl — 광선이 나가는 손 자리와 그림 속 길이 */
export const ENGINEER_PFX2 = {
  en_pf_beam: { w: 264, h: 100, cols: 6, n: 18, per: 3, cx: 26, cy: 84, fps: 15, loop: 1, bx: 41, by: 60, bl: 168 },   // arcane-beam — 흰 가운데 · 하늘색 바깥 · 짙은 파랑 줄기
  en_pf_charge: { w: 120, h: 86, cols: 8, n: 24, per: 3, cx: 62, cy: 58, fps: 15, loop: 1 },   // spell-charge — 모여드는 빛 · 도는 전자기 고리
  en_pf_rocket: { w: 114, h: 56, cols: 6, n: 18, per: 3, cx: 102, cy: 28, fps: 15, loop: 1 },   // rocket — 청백 추진 불꽃 · 흰 연기(기준점 = 탄두, 오른쪽을 본다)
  en_pf_puff: { w: 112, h: 92, cols: 10, n: 20, per: 2, cx: 56, cy: 58, fps: 15, loop: 0 },   // poof — 연기 꼬리 · 냉각 증기
  en_pf_spark: { w: 136, h: 80, cols: 8, n: 16, per: 2, cx: 44, cy: 44, fps: 30, loop: 0 },   // hit-spark — 적중 불꽃
};
// 장치 몸(직접 그린 도트, design/effects/engineer/hyper.py → hyper-manifest.json) — 미사일 발사기 · 레일 캐논 포신 · 아이콘
export const ENGINEER_HYPER = {
  en_hy_pod: { w: 32, h: 24, cols: 4, n: 4, cx: 16, cy: 22 },   // 0 접힘 · 1 반쯤 · 2 열림 · 3 관 안이 빛남
  en_hy_cannon: { w: 112, h: 44, cols: 6, n: 6, cx: 10, cy: 22 },   // 0~3 펼침 · 4 코어 충전 · 5 냉각(뒤 끝 기준, 총구가 오른쪽)
  en_hy_icons: { w: 24, h: 24, cols: 2, n: 2, cx: 0, cy: 0 },   // 0 미사일 스웜 · 1 하이퍼 레일 캐논
};
export const EN_HYPER_ICON = { swarm: 0, hyper: 1 };
