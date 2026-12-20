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
  // 좁은 광선과 굵은 파편을 섞고, 발사마다 불규칙한 각도는 수명 동안 유지한다.
  function shard(x, y, a, l, w, color) {
    const u = Math.cos(a),
      v = Math.sin(a);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x - v * w, y + u * w);
    c.lineTo(x + l * u, y + l * v);
    c.lineTo(x + v * w, y - u * w);
    c.fill();
  }
  const palette = [
    "#ffb754",
    "#40baff",
    "#ff922d",
    "#ff6824",
    "#268cff",
    "#37ffca",
    "#ffba40",
    "#76e4ff",
    "#ff365a",
    "#749aff",
  ];
  for (const f of state.effects) {
    const p = f.t / f.life,
      k = 1 - p,
      blue = palette[f.skill] || "#62caff",
      white = "#efffff",
      gold = "#ffad42";
    c.save();
    c.translate(f.target?.x ?? f.x, f.target ? f.target.y - 30 : f.y);
    c.globalAlpha = Math.min(1, k * 1.7);
    if (f.kind === "wake") {
      c.globalCompositeOperation = "lighter";
      c.rotate(Math.atan2(0.78 * Math.sin(f.angle), Math.cos(f.angle)));
      for (let j = 0; j < 42; j++) {
        const z = Math.sin(j * 372) * 20;
        shard(-150 * Math.min(1, p * 1.8) * Math.abs(Math.sin(j * 37)), z, 0, 18 + 54 * k, 1.4, j % 4 ? blue : white);
      }
    } else if (f.kind === "throw") {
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
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.28 + 0.55 * p;
      glow(45 * k + 20, blue);
      for (let j = 0; j < 32; j++) {
        c.rotate(Math.PI / 16);
        dot(36 + 26 * k, 0, j % 4 ? 4 : 13, 2, blue);
      }
      dot(-115, -1, 230, 2, blue);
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
        const color = blue;
        const strength = f.heavy ? 2.4 : f.pose === 1 ? 1.5 : 0.76;
        c.globalAlpha = k * 0.7;
        for (let j = 0; j < 12; j++) {
          const a = f.seed + j * 2.4;
          shard(0, 0, a, (12 + Math.abs(Math.sin(a * 8)) * 48) * strength * k, 3 * strength, color);
        }
        for (let j = 0; j < (f.heavy ? 58 : 13); j++) {
          const z = Math.sin(j * 71 + f.seed),
            d = (j * 0.618 + p * 0.43) % 1;
          shard(d * len, z * (4 + 28 * p) * strength, z * 0.07, (12 + 25 * k) * strength, 1.4, j % 3 ? color : white);
        }
        c.save();
        c.scale(1, 0.32);
        glow(80 * strength * k, color);
        c.restore();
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
        const color = blast && [2, 3].includes(f.skill) ? gold : blue;
        if (blast) {
          c.save();
          c.globalCompositeOperation = "source-over";
          for (let i = 0; i < 9; i++) {
            const a = f.seed + i * 2.4;
            c.save();
            c.translate(Math.cos(a) * r * p * 0.74, Math.sin(a) * r * p * 0.46 - 58 * p);
            c.globalAlpha = 0.62 * Math.sin(Math.PI * p);
            glow(r * (0.22 + p * 0.34), "#211f30");
            c.restore();
          }
          c.restore();
          c.globalAlpha = k * 0.8;
          for (let j = 0; j < 38; j++) {
            const a = f.seed + j * 2.4,
              z = Math.abs(Math.sin(17 * a));
            const d = r * (1 - k * k) * (0.45 + 0.55 * z);
            shard(
              Math.cos(a) * d,
              Math.sin(a) * d * 0.72 - 24 * p,
              a,
              (8 + z * r * 0.56) * k,
              1 + 5 * k,
              j % 5 ? color : white,
            );
          }
          c.save();
          c.scale(1, 0.12);
          c.globalAlpha = k*k*0.55;
          glow(r * 1.65 * k, white);
          c.restore();
          for (let j = 0; j < 7; j++) {
            const a = f.seed + j * 2.4;
            c.save();
            c.translate(Math.cos(a) * r * 0.47 * p, Math.sin(a) * r * 0.36 * p - 32 * p);
            c.globalAlpha = k * 0.34;
            glow(r * (0.19 + 0.22 * k), j % 3 ? color : white);
            c.restore();
          }
          c.globalAlpha = k * 0.38;
        } else {
          for (let j = 0; j < 9; j++) shard(0, 0, f.seed + j * 2.4, 48 * k * Math.abs(Math.sin(j * 34)), 2 * k, color);
        }
        if (blast) c.scale(1, 0.78);
        glow(r * (0.45 + 0.65 * Math.sin(p * Math.PI)), color);
        if (blast) glow(r * k * 0.7, white);
        for (let j = 0; j < (blast ? 94 : 14); j++) {
          const a = j * 2.4 + f.seed,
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
