import { hexToRgba } from '../utils/random.js';

export function drawHudOverlay(ctx, state, cache, dims, t) {
  const cfg = state.effects.hudOverlay;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const cx = width / 2;
  const cy = height / 2;
  const base = Math.min(width, height) * 0.22 * cfg.scale;
  const spin = t * Math.PI * 2 * cfg.speed;
  const tickCount = state.isPerformanceMode ? 24 : 48;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  ctx.strokeStyle = hexToRgba(cfg.color, 0.58);
  ctx.lineWidth = Math.max(1, cfg.lineWidth * cfg.intensity);

  for (let i = 0; i < 4; i += 1) {
    const r = base * (0.62 + i * 0.28);
    ctx.beginPath();
    ctx.arc(cx, cy, r, spin * (i % 2 ? -1 : 1), spin * (i % 2 ? -1 : 1) + Math.PI * (1.1 + i * 0.12));
    ctx.stroke();
  }

  for (let i = 0; i < tickCount; i += 1) {
    const a = spin * 0.22 + (Math.PI * 2 * i) / tickCount;
    const inner = base * 1.28;
    const outer = inner + (i % 4 === 0 ? 18 : 9) * cfg.scale;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
  }

  ctx.globalAlpha = cfg.opacity * 0.55;
  ctx.beginPath();
  ctx.moveTo(cx - base * 1.55, cy);
  ctx.lineTo(cx - base * 0.35, cy);
  ctx.moveTo(cx + base * 0.35, cy);
  ctx.lineTo(cx + base * 1.55, cy);
  ctx.moveTo(cx, cy - base * 1.1);
  ctx.lineTo(cx, cy - base * 0.28);
  ctx.moveTo(cx, cy + base * 0.28);
  ctx.lineTo(cx, cy + base * 1.1);
  ctx.stroke();

  const scanLines = state.isPerformanceMode ? 5 : 10;
  ctx.globalAlpha = cfg.opacity * 0.12;
  for (let i = 0; i < scanLines; i += 1) {
    const y = ((i / scanLines + t * cfg.speed * 0.08) % 1) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}
