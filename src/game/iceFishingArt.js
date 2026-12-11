import { ICE_FISHING_MAP } from "./iceFishingData.js";

const { pool, flightMs } = ICE_FISHING_MAP;
const PINE = "/assets/game/rpg/story/places/prop-frost-pine.webp";
const SPRUCE = "/assets/game/rpg/story/places/prop-frost-spruce.webp";
const ROCK = "/assets/game/rpg/story/places/prop-frost-boulder.webp";
const ROD = "/assets/game/rpg/ice-fishing/rod.webp";
const BACKDROP = "/assets/game/rpg/ice-fishing/backdrop.webp";
const PROP = (name) => `/assets/game/rpg/ice-fishing/props/${name}.webp`;   // 낚시터 소품(Codex 그림, 12월 11일)

function oval(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

export function paintIceFishingGround(ctx, map, squash) {
  const snow = ctx.createLinearGradient(0, 0, 0, map.h);
  snow.addColorStop(0, "#9db6c9");
  snow.addColorStop(0.38, "#d2e4eb");
  snow.addColorStop(1, "#c2d6e4");
  ctx.fillStyle = snow;
  ctx.fillRect(0, 0, map.w, map.h);
  // 일정한 얼룩과 눈 결을 한 번 칠해 카메라가 움직여도 바닥 결은 그대로 둔다.
  let seed = 11;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 850; i++) {
    const x = rand() * map.w, y = rand() * map.h;
    const r = 4 + rand() * 22;
    ctx.fillStyle = i % 4 ? "#eff8ff36" : "#7da1b914";
    oval(ctx, x, y, r, r * 0.32);
    ctx.fill();
  }
  const { x, y, r } = pool;
  const ry = r * squash;
  for (const [edge, fill] of [[23, "#b0ceda"], [15, "#eef9fc"], [7, "#a3d5e9"], [0, "#366f86"]]) {
    oval(ctx, x, y, r + edge, ry + edge * squash);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  const water = ctx.createRadialGradient(x - 28, y - 52, 22, x, y, r);
  water.addColorStop(0, "#4a9dab");
  water.addColorStop(0.65, "#246681");
  water.addColorStop(1, "#163e55");
  oval(ctx, x, y, r - 2, ry - 2);
  ctx.fillStyle = water;
  ctx.fill();
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2 + rand() * 0.1;
    const length = 12 + rand() * 19;
    const px = Math.cos(a), py = Math.sin(a) * squash;
    ctx.beginPath();
    ctx.moveTo(x + px * (r + 2), y + py * (r + 2));
    ctx.lineTo(x + px * (r + 9) + py * 5, y + py * (r + 9) - px * 5);
    ctx.lineTo(x + px * (r + length), y + py * (r + length));
    ctx.strokeStyle = "#7caabe98";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
}

export function drawIceFishingScenery(ctx, time, imageOf, squash) {
  const { x, y, r } = pool;
  ctx.save();
  oval(ctx, x, y, r - 5, (r - 5) * squash);
  ctx.clip();
  for (let i = 0; i < 15; i++) {
    const px = x - r + (i * 71 + time * (4 + i % 3)) % (r * 2);
    const py = y - 135 + i * 19;
    ctx.strokeStyle = i % 3 ? "#b3f2f028" : "#edfafa45";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 17, py - 3, px + 32 + i % 5 * 5, py);
    ctx.stroke();
  }
  ctx.restore();
  const glow = (gx, gy, r, a) => {   // 모닥불 · 등불 둘레 따뜻한 빛 — 살짝 일렁인다
    const k = a * (0.85 + Math.sin(time * 7 + gx) * 0.08 + Math.sin(time * 13 + gy) * 0.07);
    const light = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    light.addColorStop(0, `rgba(255, 168, 92, ${k})`);
    light.addColorStop(1, "rgba(255, 168, 92, 0)");
    ctx.fillStyle = light;
    oval(ctx, gx, gy, r, r * squash);
    ctx.fill();
  };
  const back = imageOf(BACKDROP);   // 위쪽 얼음 절벽 · 언 폭포 띠(Codex 그림)
  if (back) ctx.drawImage(back, -60, 290 - 1280 * back.naturalHeight / back.naturalWidth, 1280, 1280 * back.naturalHeight / back.naturalWidth);
  // [그림, 발 x, 발 y, 높이] — 걷는 길(입구 · 물가)은 비워 둔다
  const props = [
    [PINE, 78, 394, 185], [SPRUCE, 177, 372, 155], [PINE, 291, 360, 137],
    [SPRUCE, 865, 362, 148], [PINE, 973, 391, 185], [SPRUCE, 1083, 420, 168],
    [PROP("hut"), 112, 590, 170], [PROP("drying-rack"), 268, 512, 92], [PROP("barrels"), 1080, 600, 104],
    [PROP("snowman"), 440, 338, 92], [PROP("ice-hole"), 745, 338, 62], [PROP("ice-hole"), 92, 842, 66],
    [PROP("campfire"), 210, 690, 70], [PROP("sled"), 935, 712, 86],
    [PROP("lantern"), 360, 784, 104], [PROP("lantern"), 800, 784, 104],
    [ROCK, 154, 617, 98], [ROCK, 985, 625, 110],
    [SPRUCE, 250, 935, 140], [PINE, 1120, 940, 150], [PROP("barrels"), 690, 905, 78],
  ];
  for (const [url, px, py, size] of props) {
    const image = imageOf(url);
    if (!image) continue;
    const width = size * image.naturalWidth / image.naturalHeight;
    ctx.drawImage(image, px - width / 2, py - size, width, size);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glow(210, 672, 110, 0.16);
  glow(378, 728, 52, 0.15);
  glow(818, 728, 52, 0.15);
  ctx.restore();
}

export function drawIceFishingLine(ctx, hero, line, imageOf) {
  const { cast, now, biting } = line;
  const { spot } = cast;
  const flight = Math.max(0, Math.min(1, (now - cast.thrownAt) / flightMs));
  const direction = spot.x < hero.x ? -1 : 1;
  const handX = hero.x + 11 * direction, handY = hero.y - 40;
  const tipX = handX + 46 * direction, tipY = handY - 33;
  const x = tipX + (spot.x - tipX) * flight;
  const waterY = tipY + (spot.y - tipY) * flight;
  const dip = biting ? Math.sin(now / 58) * 3 : Math.sin(now / 240) * 0.9;
  const y = waterY - Math.sin(flight * Math.PI) * 64 + dip;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo((tipX + x) / 2, (tipY + y) / 2 + (biting ? 2 : 12 * flight), x, y);
  ctx.strokeStyle = "#effaff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (flight === 1) {
    const radius = 6 + (now % (biting ? 420 : 950)) / (biting ? 24 : 92);
    oval(ctx, spot.x, spot.y + 2, radius, radius * 0.48);
    ctx.strokeStyle = biting ? "#ffe2a6" : "#dcffff89";
    ctx.stroke();
  }
  oval(ctx, x, y, 5, 6);
  ctx.fillStyle = "#ed6952";
  ctx.fill();
  oval(ctx, x, y + 2, 4, 2);
  ctx.fillStyle = "#fff6ea";
  ctx.fill();
  const rod = imageOf(ROD);
  if (rod) {
    ctx.translate(handX, handY);
    ctx.scale(direction, 1);
    // 원본 낚싯대에 그려진 줄과 찌는 가리고, 물 위치까지 이어진 줄을 위에서 따로 그린다.
    ctx.beginPath(); ctx.moveTo(-12, 16); ctx.lineTo(51, -43); ctx.lineTo(56, -29);
    ctx.lineTo(0, 23); ctx.closePath(); ctx.clip();
    ctx.drawImage(rod, -13, -45, 69, 69);
  } else {
    ctx.beginPath(); ctx.moveTo(handX - 7 * direction, handY + 10);
    ctx.quadraticCurveTo(handX + 24 * direction, handY - 32, tipX, tipY);
    ctx.strokeStyle = "#765035"; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}
