// 크리스마스 무기 6종 스킬 연출 시트 뽑기(12월 13일, 게임이 쓰지 않는 기록용 스크립트)
// 쓰는 법: scratchpad/ext 에 pixelfx 를 받고(.claude/skills/pixelfx), 이 파일을 scratchpad/gen 에 두고 node make.mjs out
//         out/*.png 를 Pillow 로 무손실 WebP 로 바꿔 public/assets/game/rpg/effects/xmas-weapon/ 에 넣는다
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
const LIST = [
  // 눈꽃 지팡이 육화개화 — 눈꽃이 피어나 퍼진다(펼칠 때) · 안으로 감겨 닫힌다(닫힐 때)
  { name: "xg_flower", id: "ice/snowflake-burst", from: 0, to: 1.8, n: 14, opts: { palette: I8, count: 12, seed: 8 } },
  { name: "xg_close", id: "explosions/implosion", from: 0, to: 1.65, n: 12, opts: { palette: I7, seed: 3 } },
  // 빙관대검 빙관 붕락 — 서리 내려치기 · 얼음 가시 왕관(좌우로 뒤집어 둘레를 채운다)
  { name: "xg_cleave", id: "melee/heavy-cleave", from: 0.24, to: 0.9, n: 12, opts: { palette: I8, stone: "#78a6cc", seed: 5 } },
  { name: "xg_spikes", id: "ice/ice-spikes", from: 0.04, to: 2.1, n: 16, opts: { palette: I8, reach: 96, height: 50, seed: 3 } },
  // 서리달 카타나 잔월귀섬 — 달빛 베기 · 되돌아 베기(라벤더)
  { name: "xg_cut", id: "melee/sword-slash", from: 0.05, to: 0.5, n: 12, opts: { palette: I7, sparks: SPARK, radius: 46, seed: 2 } },
  { name: "xg_cut2", id: "melee/sword-slash", from: 0.05, to: 0.5, n: 12, opts: { palette: L7, sparks: ["#f6f1ff", "#d4caef", "#a99ad6", "#7d6cb4"], radius: 46, seed: 7 } },
  // 설록 석궁 설록 쇄빙탄 — 날아가는 얼음 창(반복) · 박힌 자리가 깨져 터진다
  { name: "xg_lance", id: "ice/ice-lance", from: 0, to: 0.8, n: 8, loop: 1, opts: { palette: I8, length: 34, seed: 13 } },
  { name: "xg_shatter", id: "ice/ice-shatter", from: 0.66, to: 1.7, n: 12, opts: { palette: I8, seed: 6 } },
  // 성야 마도서 성야의 결계 — 바닥의 별빛 마법진(반복) · 닫힐 때 별이 쏟아진다
  { name: "xg_ward", id: "arcane/rune-circle", from: 0, to: 4, n: 16, loop: 1, opts: { palette: N8, seed: 8 } },
  { name: "xg_stars", id: "arcane/star-fall", from: 0, to: 1.6, n: 14, opts: { palette: N8, seed: 13 } },
  // 순록뿔 장궁 극야의 사슴길 — 극야 화살(반복) · 갈라지는 자리의 불꽃
  { name: "xg_arrow", id: "projectiles/arrow", from: 0, to: 0.6, n: 6, loop: 1, opts: { palette: ["#3d3a6e", "#8f86c8", "#d6ebf6", "#f4fbff"], wood: ["#2a2418", "#5a4a32", "#9a8258", "#d8c49a"], steel: ["#223350", "#4f78a6", "#a8cce4", "#f4fbff"], wind: "#a8cce4", seed: 3 } },
  // 12월 13일 2차 — 새로 그린 이펙트(new-fx/ 를 pixelfx src/fx 에 넣고 index.js 에 이어 단다): 달리는 순록 · 크리스마스 장식 번쩍임
  { name: "xg_deer", id: "critters/reindeer-dash", from: 0, to: 0.48, n: 8, loop: 1, opts: { seed: 1 } },
  { name: "xg_xmas", id: "holy/xmas-burst", from: 0, to: 1.25, n: 16, opts: { seed: 2 } },
  { name: "xg_split", id: "impacts/hit-spark", from: 0, to: 0.7, n: 8, opts: { palette: ["#223350", "#4f78a6", "#78a6cc", "#a8cce4", "#d6ebf6", "#efe2b8", "#f4fbff"], height: 20, aim: 0, seed: 4 } },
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
