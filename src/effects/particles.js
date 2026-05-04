import { hexToRgba, randRange, seededRandom } from '../utils/random.js';

export function createParticles(seed, count = 120) {
  const rng = seededRandom(`${seed}:particles`);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rng(),
    y: rng(),
    phase: rng(),
    drift: randRange(rng, 0.015, 0.08),
    radius: randRange(rng, 0.7, 2.8),
    depth: randRange(rng, 0.35, 1.35)
  }));
}

export function drawParticles(ctx, state, cache, dims, t) {
  const cfg = state.effects.particles;
  if (!cfg.enabled) return;
  const { width, height } = dims;
  const qualityCap = state.isPerformanceMode ? 80 : 160;
  const count = Math.max(10, Math.min(qualityCap, Math.floor(cfg.count)));
  const cacheCount = Math.max(count, 120);
  if (!cache.particles || cache.particlesSeed !== `${state.seed}:${cacheCount}`) {
    cache.particles = createParticles(state.seed, cacheCount);
    cache.particlesSeed = `${state.seed}:${cacheCount}`;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = cfg.opacity;

  if (cfg.trails > 0) {
    ctx.strokeStyle = hexToRgba(cfg.color, 0.16 * cfg.trails);
    ctx.lineWidth = Math.max(1, cfg.size * 0.35);
  }

  ctx.fillStyle = hexToRgba(cfg.color, state.isPerformanceMode ? 0.72 : 0.55);

  cache.particles.slice(0, count).forEach((p) => {
    const loop = (t * cfg.speed * p.drift + p.phase) % 1;
    const wobble = Math.sin((t + p.phase) * Math.PI * 2) * 0.045 * cfg.scale;
    const x = ((p.x + loop * 0.14 * p.depth + wobble) % 1) * width;
    const y = ((p.y + Math.cos((t + p.phase) * Math.PI * 2) * 0.06 * p.depth + 1) % 1) * height;
    const r = p.radius * cfg.size * p.depth;

    if (cfg.trails > 0) {
      const px = ((p.x + ((loop - 0.025 * cfg.trails + 1) % 1) * 0.14 * p.depth + wobble) % 1) * width;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

   /* if (!state.isPerformanceMode) {
      ctx.shadowColor = cfg.color;
      ctx.shadowBlur = Math.min(14, r * 4);
    }*/
    ctx.beginPath();
    ctx.arc(x, y, state.isPerformanceMode ? r * 1.6 : r * 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}
