/* 바다거북 무기의 시전·타격·잔류 연출. 지면 효과만 RPG의 원근 비율을 적용한다. */
import { bloom, ring } from './combatFx.js';
import { TURTLE_TONE as T } from './turtleBossArt.js';
import { worldArt, worldArtFrame } from './worldEquipmentData.js';

const TAU = Math.PI * 2;
const clamp = p => Math.min(1, Math.max(0, p));
const ease = p => 1 - (1 - clamp(p)) ** 3;
const SEA = '#32cfd6', FOAM = '#dcfff9', ABYSS = '#103750', GOLD = '#e7bc7d';
const anchorArt = worldArtFrame(worldArt('turtle_great'));
let anchorImage;

function ripple(ctx, r, p, sq, q, color = SEA) {
  const count = q < .7 ? 2 : 4;
  for (let i = 0; i < count; i++) {
    const t = (p - i * .085) / (1 - i * .085);
    if (t < 0 || t >= 1) continue;
    const radius = r * (.18 + .84 * ease(t));
    ring(ctx, 0, 0, radius, sq, ABYSS, (1 - t) * .72, 9);
    ring(ctx, 0, 0, radius, sq, i ? color : FOAM, (1 - t) ** 1.5 * .67, i ? 2 : 3);
  }
}

function spray(ctx, rx, height, p, q, count, seed, color = SEA) {
  ctx.save();
  ctx.strokeStyle = color;
  for (let i = 0; i < Math.ceil(count * q); i++) {
    const t = clamp((p - (i % 5) * .024) * 1.12);
    const a = i * 2.39996 + seed, speed = .34 + ((i * 23) % 31) / 36;
    const dx = Math.cos(a) * rx * speed, dy = Math.sin(a) * rx * .41 * speed;
    const lift = 4 * t * (1 - t) * height * speed;
    ctx.globalAlpha = (.42 + speed * .36) * Math.sin(Math.PI * t) ** .49;
    ctx.lineWidth = i % 6 ? 1.6 : 3.1;
    ctx.beginPath();
    ctx.moveTo(dx * t, dy * t - lift);
    ctx.lineTo(dx * (t + .037), dy * (t + .037) - lift + (2 * t - 1) * height * .09 * speed);
    ctx.stroke();
  }
  ctx.restore();
}

function surfaceSplash(ctx, r, p, sq) {
  const spread = r * (.30 + ease(p) * .78), height = r * (.12 + Math.sin(p * Math.PI) * .16);
  ctx.save(); ctx.globalAlpha *= (1 - p) ** 2;
  ctx.fillStyle = '#5acbdca8'; ctx.strokeStyle = FOAM; ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    const tip = side * spread;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(tip * .28, -height * 1.21, tip * .83, -height * .39, tip, -height);
    ctx.quadraticCurveTo(tip * .89, height * .58 * sq, 0, 0);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(tip * .20, -height * .49);
    ctx.quadraticCurveTo(tip * .74, -height * .38, tip, -height); ctx.stroke();
  }
  ctx.restore();
}

