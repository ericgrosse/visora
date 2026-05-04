import { hexToRgba, randRange, seededRandom } from '../utils/random.js';

function makeBolt(rng, width, height, variant) {
  const startX = randRange(rng, width * 0.08, width * 0.92);
  const endX = startX + randRange(rng, -width * 0.22, width * 0.22);
  const steps = 11 + Math.floor(rng() * 8);
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const p = i / steps;
    const sway = Math.sin(p * Math.PI * (2 + variant)) * randRange(rng, -40, 40);
    points.push({
      x: startX + (endX - startX) * p + randRange(rng, -55, 55) + sway,
      y: -height * 0.08 + p * height * randRange(rng, 0.55, 0.96)
    });
  }
  const branches = points.slice(2, -2).filter(() => rng() > 0.55).map((pt) => ({
    start: pt,
    angle: randRange(rng, -1.1, 1.1),
    len: randRange(rng, 45, 150)
  }));
  return { points, branches };
}

export function drawLightning(ctx, state, cache, dims, t) {
  const cfg = state.effects.lightning;
  if (!cfg.enabled) return;
  const { width, height } = dims;
  const key = `${state.seed}:${Math.round(width)}:${Math.round(height)}`;
  if (!cache.lightning || cache.lightningSeed !== key) {
    const rng = seededRandom(`${state.seed}:lightning`);
    cache.lightning = Array.from({ length: 5 }, (_, i) => makeBolt(rng, width, height, i));
    cache.lightningSeed = key;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const pulse = Math.max(0, Math.sin(Math.PI * 2 * (t * cfg.frequency + 0.12)));
  const secondary = Math.max(0, Math.sin(Math.PI * 2 * (t * cfg.frequency + 0.57)));
  const flash = Math.pow(pulse, 16) + Math.pow(secondary, 22) * 0.8;
  ctx.globalAlpha = Math.min(1, cfg.opacity * (0.12 + flash * 1.45));
  ctx.shadowColor = cfg.color;
  ctx.shadowBlur = state.isPerformanceMode ? 0 : 12 + cfg.glow * 34;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const boltA = cache.lightning[Math.floor((t * cfg.frequency * 5) % cache.lightning.length)];
  const boltB = cache.lightning[(Math.floor((t * cfg.frequency * 5) + 1)) % cache.lightning.length];
  const bolts = state.isPerformanceMode ? [boltA] : [boltA, boltB];
  bolts.forEach((bolt, index) => {
    const fade = index === 0 ? 1 - ((t * cfg.frequency * 5) % 1) : ((t * cfg.frequency * 5) % 1);
    ctx.strokeStyle = hexToRgba(cfg.color, 0.92 * fade);
    ctx.lineWidth = 1.5 + cfg.intensity * 3;
    ctx.beginPath();
    bolt.points.forEach((p, i) => {
      const jitter = Math.sin((t + i * 0.13) * Math.PI * 2) * cfg.randomness * 16;
      if (i === 0) ctx.moveTo(p.x + jitter, p.y);
      else ctx.lineTo(p.x + jitter, p.y);
    });
    ctx.stroke();
    ctx.lineWidth = 0.8 + cfg.intensity;
    if (state.isPerformanceMode) return;
    bolt.branches.forEach((branch) => {
      ctx.beginPath();
      ctx.moveTo(branch.start.x, branch.start.y);
      ctx.lineTo(
        branch.start.x + Math.cos(branch.angle) * branch.len,
        branch.start.y + Math.sin(branch.angle) * branch.len
      );
      ctx.stroke();
    });
  });
  ctx.restore();
}
