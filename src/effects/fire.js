import { hexToRgba, periodicNoise } from '../utils/random.js';

export function drawFire(ctx, state, cache, dims, t) {
  const cfg = state.effects.fire;
  if (!cfg.enabled) return;
  if (state.isPerformanceMode) return;
  const { width, height } = dims;
  const scale = Math.max(30, 110 / cfg.scale);
  const rows = Math.ceil(height / scale);
  const cols = Math.ceil(width / scale);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  for (let y = 0; y <= rows; y += 1) {
    const py = y / rows;
    const rise = 1 - py;
    for (let x = 0; x <= cols; x += 1) {
      const px = x / cols;
      const n = periodicNoise(px * 2.1, py * 2.8 - t * cfg.speed, t, state.seed.length);
      const flame = Math.max(0, (rise - 0.08) * cfg.intensity + n * 0.52 - py * 0.23);
      if (flame <= 0.03) continue;
      const alpha = Math.min(0.8, flame * 0.75);
      const grad = ctx.createRadialGradient(px * width, py * height, 0, px * width, py * height, scale * 1.8);
      grad.addColorStop(0, hexToRgba(cfg.color, alpha));
      grad.addColorStop(0.45, `rgba(255, ${Math.floor(130 + flame * 100)}, 28, ${alpha * 0.48})`);
      grad.addColorStop(1, 'rgba(255, 30, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(px * width - scale, py * height - scale, scale * 2.4, scale * 2.4);
    }
  }
  ctx.restore();
}
