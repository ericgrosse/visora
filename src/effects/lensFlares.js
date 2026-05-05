import { hexToRgba, randRange, seededRandom } from '../utils/random.js';

function makeFlares(seed, count) {
  const rng = seededRandom(`${seed}:lens-flares:${count}`);
  return Array.from({ length: count }, (_, i) => ({
    p: count <= 1 ? 0.5 : i / (count - 1),
    y: randRange(rng, 0.22, 0.72),
    phase: rng(),
    size: randRange(rng, 0.6, 1.35)
  }));
}

export function drawLensFlares(ctx, state, cache, dims, t) {
  const cfg = state.effects.lensFlares;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const count = Math.min(state.isPerformanceMode ? 2 : 8, Math.max(1, Math.floor(cfg.flareCount)));
  const key = `${state.seed}:lens:${count}`;
  if (!cache.lensFlares || cache.lensFlaresKey !== key) {
    cache.lensFlares = makeFlares(state.seed, count);
    cache.lensFlaresKey = key;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  if (!state.isPerformanceMode) {
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = cfg.glow * 24;
  }

  cache.lensFlares.slice(0, count).forEach((flare) => {
    const slide = Math.sin((t * cfg.speed + flare.phase) * Math.PI * 2) * 0.08;
    const x = width * (flare.p + slide);
    const y = height * flare.y;
    const len = width * 0.18 * cfg.streakLength * flare.size;
    const alpha = (0.25 + 0.45 * (0.5 + 0.5 * Math.sin((t * cfg.speed + flare.phase) * Math.PI * 2))) * cfg.intensity;
    const grad = ctx.createLinearGradient(x - len, y, x + len, y);
    grad.addColorStop(0, hexToRgba(cfg.color, 0));
    grad.addColorStop(0.48, hexToRgba('#ffffff', 0.25 * alpha));
    grad.addColorStop(0.5, hexToRgba(cfg.color, 0.78 * alpha));
    grad.addColorStop(0.52, hexToRgba('#ffffff', 0.25 * alpha));
    grad.addColorStop(1, hexToRgba(cfg.color, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(x - len, y - 1.5 * flare.size, len * 2, 3 * flare.size);

    ctx.fillStyle = hexToRgba(cfg.color, 0.42 * alpha);
    ctx.beginPath();
    ctx.arc(x, y, 8 * flare.size * cfg.intensity, 0, Math.PI * 2);
    ctx.fill();

    const mirrorX = width - x;
    ctx.globalAlpha = cfg.opacity * 0.55;
    ctx.beginPath();
    ctx.arc(mirrorX, y, 4 * flare.size * cfg.intensity, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = cfg.opacity;
  });
  ctx.restore();
}