function paintAnchor(ctx) {
  if (!anchorImage && typeof Image !== 'undefined') {
    anchorImage = new Image();
    anchorImage.src = anchorArt.atlas;
  }
  if (anchorImage?.naturalWidth) {
    const w = anchorImage.naturalWidth / anchorArt.columns, h = anchorImage.naturalHeight;
    ctx.drawImage(anchorImage, anchorArt.cell * w, 0, w, h, -68, -121, 136, 136);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(0, -98); ctx.lineTo(0, -15);
  ctx.moveTo(-24, -72); ctx.lineTo(24, -72);
  ctx.moveTo(-44, -55); ctx.quadraticCurveTo(-45, -8, 0, -14); ctx.quadraticCurveTo(45, -8, 44, -55);
  ctx.strokeStyle = '#382d24'; ctx.lineWidth = 12; ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.stroke();
}

function anchor(ctx, f, p, sq, q) {
  const dx = Math.cos(f.a) * f.len * .78, dy = Math.sin(f.a) * f.len * .78 * sq;
  if (f.impact) {
    ctx.save();
    ctx.scale(1, sq); ctx.rotate(f.a);
    const width = f.w * (.22 + p * .28);
    const water = ctx.createLinearGradient(0, -width, 0, width);
    water.addColorStop(0, 'transparent'); water.addColorStop(.5, '#21687ea8'); water.addColorStop(1, 'transparent');
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = water;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(f.len * .53, -width, f.len, 0);
    ctx.quadraticCurveTo(f.len * .59, width, 0, 0); ctx.fill();
    for (const [color, size] of [[ABYSS, 11], [GOLD, 3]]) {
      ctx.strokeStyle = color; ctx.lineWidth = size;
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let i = 1; i <= 14; i++) ctx.lineTo(f.len * i / 14, Math.sin(i * 4.2) * (6 + p * 6));
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.translate(dx, dy);
  const fall = f.impact ? 0 : (1 - p ** 2.6) * 154;
  ring(ctx, 0, 0, 31 + fall * .13, sq, GOLD, f.impact ? 0 : .55, 2);
  if (f.impact) {
    ripple(ctx, 152, p, sq, q, GOLD);
    surfaceSplash(ctx, 148, p, sq);
    bloom(ctx, 0, -10, 134, GOLD, .68 * (1 - p) ** 3);
    spray(ctx, 177, 86, p, q, 32, .3, GOLD);
  }
  ctx.save();
  ctx.translate(0, -fall + (f.impact ? p * 28 : 0));
  ctx.rotate(f.impact ? p * .12 : -.22 * (1 - p));
  ctx.globalAlpha *= f.impact ? (1 - p) ** .68 : .46 + p * .54;
  const links = q < .7 ? 5 : 10;
  for (let i = links - 1; i >= 0; i--) {
    const x = Math.sin(i * .54 + p * 3) * i * (f.impact ? 1.45 : .58);
    const y = -101 - i * 10;
    ctx.strokeStyle = '#171e26'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 2.6 : 5.6, 7, -.16, 0, TAU); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.7; ctx.stroke();
  }
  paintAnchor(ctx);
  ctx.restore();
}

function column(ctx, f, p, sq, q) {
  const r = f.r, rise = ease(p / .22);
  const h = 6 + rise * (1 - p) ** .77 * r * (1.84 + (f.beat || 1) * .40);
  const w = r * (.34 + p * .21);
  ripple(ctx, r * 1.08, p, sq, q);
  bloom(ctx, 0, -h * .47, r, SEA, .26 * (1 - p));
  const count = q < .7 ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const a = i / (count - 1) * 2 - 1, side = Math.sign(a), x = a * w * .63;
    const tip = h * (1 - Math.abs(a) * .52), curl = side * w * (.74 + p * .55);
    const fill = ctx.createLinearGradient(0, -tip, 0, 3);
    fill.addColorStop(0, FOAM); fill.addColorStop(.23, i % 2 ? '#69e3e4' : '#2c98bb');
    fill.addColorStop(.72, i % 2 ? '#136787d5' : '#104465de'); fill.addColorStop(1, '#166c8900');
    ctx.globalAlpha = (1 - p) ** 1.2;
    ctx.fillStyle = fill; ctx.strokeStyle = '#c6fff1ac'; ctx.lineWidth = i % 2 ? 1.8 : 1;
    ctx.beginPath(); ctx.moveTo(x - w * .36, 2);
    ctx.bezierCurveTo(x - w * .22, -tip * .34, x + curl * .35, -tip * .95, x + curl, -tip);
    ctx.bezierCurveTo(x + curl * .49, -tip * .65, x + w * .28, -tip * .29, x + w * .28, 2);
    ctx.stroke(); ctx.fill();
    ctx.strokeStyle = FOAM; ctx.lineWidth = i % 2 ? 2.7 : 1.8;
    ctx.beginPath(); ctx.moveTo(x + curl * .37, -tip * .80);
    ctx.quadraticCurveTo(x + curl * .69, -tip * 1.03, x + curl, -tip); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  spray(ctx, r * (f.final ? 1.77 : 1.34), r * 2, p, q, f.final ? 45 : 29, f.beat || 1, FOAM);
}


function orbEdge(ctx, r, phase) {
  ctx.beginPath();
  for (let i = 0; i <= 44; i++) {
    const a = i * TAU / 44, bump = 1 + .026 * Math.sin(a * 5 + phase) + .018 * Math.sin(a * 9 - phase);
    ctx.lineTo(Math.cos(a) * r * bump, Math.sin(a) * r * bump * .87);
  }
  ctx.closePath();
}

function orb(ctx, r, p, q, phase) {
  const fill = ctx.createRadialGradient(-r * .32, -r * .39, 1, 0, 0, r);
  fill.addColorStop(0, '#4ca7b05d'); fill.addColorStop(.6, '#10234bbd');
  fill.addColorStop(.90, '#154868d4'); fill.addColorStop(1, '#6bd1dcae');
  orbEdge(ctx, r, phase); ctx.fillStyle = fill; ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#62dadb49'; ctx.beginPath(); ctx.moveTo(-r, r * .26);
  ctx.bezierCurveTo(-r * .45, -r * .46, r * .55, r * .42, r, -r * .18);
  ctx.lineTo(r, r); ctx.lineTo(-r, r); ctx.fill();
  const specks = q < .7 ? 7 : 20;
  for (let i = 0; i < specks; i++) {
    const a = i * 2.4 + phase * .25, d = r * (.19 + (i * 17 % 29) / 44);
    ctx.fillStyle = i % 4 ? '#8fe7f0a0' : '#e5ffffdc';
    ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d * .79, i % 4 ? 1.4 : 3, 1.9);
  }
  ctx.restore();
  orbEdge(ctx, r, phase);
  ctx.strokeStyle = '#66e4f1b8'; ctx.lineWidth = 2; ctx.stroke();
  for (const [start, span, weight] of [[3.40, 1.26, 3.3], [4.81, .35, 1.8], [.45, .91, 2.1]]) {
    ctx.strokeStyle = FOAM; ctx.lineWidth = weight; ctx.beginPath();
    ctx.ellipse(0, 0, r * .98, r * .86, 0, start + p * .22, start + span + p * .22); ctx.stroke();
  }
}

