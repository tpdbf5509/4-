export function drawSpecialistFx(c, state, cam) {
  c.save();
  c.scale(cam.z || 1, cam.z || 1);
  c.translate(-cam.x, -cam.y);
  const dot = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function glow(r, color) {
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color + "00");
    c.fillStyle = grad;
    c.fillRect(-r, -r, r * 2, r * 2);
  }
  for (const f of state.effects) {
    const p = f.t / f.life,
      k = 1 - p,
      blue = "#62caff",
      white = "#efffff",
      gold = "#ffad42";
    c.save();
    c.translate(f.target?.x ?? f.x, f.target ? f.target.y - 30 : f.y);
    c.globalAlpha = Math.min(1, k * 1.7);
    if (f.kind === "throw") {
      c.globalAlpha = 1;
      c.translate(p * f.dx, p * f.dy - 86 * Math.sin(p * Math.PI));
      c.rotate(11 * p);
      dot(-5, -6, 10, 13, "#344550");
      dot(-3, -9, 6, 3, white);
      dot(-5, -3, 10, 3, f.flash ? blue : gold);
    } else if (f.kind === "shell") {
      c.translate(-f.side * 32 * p, 32 * p - 19 * Math.sin(Math.PI * p));
      c.rotate(13 * p);
      dot(-2, -1, 5, 2, "#efbc65");
    } else if (f.kind === "scope") {
      c.globalAlpha = 1;
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        const r = 13 + 46 * k * k;
        dot(r, -1, 14, 2, white);
        for (let j = 0; j < 10; j++) {
          const a = j * 0.11 + p * 1.57;
          dot(r * Math.cos(a), r * Math.sin(a), 2, 2, blue);
        }
      }
      dot(-1, -1, 3, 3, white);
    } else {
      c.globalCompositeOperation = "lighter";
      if (f.kind === "shot") {
        const muzzle = [0, 46, 25, 21][f.pose];
        const x = muzzle * f.side,
          y = f.pose === 1 ? 2 : -7;
        c.translate(x, y);
        c.rotate(Math.atan2(f.dy - y, f.dx - x));
        const len = Math.hypot(f.dx - x, f.dy - y),
          w = f.heavy ? 7 : f.pose === 1 ? 3 : 1;
        const color = f.pose === 1 ? blue : gold;
        c.globalAlpha = k * 0.26;
        dot(0, -w, len, w * 2, color);
        c.globalAlpha = k * k;
        dot(0, -w / 2, len, w, white);
        glow((20 + w * 4) * k, color);
        for (let j = 0; j < 13; j++) {
          const a = Math.sin(j * 15 + Math.floor(p * 6)) * 0.8;
          dot((j * 3 + 3) * k, a * j * 1.4, 2 + (j % 5), 2, j % 3 ? color : white);
        }
      } else {
        const blast = f.kind === "blast",
          r = blast ? f.r : 29;
        const color = blast && !f.flash ? gold : blue;
        if (blast) c.scale(1, 0.78);
        glow(r * (0.45 + 0.65 * Math.sin(p * Math.PI)), color);
        if (blast) glow(r * k * 0.7, white);
        for (let j = 0; j < (blast ? 94 : 14); j++) {
          const a = j * 2.4 + f.x,
            d = r * (1 - k * k) * (0.3 + 0.77 * Math.abs(Math.sin(j * 37)));
          const size = 1 + Math.floor(k * (j % 7));
          dot(d * Math.cos(a), d * Math.sin(a) + (blast ? 45 * p * p - 26 * p : 0), size, size, j % 3 ? color : white);
        }
      }
    }
    c.restore();
  }
  c.restore();
}
