import { hexToRgba } from '../utils/random.js';

export function drawHaloRings(ctx, state, cache, dims, t) {
  const cfg = state.effects.haloRings;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const count = Math.min(state.isPerformanceMode ? 3 : 8, Math.max(1, Math.floor(cfg.ringCount)));
  const centerX = width / 2;
  const centerY = height / 2;
  const baseRadius = Math.min(width, height) * 0.18 * cfg.radius;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  if (!state.isPerformanceMode) {
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = cfg.glow * 18;
  }

  for (let i = 0; i < count; i += 1) {
    const p = i / count;
    const pulse = 0.5 + 0.5 * Math.sin((t * cfg.speed + p) * Math.PI * 2);
    const r = baseRadius * (1 + i * 0.34 + pulse * 0.18 * cfg.intensity);
    ctx.lineWidth = Math.max(1, cfg.thickness * (1 + pulse * 0.7));
    ctx.strokeStyle = hexToRgba(cfg.color, 0.24 + pulse * 0.42);
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = hexToRgba('#ffffff', 0.05 + pulse * 0.14);
    ctx.lineWidth = Math.max(1, cfg.thickness * 0.35);
    ctx.beginPath();
    ctx.arc(centerX, centerY, r * 0.985, Math.PI * 0.1, Math.PI * (0.55 + pulse * 0.35));
    ctx.stroke();
  }
  ctx.restore();
}
