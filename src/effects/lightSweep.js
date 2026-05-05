import { hexToRgba } from '../utils/random.js';

export function drawLightSweep(ctx, state, cache, dims, t) {
  const cfg = state.effects.lightSweep;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const diag = Math.hypot(width, height);
  const angle = (cfg.angle * Math.PI) / 180;
  const sweep = ((t * cfg.speed) % 1) * diag * 1.8 - diag * 0.9;
  const band = Math.max(12, cfg.width * Math.min(width, height) * 0.05);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity * cfg.intensity;
  ctx.translate(width / 2, height / 2);
  ctx.rotate(angle);
  if (!state.isPerformanceMode) {
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = cfg.glow * 20;
  }
  const grad = ctx.createLinearGradient(sweep - band, 0, sweep + band, 0);
  grad.addColorStop(0, hexToRgba(cfg.color, 0));
  grad.addColorStop(0.42, hexToRgba(cfg.color, 0.16));
  grad.addColorStop(0.5, hexToRgba('#ffffff', 0.38));
  grad.addColorStop(0.58, hexToRgba(cfg.color, 0.16));
  grad.addColorStop(1, hexToRgba(cfg.color, 0));
  ctx.fillStyle = grad;
  ctx.fillRect(sweep - band, -diag, band * 2, diag * 2);
  ctx.restore();
}
