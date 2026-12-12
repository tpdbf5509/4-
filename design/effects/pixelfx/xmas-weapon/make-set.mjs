// 크리스마스 무기 6종 스킬 연출 시트 뽑기(12월 13일, 게임이 쓰지 않는 기록용 스크립트)
// 쓰는 법: scratchpad/ext 에 pixelfx 를 받고(.claude/skills/pixelfx), 이 파일을 scratchpad/gen 에 두고 node make.mjs out
//         out/*.png 를 Pillow 로 무손실 WebP 로 바꿔 public/assets/game/rpg/effects/xmas-weapon/(무기 xg_*) · xmas-set/(세트 xs_*) 에 넣는다
// — void-weapon/make.mjs 와 같은 방식. 서리빛(톤다운 푸른 회색 → 옅은 하늘, 흰색은 가운데에만) · 성야빛(남보라 → 옅은 금빛)
import { loadEffect, renderFrames, canvas, save } from "../ext/pixelfx/tools/lib/fxlib.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
const OUT = process.argv[2], ONLY = process.argv[3] || "";
mkdirSync(OUT, { recursive: true });
const I8 = ["#141c2e", "#223350", "#35507a", "#4f78a6", "#78a6cc", "#a8cce4", "#d6ebf6", "#f4fbff"];
const I7 = I8.slice(1);
const L7 = ["#1e1838", "#352c5e", "#54478a", "#7d6cb4", "#a99ad6", "#d4caef", "#f6f1ff"];   // 카타나 되돌아 베기 — 라벤더
const N8 = ["#151328", "#272447", "#3d3a6e", "#5c58a0", "#8f86c8", "#c9bde6", "#efe2b8", "#fff8e2"]; // 성야 — 남보라 → 금빛
const SPARK = ["#f4fbff", "#d6ebf6", "#a8cce4", "#78a6cc"];
const G6 = ["#2a2a3a", "#4a5a6e", "#8fa2b6", "#c6d4e2", "#eaf1f8", "#fbfdff"];   // 눈 — 잿빛 푸른 → 눈빛
const GOLD8 = ["#2e2412", "#5a4620", "#8c6c30", "#bf9848", "#dcbd6e", "#efd99a", "#faf0c8", "#fffbea"];
const LIST = [
  // 2세트(결투) 빙판 — 둘레에 얼음 결정이 피었다 녹는다(2.5초)
  { name: "xs_ice", id: "ice/frost-nova", from: 1.05, to: 3.3, n: 16, opts: { palette: I8, reach: 70, seed: 4 } },
  // 2세트(사냥) 눈밭 — 눈빛 고리가 퍼지고 회복 표시가 솟는다(3초)
  { name: "xs_snow", id: "holy/heal-aoe", from: 0.1, to: 2.9, n: 16, opts: { palette: ["#3a4656", "#5a6a7e", "#8394aa", "#a8b8cc", "#c8d6e4", "#e2ebf4", "#f2f7fb", "#fdfeff"], reach: 100, seed: 6 } },
  // 4세트(사냥) 대형 선물 상자 — 떨어진 자리의 폭죽(빨강 · 금 · 초록, 톤다운)
  { name: "xs_gift", id: "explosions/firework-burst", from: 0.95, to: 3.2, n: 14, opts: { palette: ["#2a1416", "#5a2026", "#8e3036", "#b84a4a", "#d97a6e", "#efb8a8", "#fbeee6"], core: GOLD8.slice(1), seed: 9 } },
  // 2세트(결투) 서리 — 머리 위에 도는 얼음 결정(반복) · 4세트 빙결 — 얼음 덩이에 갇혔다 깨진다
  { name: "xs_frost", id: "ice/ice-crystal", from: 0, to: 3, n: 12, loop: 1, opts: { palette: I8, seed: 5 } },
  { name: "xs_freeze", id: "ice/ice-shatter", from: 0.1, to: 1.5, n: 14, opts: { palette: I8, seed: 11 } },
  // 4세트(결투) 눈사람 외투 — 두를 때 번쩍 · 몸 둘레 눈빛 막(반복) · 깨질 때 눈송이가 흩어진다
  { name: "xs_coat_on", id: "pickups/collect-burst", from: 0, to: 1.2, n: 10, opts: { palette: I8, seed: 3 } },
  { name: "xs_coat", id: "holy/divine-shield", from: 0, to: 2.4, n: 12, loop: 1, opts: { palette: I8, radius: 26, seed: 8 } },
  { name: "xs_coat_break", id: "holy/feather-burst", from: 0, to: 1.6, n: 12, opts: { palette: G6, glow: "#dcefff", seed: 4 } },
  // 성야의 결계 보호막 — 금빛 막
  { name: "xs_star", id: "holy/divine-shield", from: 0, to: 2.4, n: 12, loop: 1, opts: { palette: GOLD8, radius: 24, seed: 3 } },
];
const man = {};
for (const s of LIST.filter((s) => s.name.startsWith(ONLY))) {
  const fx = await loadEffect(s.id);
  const r = renderFrames(fx, { fps: 30, actor: false, options: s.opts });
  const pick = [];
  for (let i = 0; i < s.n; i++) {
    const t = s.from + (s.loop ? i / s.n : i / (s.n - 1)) * (s.to - s.from);
    pick.push(r.frames[Math.min(r.n - 1, Math.round(t * 30))]);
  }
  const { w, h } = r;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  pick.forEach((f) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f.clear[(y * w + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, n = pick.length;
  const cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * ch) / cw)))), rows = Math.ceil(n / cols);
  const img = canvas(cols * cw, rows * ch, [0, 0, 0, 0]);
  pick.forEach((f, i) => {
    const buf = new Uint8ClampedArray(cw * ch * 4);
    for (let y = 0; y < ch; y++) buf.set(f.clear.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1 + 1) * 4), y * cw * 4);
    img.paste(buf, cw, ch, (i % cols) * cw, Math.floor(i / cols) * ch);
  });
  save(`${OUT}/${s.name}.png`, img.png());
  man[s.name] = { src: s.id, w: cw, h: ch, cols, n, loop: s.loop ? 1 : 0, px: fx.meta.origin[0] - x0, py: fx.meta.origin[1] - y0 };
  console.log(s.name, JSON.stringify(man[s.name]));
}
writeFileSync(`${OUT}/manifest.json`, JSON.stringify(man));