function pressure(ctx, f, p, sq, q) {
  const r = f.r, beat = f.beat || 0;
  if (f.final) {
    ripple(ctx, r * 1.12, p, sq, q);
    bloom(ctx, 0, -39, r * .96, '#abffff', .60 * (1 - p) ** 4);
    const count = q < .7 ? 11 : 24;
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count, dir = Math.cos(a), vert = Math.sin(a);
      const d = r * (.30 + ease(p) * (i % 3 ? .77 : 1.02));
      const x = d * dir, y = d * vert * sq - Math.sin(p * Math.PI) * (48 + i % 5 * 18) - 27;
      const size = r * (.14 + (i % 6) * .023) * (1 - p) ** .65;
      ctx.globalAlpha = (1 - p) ** 1.15;
      ctx.fillStyle = i % 2 ? '#186082' : '#2da9bb'; ctx.strokeStyle = FOAM; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(x + dir * size, y + vert * size - size * .52);
      ctx.lineTo(x + vert * size * .38, y - dir * size * .32);
      ctx.lineTo(x - dir * size * .44, y - vert * size * .15 + size * .33);
      ctx.lineTo(x - vert * size * .47, y + dir * size * .29);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    spray(ctx, r * 1.23, r * .95, p, q, 43, 4.8, '#aefbff');
    return;
  }
  const squeeze = beat === 2 ? ease((p - .61) / .39) : 0;
  const radius = r * (f.charge ? .14 + .40 * ease(p) : .61 + beat * .035 - p * .25 - squeeze * .20);
  const y = -28 - radius * .48;
  if (f.charge) {
    ring(ctx, 0, 0, r, sq, '#7bd1df', .61 * ease(p), 2);
    ring(ctx, 0, 0, r * (1 - p * .75), sq, FOAM, .53 * ease(p), 2);
  } else {
    ripple(ctx, r, p, sq, q);
    bloom(ctx, 0, y, radius * 1.25, '#82f9ff', .28 * (1 - p) ** 3);
  }
  ctx.save(); ctx.translate(0, y);
  orb(ctx, radius, p, q, beat * 1.9 + p * 6);
  if (squeeze) {
    bloom(ctx, 0, 0, radius * 1.8, SEA, squeeze * .44);
    ctx.globalAlpha = squeeze;
    ctx.strokeStyle = FOAM; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-radius * .75, -radius * .45); ctx.lineTo(-radius * .22, -radius * .15);
    ctx.lineTo(-radius * .34, radius * .26); ctx.lineTo(radius * .33, radius * .11);
    ctx.lineTo(radius * .58, radius * .47); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const currents = q < .7 ? 3 : 6;
  for (let i = 0; i < currents; i++) {
    const a = i * TAU / currents - p * .94, outer = radius * (1.65 - p * .24);
    ctx.strokeStyle = i % 2 ? '#58dbef9e' : '#ddfffcdb'; ctx.lineWidth = i % 2 ? 1.9 : 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, outer, outer * .63, i % 2 ? .23 : -.18, a, a + .31 + p * .37); ctx.stroke();
  }
  ctx.restore();
}

