// 이야기 맵에는 실내와 야외가 섞여 있어 노천 장소를 따로 고른다.
const OUTDOOR_STORY = new Set(["convoy", "relay", "mine", "ruin-north", "ruin-east", "ruin-south", "ruin-west"]);

export function isWinterMap(map) {
  return !map.zone && (map.id === "plaza" || !!(map.village || map.wild || map.race || map.guildHall || map.iceFishing)
    || map.id === "arena" || OUTDOOR_STORY.has(map.id));
}

// 야외 맵 바닥에 쌓인 눈은 그림마다 한 번만 계산한다.
const winterGround = new WeakMap();

export function winterMapGround(image) {
  const cached = winterGround.get(image);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const green = Math.max(0, Math.min(1, (g - Math.max(r, b) + 2) / 11));
    const light = (r + 2 * g + b) / 4;
    const snow = Math.min(1, green * 0.96 + 0.15);
    const frost = 132 + light * 0.43;
    data[i] = r + (frost - r) * snow;
    data[i + 1] = g + (frost + 12 - g) * snow;
    data[i + 2] = b + (frost + 27 - b) * snow;
  }
  ctx.putImageData(pixels, 0, 0);
  winterGround.set(image, canvas);
  return canvas;
}

// 카메라와 별개인 광장 좌표에 눈발을 두고, 보이는 칸만 그린다.
const SNOW = { tile: 512, distant: 24, near: 13, pad: 4 };
const wrap = (x, span) => ((x % span) + span) % span;

export function drawMapSnow(ctx, cam, width, height, time, reduced) {
  const { tile, pad, distant, near } = SNOW;
  const left = cam.x - pad, top = cam.y - pad;
  const right = cam.x + width + pad, bottom = cam.y + height + pad;
  ctx.save();
  ctx.fillStyle = "#f3faff";
  const count = distant + (reduced ? 0 : near);
  for (let i = 0; i < count; i++) {
    const close = i >= distant;
    const x = wrap(i * 146.37 + time * (close ? 22 : 12) + Math.sin(time * 1.7 + i) * 9, tile);
    const y = wrap(i * 83.61 + time * ((close ? 45 : 24) + i % 9), tile);
    const size = close ? 3 : 2;
    ctx.globalAlpha = (close ? 0.62 : 0.36) + (i % 4) * 0.07;
    for (let px = x + Math.ceil((left - x) / tile) * tile; px < right; px += tile) {
      for (let py = y + Math.ceil((top - y) / tile) * tile; py < bottom; py += tile) {
        ctx.fillRect(Math.round(px), Math.round(py), size, size);
      }
    }
  }
  ctx.restore();
}

// 매대 그림과 기본 차양의 지붕선이 같은 높이에 있다.
export function drawWinterStall(ctx) {
  ctx.save();
  ctx.fillStyle = "#ccdced";
  ctx.fillRect(-63, -101, 126, 5);
  ctx.fillStyle = "#f3f8ff";
  ctx.fillRect(-62, -104, 124, 4);
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(-58 + i * 16, -100, 8 + i % 3, 2 + i % 4);
  }
  for (let i = 0; i < 25; i++) {
    const x = -60 + i * 5;
    const y = -90 + Math.round(Math.sin(i * Math.PI / 24) * 8);
    ctx.fillStyle = "#173d2e";
    ctx.fillRect(x - 2, y + 1, 7, 5);
    ctx.fillStyle = i % 2 ? "#306447" : "#427957";
    ctx.fillRect(x, y, 5, 3);
    if (i % 4 === 1) {
      ctx.fillStyle = i % 8 === 1 ? "#f8d47b" : "#ec6264";
      ctx.fillRect(x, y + 3, 3, 3);
    }
  }
  ctx.fillStyle = "#932637";
  ctx.fillRect(-9, -87, 18, 7);
  ctx.fillRect(-6, -81, 4, 7);
  ctx.fillRect(2, -81, 4, 7);
  ctx.fillStyle = "#e45d65";
  ctx.fillRect(-8, -87, 6, 2);
  ctx.fillRect(2, -87, 6, 2);
  ctx.fillStyle = "#f9d68c";
  ctx.fillRect(-2, -86, 4, 5);
  ctx.restore();
}
