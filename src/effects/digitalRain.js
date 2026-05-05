import { hexToRgba, randRange, seededRandom } from '../utils/random.js';

function makeDrops(seed, count) {
  const rng = seededRandom(`${seed}:digital-rain:${count}`);
  return Array.from({ length: count }, () => ({
    x: rng(),
    y: rng(),
    speed: randRange(rng, 0.18, 0.65),
    phase: rng(),
    depth: randRange(rng, 0.45, 1.2)
  }));
}

export function drawDigitalRain(ctx, state, cache, dims, t) {
  const cfg = state.effects.digitalRain;
  if (!cfg?.enabled) return;
  const { width, height } = dims;
  const count = Math.min(state.isPerformanceMode ? 36 : 120, Math.max(6, Math.floor(cfg.count)));
  const key = `${state.seed}:rain:${count}`;
  if (!cache.digitalRain || cache.digitalRainKey !== key) {
    cache.digitalRain = makeDrops(state.seed, count);
    cache.digitalRainKey = key;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  ctx.strokeStyle = hexToRgba(cfg.color, 0.62 * cfg.intensity);
  ctx.lineCap = 'round';
  if (!state.isPerformanceMode) {
    ctx.shadowColor = cfg.color;
    ctx.shadowBlur = cfg.glow * 10;
  }

  cache.digitalRain.slice(0, count).forEach((drop) => {
    const y = ((drop.y + t * cfg.speed * drop.speed + drop.phase) % 1) * height;
    const x = (drop.x + Math.sin((t + drop.phase) * Math.PI * 2) * 0.006) * width;
    const len = cfg.length * 26 * drop.depth;
    ctx.lineWidth = Math.max(1, 1.2 * drop.depth * cfg.intensity);
    const grad = ctx.createLinearGradient(x, y - len, x, y);
    grad.addColorStop(0, hexToRgba(cfg.color, 0));
    grad.addColorStop(0.75, hexToRgba(cfg.color, 0.22));
    grad.addColorStop(1, hexToRgba('#ffffff', 0.75));
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y - len);
    ctx.lineTo(x, y);
    ctx.stroke();
  });
  ctx.restore();
}