function channel(ctx, length, w, p, side, q) {
  const lead = length * (.78 + .22 * ease(p / (side === 1 ? .34 : .26)));
  const tail = Math.max(0, lead - length * (.96 - .46 * p));
  ctx.save();
  ctx.globalAlpha *= (1 - p) ** 1.2;
  const flow = ctx.createLinearGradient(0, -w, 0, w);
  flow.addColorStop(0, '#13334e00'); flow.addColorStop(.37, '#104d73c8');
  flow.addColorStop(.53, '#29a6b9e0'); flow.addColorStop(.76, '#6ee8d5de'); flow.addColorStop(1, '#cdfef200');
  ctx.fillStyle = flow;
  ctx.beginPath(); ctx.moveTo(tail, 0);
  ctx.bezierCurveTo(lead * .38, -w * .91, lead * .78, -w * .64, lead, 0);
  ctx.bezierCurveTo(lead * .73, w * 1.2, lead * .34, w * .79, tail, 0); ctx.fill();
  const count = q < .7 ? 3 : 6;
  for (let i = 0; i < count; i++) {
    const offset = i / (count - 1) - .38, end = lead * (1 - i * .042);
    ctx.strokeStyle = i % 2 ? '#72e1d5bc' : '#e2ffefde'; ctx.lineWidth = i % 2 ? 1.8 : 3.4;
    ctx.beginPath(); ctx.moveTo(tail, 0);
    ctx.bezierCurveTo(end * .44, w * offset, end * .81, w * (offset - side * .29), end, 0); ctx.stroke();
  }
  const crests = q < .7 ? 4 : 9;
  for (let i = 0; i < crests; i++) {
    const x = lead - (lead - tail) * (.10 + i * .075), y = side * Math.sin(i * 2.3 + p * 12) * w * .26;
    ctx.strokeStyle = i % 3 ? '#b4ffe6ce' : FOAM; ctx.lineWidth = i % 3 ? 1.5 : 2.6;
    ctx.beginPath(); ctx.moveTo(x - w * .28, y);
    ctx.quadraticCurveTo(x - w * .09, y - side * w * .39, x + w * .12, y - side * w * .09); ctx.stroke();
  }
  ctx.restore();
  ctx.save(); ctx.translate(lead * .77, 0);
  spray(ctx, w * 2.9, w * 1.27, p, q, 23, side, '#bdffed');
  ctx.restore();
}

function arrow(ctx, f, p, sq, q) {
  ctx.scale(1, sq); ctx.rotate(f.a);
  if (f.charge) {
    const x = 30 + p * 25;
    ctx.globalAlpha = .34 + .56 * p;
    bloom(ctx, x, 0, 63, SEA, .7 * p);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = FOAM; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x - 33, side * (26 - p * 12));
      ctx.quadraticCurveTo(x - 11, side * 12, x + 29, 0); ctx.stroke();
    }
    return;
  }
  const x = f.len * (.58 + .42 * ease(p / .39)), tail = Math.max(0, x - f.len * (.73 - .45 * p));
  ctx.globalAlpha = (1 - p) ** 1.44;
  const trail = ctx.createLinearGradient(tail, 0, x, 0);
  trail.addColorStop(0, '#2c96be00'); trail.addColorStop(.5, '#329ebbc4'); trail.addColorStop(.94, '#a1ffeb'); trail.addColorStop(1, FOAM);
  for (const side of [-1, 1]) {
    ctx.fillStyle = trail; ctx.beginPath(); ctx.moveTo(tail, 0);
    ctx.quadraticCurveTo(x * .66, side * f.w * .09, x - 73, side * f.w * .73);
    ctx.lineTo(x, 0); ctx.quadraticCurveTo(x - 77, side * f.w * .34, tail, 0); ctx.fill();
  }
  bloom(ctx, x - 35, 0, 86, SEA, .5);
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#e4fff5' : '#44d8cc';
    ctx.beginPath(); ctx.moveTo(x + 18, 0); ctx.lineTo(x - 83, side * 31); ctx.lineTo(x - 65, 0); ctx.closePath(); ctx.fill();
  }
  spray(ctx, f.len * .31, f.w * 1.46, p, q, 22, 1.6, FOAM);
}

function split(ctx, f, p, sq, q) {
  ripple(ctx, f.w * 1.87, p, sq, q);
  ctx.scale(1, sq); ctx.rotate(f.a);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.rotate(f.spread * side);
    channel(ctx, f.len, f.w * .76, p, side, q);
    ctx.restore();
  }
}

export function drawTurtleWeaponFx(ctx, f, p, sq, g, q) {
  if (!f.kind.startsWith('sk_wb_turtle_')) return false;
  const hero = f.kind === 'sk_wb_turtle_guard' ? g?.heroes?.[f.pi] : null;
  ctx.save(); ctx.translate(hero?.x ?? f.x, hero ? hero.y - 22 : f.y); ctx.lineCap = 'round';
  switch (f.kind) {
    case 'sk_wb_turtle_anchor': anchor(ctx, f, p, sq, q); break;
    case 'sk_wb_turtle_column': column(ctx, f, p, sq, q); break;
    case 'sk_wb_turtle_pressure': pressure(ctx, f, p, sq, q); break;
    case 'sk_wb_turtle_arrow': arrow(ctx, f, p, sq, q); break;
    case 'sk_wb_turtle_split': split(ctx, f, p, sq, q); break;
    case 'sk_wb_turtle_guard':
      ring(ctx, 0, 0, f.r * (.7 + .4 * p), .9, T[2], 1 - p, 3);
      ring(ctx, 0, 0, f.r * (.55 + .45 * p), .62, T[1], 1 - p, 2);
      break;
  }
  ctx.restore();
  return true;
}
