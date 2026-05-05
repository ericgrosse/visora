import { hexToRgba, periodicNoise } from '../utils/random.js';

export function drawVisualizerBars(ctx, state, cache, dims, t) {
  const cfg = state.effects.visualizerBars;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const count = Math.min(state.isPerformanceMode ? 32 : 96, Math.max(8, Math.floor(cfg.barCount)));
  const bandWidth = Math.min(width / count, Math.max(2, cfg.barWidth));
  const gap = Math.max(2, (width * 0.72) / count - bandWidth);
  const totalWidth = count * bandWidth + (count - 1) * gap;
  const startX = (width - totalWidth) / 2;
  const baseY = height * 0.93;
  const maxH = height * 0.28 * cfg.barHeight * cfg.intensity;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  if (!state.isPerformanceMode) {
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = cfg.glow * 18;
  }

  for (let i = 0; i < count; i += 1) {
    const p = count <= 1 ? 0 : i / (count - 1);
    const mirror = 1 - Math.abs(p - 0.5) * 1.45;
    const wave = Math.sin((p * 4 + t * cfg.speed) * Math.PI * 2);
    const fine = periodicNoise(p * 1.8, 0.7, t * cfg.speed, state.seed.length + i);
    const level = Math.max(0.08, (wave * 0.34 + fine * 0.46 + 0.58) * Math.max(0.35, mirror));
    const barH = Math.max(4, maxH * level);
    const x = startX + i * (bandWidth + gap);
    const y = baseY - barH;
    const radius = Math.min(bandWidth * 0.5, 5);
    const gradient = ctx.createLinearGradient(0, y, 0, baseY);
    gradient.addColorStop(0, hexToRgba('#ffffff', 0.88));
    gradient.addColorStop(0.18, hexToRgba(cfg.color, 0.86));
    gradient.addColorStop(1, hexToRgba(cfg.color, 0.08));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, y, bandWidth, barH, radius);
    ctx.fill();
  }
  ctx.restore();
}
