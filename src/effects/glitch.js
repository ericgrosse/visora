export function drawGlitch(ctx, state, cache, dims, t) {
  const cfg = state.effects.glitch;
  if (!cfg.enabled) return;
  if (state.isPerformanceMode) return;
  const { width, height } = dims;
  const amount = cfg.intensity * cfg.opacity;
  const bands = 18;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = 0.28 * amount;
  const dx = Math.sin(t * Math.PI * 2 * cfg.speed) * 10 * cfg.scale;
  ctx.drawImage(ctx.canvas, dx, 0, width, height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.18 * amount;
  ctx.drawImage(ctx.canvas, -dx * 0.65, 0, width, height);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = amount;
  for (let i = 0; i < bands; i += 1) {
    const y = ((i / bands + t * cfg.speed * 0.18) % 1) * height;
    const h = 1 + ((i * 7) % 5);
    const shift = Math.sin((t + i * 0.071) * Math.PI * 2 * cfg.speed) * 18 * cfg.scale;
    ctx.drawImage(ctx.canvas, 0, y, width, h, shift, y, width, h);
  }
  ctx.fillStyle = `rgba(255,255,255,${0.04 * amount})`;
  for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 1);
  ctx.restore();
}
