export function hashSeed(seed) {
  const text = String(seed || 'imagefx');
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededRandom(seed) {
  return mulberry32(hashSeed(seed));
}

export function randRange(rng, min, max) {
  return min + (max - min) * rng();
}

export function periodicNoise(x, y, t, seed = 1) {
  // Seamless noise: time travels on a circle, so t=0 and t=1 sample the same point.
  const angle = Math.PI * 2 * t;
  const cx = Math.cos(angle);
  const cy = Math.sin(angle);
  const a = Math.sin(x * 12.9898 + y * 78.233 + cx * 31.11 + seed * 11.17);
  const b = Math.sin(x * 39.346 + y * 11.135 + cy * 47.73 + seed * 4.21);
  const c = Math.sin((x + cx * 0.2) * 24.72 + (y + cy * 0.2) * 35.67 + seed);
  return (a + b * 0.6 + c * 0.35) / 1.95;
}

export function hexToRgba(hex, alpha = 1) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = Number.parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
