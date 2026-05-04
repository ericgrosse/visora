import { hexToRgba, periodicNoise } from '../utils/random.js';

export function drawFog(ctx, state, cache, dims, t) {
  const cfg = state.effects.fog;
  if (!cfg.enabled) return;
  const { width, height } = dims;
  const bands = state.isPerformanceMode ? 4 : 8;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  for (let i = 0; i < bands; i += 1) {
    const p = i / bands;
    const y = p * height;
    const n = periodicNoise(p * cfg.scale, 0.2, t * cfg.speed, state.seed.length + i);
    const x = width * (0.5 + n * 0.38);
    const radiusX = width * (0.26 + cfg.scale * 0.05);
    const radiusY = height * (0.08 + cfg.intensity * 0.035);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(radiusX, radiusY));
    grad.addColorStop(0, hexToRgba(cfg.color, 0.12 + cfg.intensity * 0.09));
    grad.addColorStop(1, hexToRgba(cfg.color, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, Math.sin(t * Math.PI * 2 + p) * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
