/* 히든 직업 BLACK DRAGON 014 — 도트 시트 규격. design/effects/pixelfx/blackdragon/pack.py 가 쓴다(손으로 고치지 않는다).
   w · h 한 칸, n 칸 수, q 촘촘히 담은 배수(사용자 그림), up 한 칸을 나눈 장면 수, cols 한 줄 칸 수(넘으면 다음 줄로), cx · cy 기준점, fps 빠르기, loop 되풀이. 색 · 부위 줄은 그 아래로 이어진다 */
export const BD_SRC = "/assets/game/rpg/effects/hidden-jobs/blackdragon/";
export const BD_PX = {
  head: { w: 100, h: 96, n: 13, cols: 13, cx: 50, cy: 48, fps: 10, loop: 1 }, // 흑룡 머리 — 칸은 각도 -90 ~ 90도(15도 간격), 줄 0 다문 입 · 1 벌린 입
  bighead: { w: 201, h: 192, n: 13, cols: 13, cx: 100, cy: 96, fps: 10, loop: 1 }, // 큰 흑룡 머리(두 배)
  body: { w: 59, h: 49, n: 13, cols: 13, cx: 31, cy: 31, fps: 10, loop: 1 }, // 몸 한 마디 — 줄 0 비늘 · 1 등지느러미 · 2 · 3 붉은 용
  leg: { w: 121, h: 97, n: 13, cols: 13, cx: 58, cy: 34, fps: 10, loop: 1 }, // 앞발
  tail: { w: 91, h: 138, n: 13, cols: 13, cx: 69, cy: 69, fps: 10, loop: 1 }, // 꼬리 끝
  bite: { w: 312, h: 243, n: 18, cols: 13, cx: 230, cy: 133, fps: 24, up: 2 }, // 용의 턱 — 닫히는 칸 9
  slash: { w: 157, h: 291, n: 10.5, cols: 21, cx: -3, cy: 138, fps: 24, up: 2 }, // 발도 초승달(반지름 140) — 줄 1 물속 분신의 검은 칼
  line: { w: 315, h: 61, n: 12.5, cols: 13, cx: 0, cy: 26, fps: 24, up: 2 }, // 휜 칼길(길이 300, 왼쪽 끝이 기준)
  hit: { w: 151, h: 148, n: 11.5, cols: 23, cx: 86, cy: 65, fps: 30, up: 2 }, // 베인 자국
  burst: { w: 341, h: 374, n: 17, cols: 12, cx: 171, cy: 305, fps: 20, up: 2 }, // 흑염 폭발
  ring: { w: 400, h: 270, n: 4, cols: 8, cx: 200, cy: 200, fps: 20, up: 2, loop: 1 }, // 도는 칼의 자취(위에서 본 것, 반지름 200)
  rift: { w: 362, h: 440, n: 16.5, cols: 11, cx: 190, cy: 395, fps: 20, up: 2 }, // 용오름 — 칸 0~2 솟음 · 3~8 도는 되풀이 · 9~ 흩어짐
  pool: { w: 434, h: 344, n: 8, cols: 9, cx: 217, cy: 171, fps: 10, up: 2, loop: 1 }, // 검은 수면(바닥, 반지름 206)
  mirror: { w: 478, h: 359, n: 14.5, cols: 8, cx: 239, cy: 269, fps: 20, up: 2 }, // 역방향 참격
  bolt: { w: 160, h: 62, n: 6, cols: 6, cx: 0, cy: 31, fps: 20, loop: 1 }, // 붉은 전류 한 도막(160)
  thunder: { w: 258, h: 400, n: 12, cols: 12, cx: 112, cy: 335, fps: 20 }, // 묵뢰
  claw: { w: 220, h: 340, n: 12, cols: 18, cx: 48, cy: 185, fps: 24, up: 2 }, // 용의 왼손
  aura: { w: 100, h: 106, n: 8, cols: 16, cx: 49, cy: 100, fps: 10, up: 2, loop: 1 }, // 역린의 붉은 연기 — 줄은 세기
  crack: { w: 226, h: 189, n: 11, cols: 18, cx: 101, cy: 94, fps: 10, up: 2 }, // 진홍 균열(바닥)
  scale: { w: 46, h: 34, n: 8, cols: 8, cx: 22, cy: 17, fps: 10, loop: 1 }, // 비늘 한 장
  fang: { w: 265, h: 112, n: 11, cols: 15, cx: 0, cy: 50, fps: 24, up: 2 }, // 용아 — 소용돌이 창
  nova: { w: 313, h: 295, n: 18.6, cols: 13, cx: 159, cy: 238, fps: 18, up: 1.6667 }, // 흑염 대폭발(큰 마무리 뒤, 절반 크기)
  flame: { w: 81, h: 175, n: 11, cols: 22, cx: 40, cy: 167, fps: 24, up: 2 }, // 칼길에서 솟는 불길 — 줄 1 은 붉은 불길, 줄 2 · 3 은 그 속
  sword: { w: 492, h: 114, n: 3, cols: 3, cx: 108, cy: 54, fps: 10, loop: 1, q: 3 }, // 흑룡도(사용자 그림, 도트가 아니다) — 칸 0 뽑은 검 · 1 검집에 든 검 · 2 빈 검집
  horns: { w: 78, h: 53, n: 3, cols: 3, cx: 39, cy: 25, fps: 10, loop: 1 }, // 반인반룡 — 칸 0 옆 뿔 · 1 앞 뿔 · 2 용의 팔
};
export const BD_ICONS = ["fire", "draw", "cross", "fang", "flurry", "spin", "scales", "thunder", "coil", "fall", "twin", "nine", "domain", "heaven", "end", "sever", "awake"];   // icons.webp 의 칸 차례
