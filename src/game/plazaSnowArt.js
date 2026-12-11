// 광장 그림의 풀밭에 쌓인 눈은 그림마다 한 번만 계산한다.
const winterGround = new WeakMap();

export function winterPlazaGround(image) {
  const cached = winterGround.get(image);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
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

// 눈발은 화면 밖에서 다시 나타나며, 느린 기기에서는 먼 눈발만 그린다.
const SNOW = { distant: 64, near: 36, pad: 12 };
const wrap = (x, span) => ((x % span) + span) % span;

export function drawPlazaSnow(ctx, cam, width, height, time, reduced) {
  const pad = SNOW.pad;
  ctx.save();
  ctx.fillStyle = "#f3faff";
  const count = SNOW.distant + (reduced ? 0 : SNOW.near);
  for (let i = 0; i < count; i++) {
    const near = i >= SNOW.distant;
    const x = wrap(i * 146.37 + time * (near ? 22 : 12) + Math.sin(time * 1.7 + i) * 9, width + pad * 2) - pad;
    const y = wrap(i * 83.61 + time * ((near ? 45 : 24) + i % 9), height + pad * 2) - pad;
    ctx.globalAlpha = (near ? 0.62 : 0.36) + (i % 4) * 0.07;
    const size = near ? 3 : 2;
    ctx.fillRect(Math.round(cam.x + x), Math.round(cam.y + y), size, size);
  }
  ctx.restore();
}
