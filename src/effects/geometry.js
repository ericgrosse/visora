import { hexToRgba } from '../utils/random.js';

function polygon(ctx, cx, cy, r, sides, rot) {
  ctx.beginPath();
  for (let i = 0; i < sides; i += 1) {
    const a = rot + (Math.PI * 2 * i) / sides;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawGeometry(ctx, state, cache, dims, t) {
  const cfg = state.effects.geometry;
  if (!cfg.enabled) return;
  const { width, height } = dims;
  const cx = width / 2;
  const cy = height / 2;
  const base = Math.min(width, height) * 0.16 * cfg.scale;
  const spin = t * Math.PI * 2 * cfg.speed;

  ctx.save();
  ctx.globalAlpha = cfg.opacity;
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = hexToRgba(cfg.color, 0.78);
  ctx.shadowColor = cfg.color;
  ctx.shadowBlur = 10 * cfg.intensity;
  ctx.lineWidth = Math.max(1, 1.5 * cfg.intensity);

  for (let ring = 1; ring <= 5; ring += 1) {
    const r = base * ring * 0.62;
    polygon(ctx, cx, cy, r, ring % 2 ? 6 : 3, spin * (ring % 2 ? 1 : -1) + ring);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }

  const points = 12;
  for (let i = 0; i < points; i += 1) {
    const a = spin + (Math.PI * 2 * i) / points;
    const x = cx + Math.cos(a) * base * 2.6;
    const y = cy + Math.sin(a) * base * 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 5 + cfg.intensity * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
