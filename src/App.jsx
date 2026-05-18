import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye } from 'lucide-react';
import ControlPanel from './components/ControlPanel.jsx';
import { drawParticles } from './effects/particles.js';
import { drawLightning } from './effects/lightning.js';
import { drawFire } from './effects/fire.js';
import { drawFog } from './effects/fog.js';
import { drawGeometry } from './effects/geometry.js';
import { drawGlitch } from './effects/glitch.js';
import { drawVisualizerBars } from './effects/visualizerBars.js';
import { drawHaloRings } from './effects/haloRings.js';
import { drawLensFlares } from './effects/lensFlares.js';
import { drawLightSweep } from './effects/lightSweep.js';
import { drawDigitalRain } from './effects/digitalRain.js';
import { drawHudOverlay } from './effects/hudOverlay.js';
import { exportVideo } from './utils/exportVideo.js';
import { hexToRgba, periodicNoise, seededRandom } from './utils/random.js';

const defaultEffect = (enabled, color = '#7df9ff') => ({
  enabled,
  intensity: 1,
  speed: 1,
  opacity: enabled ? 0.72 : 0.5,
  scale: 1,
  color
});

const defaultState = {
  seed: 'imagefx-042',
  loopDuration: 10,
  previewQuality: 'medium',
  image: {
    blur: 0,
    brightness: 0.9,
    contrast: 1.08,
    saturation: 1.12,
    zoom: 0,
    panX: 0,
    panY: 0
  },
  effects: {
    visualizerBars: { ...defaultEffect(true, '#f8fbff'), opacity: 0.46, intensity: 0.85, speed: 1.05, barCount: 42, barHeight: 0.8, barWidth: 7, glow: 0.65 },
    haloRings: { ...defaultEffect(true, '#7cf7ff'), opacity: 0.34, intensity: 0.8, speed: 0.45, ringCount: 4, radius: 1.05, thickness: 2.2, glow: 0.7 },
    lensFlares: { ...defaultEffect(true, '#ffd37a'), opacity: 0.24, intensity: 0.75, speed: 0.28, flareCount: 3, streakLength: 1.05, glow: 0.7 },
    lightSweep: { ...defaultEffect(true, '#8ee7ff'), opacity: 0.18, intensity: 0.7, speed: 0.28, width: 1.15, angle: -18, glow: 0.65 },
    digitalRain: { ...defaultEffect(true, '#53ffbe'), opacity: 0.2, intensity: 0.72, speed: 0.55, count: 42, length: 1.1, glow: 0.45 },
    hudOverlay: { ...defaultEffect(true, '#8be7ff'), opacity: 0.22, intensity: 0.7, speed: 0.26, scale: 1.05, lineWidth: 1 },
    particles: { ...defaultEffect(true, '#44f7ff'), count: 80, size: 1.2, trails: 0.45 },
    lightning: { ...defaultEffect(false, '#9bdcff'), frequency: 1.2, glow: 1.15, randomness: 0.75, opacity: 0.48 },
    fire: defaultEffect(false, '#ff5a1f'),
    fog: { ...defaultEffect(true, '#b9d5ff'), opacity: 0.42, speed: 0.45, scale: 1.35 },
    geometry: { ...defaultEffect(false, '#fb5cff'), opacity: 0.36, speed: 0.28, scale: 1.15 },
    glitch: { ...defaultEffect(false), opacity: 0.32, scale: 0.8 },
    starfield: { ...defaultEffect(true, '#ffffff'), opacity: 0.5, speed: 0.32, scale: 1.1 },
    vignette: { ...defaultEffect(true, '#6f4dff'), opacity: 0.78, scale: 1 },
    audio: { ...defaultEffect(false, '#51ffb8'), opacity: 0.5, speed: 1.2 }
  }
};

function cloneStudioState(source) {
  return {
    ...source,
    image: { ...source.image },
    effects: Object.fromEntries(
      Object.entries(source.effects).map(([key, value]) => [key, { ...value }])
    )
  };
}

function previewDprFor(quality, performanceMode, exporting) {
  if (exporting) return Math.min(window.devicePixelRatio || 1, 2);
  if (performanceMode) return 0.75;
  if (quality === 'low') return 0.75;
  if (quality === 'high') return 1.25;
  if (quality === 'ultra') return Math.min(window.devicePixelRatio || 1, 1.5);
  return 1;
}

const presets = {
  'Cyber Goddess Visualizer': {
    visualizerBars: { enabled: true, color: '#ffffff', opacity: 0.72, intensity: 1.2, barCount: 56, barHeight: 1.05, glow: 1.1 },
    haloRings: { enabled: true, color: '#72f8ff', opacity: 0.5, ringCount: 5, radius: 1.15, glow: 1.1 },
    lensFlares: { enabled: true, color: '#ffdca3', opacity: 0.34, flareCount: 4, streakLength: 1.35 },
    hudOverlay: { enabled: true, color: '#8ff7ff', opacity: 0.24 },
    digitalRain: { enabled: false },
    particles: { enabled: true, color: '#d9fbff', opacity: 0.42, count: 90 },
    fog: { enabled: true, color: '#7ab8ff', opacity: 0.18 }
  },
  'Golden Halo': {
    haloRings: { enabled: true, color: '#ffd36a', opacity: 0.62, intensity: 1.25, ringCount: 6, radius: 1.22, thickness: 2.8, glow: 1.35 },
    lensFlares: { enabled: true, color: '#ffc35a', opacity: 0.4, flareCount: 5, streakLength: 1.45, glow: 1.2 },
    lightSweep: { enabled: true, color: '#fff0b8', opacity: 0.24, angle: -12, width: 1.3 },
    visualizerBars: { enabled: false },
    digitalRain: { enabled: false },
    hudOverlay: { enabled: true, color: '#ffe6a6', opacity: 0.16 },
    particles: { enabled: true, color: '#ffd980', opacity: 0.35, count: 70 }
  },
  'Sci-Fi Music Visual': {
    visualizerBars: { enabled: true, color: '#48f5ff', opacity: 0.8, intensity: 1.3, speed: 1.35, barCount: 72, barHeight: 1.15, glow: 1 },
    digitalRain: { enabled: true, color: '#59ffbf', opacity: 0.28, count: 70, speed: 0.7 },
    hudOverlay: { enabled: true, color: '#60eaff', opacity: 0.34, scale: 1.12 },
    lensFlares: { enabled: true, color: '#9eefff', opacity: 0.28, flareCount: 3 },
    haloRings: { enabled: true, color: '#6beaff', opacity: 0.28 },
    fog: { enabled: false }
  },
  'Dark Techno HUD': {
    hudOverlay: { enabled: true, color: '#35ff9b', opacity: 0.48, intensity: 1.1, scale: 1.25, lineWidth: 1.2 },
    digitalRain: { enabled: true, color: '#29ff88', opacity: 0.42, count: 90, length: 1.35, glow: 0.8 },
    lightSweep: { enabled: true, color: '#56ffba', opacity: 0.18, angle: 18 },
    visualizerBars: { enabled: true, color: '#9dffcc', opacity: 0.5, barCount: 48 },
    haloRings: { enabled: false },
    lensFlares: { enabled: false },
    glitch: { enabled: true, opacity: 0.18, intensity: 0.65 }
  },
  'Cosmic Equalizer': {
    visualizerBars: { enabled: true, color: '#c875ff', opacity: 0.78, intensity: 1.25, barCount: 64, barHeight: 1.2, glow: 1.1 },
    haloRings: { enabled: true, color: '#7df9ff', opacity: 0.44, ringCount: 5, radius: 1.25 },
    lensFlares: { enabled: true, color: '#f7c8ff', opacity: 0.32 },
    hudOverlay: { enabled: true, color: '#a6f4ff', opacity: 0.22 },
    starfield: { enabled: true, opacity: 0.72 },
    particles: { enabled: true, color: '#80f7ff', opacity: 0.5, count: 100 }
  },
  'Neon Portal': {
    haloRings: { enabled: true, color: '#ff4dff', opacity: 0.58, intensity: 1.25, ringCount: 7, radius: 1.08, glow: 1.25 },
    lightSweep: { enabled: true, color: '#5ffcff', opacity: 0.22, width: 1.8, angle: -28 },
    lensFlares: { enabled: true, color: '#ff8bff', opacity: 0.32, streakLength: 1.25 },
    visualizerBars: { enabled: true, color: '#4dfff0', opacity: 0.44, barCount: 42 },
    digitalRain: { enabled: false },
    particles: { enabled: true, color: '#f9a8ff', count: 100, opacity: 0.52 }
  },
  'Futuristic Album Cover': {
    lensFlares: { enabled: true, color: '#fff1d0', opacity: 0.45, flareCount: 5, streakLength: 1.65, glow: 1.4 },
    lightSweep: { enabled: true, color: '#d7f7ff', opacity: 0.26, width: 1.55, angle: -10 },
    visualizerBars: { enabled: true, color: '#ffffff', opacity: 0.58, barCount: 50, barHeight: 0.85 },
    haloRings: { enabled: true, color: '#d6e8ff', opacity: 0.32, ringCount: 4 },
    hudOverlay: { enabled: true, color: '#d9f7ff', opacity: 0.16 },
    digitalRain: { enabled: false },
    fog: { enabled: true, color: '#dde8ff', opacity: 0.2 }
  },
  'Cyber Storm': {
    particles: { enabled: true, color: '#39f7ff', opacity: 0.75, count: 120, size: 1.05, trails: 0.72 },
    lightning: { enabled: true, color: '#9fe8ff', frequency: 2.3, glow: 1.55, opacity: 0.66 },
    glitch: { enabled: true, opacity: 0.25, intensity: 0.8 },
    fog: { enabled: false },
    geometry: { enabled: true, color: '#ff4efd', opacity: 0.32 }
  },
  'Inferno Ritual': {
    fire: { enabled: true, color: '#ff4b18', opacity: 0.76, intensity: 1.35, speed: 0.9 },
    geometry: { enabled: true, color: '#ffcc66', opacity: 0.48, scale: 1.25 },
    fog: { enabled: true, color: '#ff7f3a', opacity: 0.22 },
    particles: { enabled: true, color: '#ffca7a', count: 120, opacity: 0.58 },
    lightning: { enabled: false },
    glitch: { enabled: false }
  },
  'Dream Fog': {
    fog: { enabled: true, color: '#d7c9ff', opacity: 0.72, speed: 0.28, scale: 1.9 },
    particles: { enabled: true, color: '#ffffff', opacity: 0.34, count: 120, trails: 0.2 },
    geometry: { enabled: false },
    lightning: { enabled: false },
    fire: { enabled: false },
    glitch: { enabled: false }
  },
  'Cosmic Geometry': {
    geometry: { enabled: true, color: '#8cfffb', opacity: 0.68, scale: 1.55, speed: 0.42 },
    starfield: { enabled: true, opacity: 0.75, speed: 0.45 },
    particles: { enabled: true, color: '#c969ff', count: 120, opacity: 0.62 },
    fog: { enabled: true, color: '#6377ff', opacity: 0.26 },
    lightning: { enabled: false },
    glitch: { enabled: false }
  },
  'VHS Glitch': {
    glitch: { enabled: true, opacity: 0.62, intensity: 1.25, speed: 1.8, scale: 1.4 },
    particles: { enabled: false },
    lightning: { enabled: false },
    fog: { enabled: false },
    geometry: { enabled: false },
    fire: { enabled: false },
    starfield: { enabled: false }
  },
  'Neon Particles': {
    particles: { enabled: true, color: '#48ff9b', count: 120, size: 0.95, trails: 0.85, opacity: 0.9 },
    fog: { enabled: true, color: '#43ffe2', opacity: 0.18 },
    geometry: { enabled: false },
    lightning: { enabled: false },
    glitch: { enabled: false }
  },
  'Dark Fantasy Portal': {
    geometry: { enabled: true, color: '#b14cff', opacity: 0.66, scale: 1.7, speed: 0.35 },
    fog: { enabled: true, color: '#7652ff', opacity: 0.55, scale: 1.4 },
    fire: { enabled: true, color: '#7d2cff', opacity: 0.32, intensity: 0.72 },
    particles: { enabled: true, color: '#d9b8ff', count: 120, opacity: 0.5 },
    lightning: { enabled: true, color: '#a88dff', opacity: 0.28, frequency: 0.7 },
    glitch: { enabled: false }
  }
};

function scaleForZoom(zoom) {
  return zoom < 0 ? 1 + zoom * 0.09 : 1 + zoom * 0.1;
}

function coverDraw(ctx, img, width, height, imageState) {
  const cover = Math.max(width / img.width, height / img.height) * scaleForZoom(imageState.zoom);
  const drawW = img.width * cover;
  const drawH = img.height * cover;
  const maxPanX = Math.max(0, (drawW - width) / 2);
  const maxPanY = Math.max(0, (drawH - height) / 2);
  const x = (width - drawW) / 2 + imageState.panX * maxPanX;
  const y = (height - drawH) / 2 + imageState.panY * maxPanY;
  ctx.filter = `blur(${imageState.blur}px) brightness(${imageState.brightness}) contrast(${imageState.contrast}) saturate(${imageState.saturation})`;
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.filter = 'none';
}

function drawFallback(ctx, dims, t) {
  const { width, height } = dims;
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#12395f');
  grad.addColorStop(0.34, '#562184');
  grad.addColorStop(0.68, '#075c67');
  grad.addColorStop(1, '#15112f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 16; i += 1) {
    const p = i / 16;
    const x = width * (0.5 + periodicNoise(p, 0.3, t, i) * 0.46);
    const y = height * (0.5 + periodicNoise(0.2, p, t, i + 4) * 0.46);
    const r = Math.min(width, height) * (0.09 + p * 0.03);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${95 + i * 6}, ${150 + i * 3}, 255, 0.34)`);
    g.addColorStop(0.45, `rgba(255, ${72 + i * 4}, 220, 0.14)`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = `rgba(124, 246, 255, ${0.22 + Math.sin(t * Math.PI * 2) * 0.08})`;
  ctx.lineWidth = Math.max(1, Math.min(width, height) * 0.002);
  for (let i = 0; i < 7; i += 1) {
    const radius = Math.min(width, height) * (0.11 + i * 0.055 + Math.sin(t * Math.PI * 2 + i) * 0.012);
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.5, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStarfield(ctx, state, cache, dims, t) {
  const cfg = state.effects.starfield;
  if (!cfg.enabled) return;
  if (!cache.stars || cache.starSeed !== state.seed) {
    const rng = seededRandom(`${state.seed}:stars`);
    cache.stars = Array.from({ length: 100 }, () => ({ x: rng(), y: rng(), z: 0.25 + rng() * 1.5, p: rng() }));
    cache.starSeed = state.seed;
  }
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = cfg.opacity;
  ctx.fillStyle = cfg.color;
  cache.stars.forEach((star) => {
    const drift = (t * cfg.speed * 0.08 * star.z + star.p) % 1;
    const x = ((star.x + drift * 0.22) % 1) * dims.width;
    const y = ((star.y + Math.sin((t + star.p) * Math.PI * 2) * 0.025 * cfg.scale) % 1) * dims.height;
    ctx.globalAlpha = cfg.opacity * (0.25 + star.z * 0.45);
    ctx.fillRect(x, y, Math.max(1, star.z * cfg.scale), Math.max(1, star.z * cfg.scale));
  });
  ctx.restore();
}

function drawVignette(ctx, state, dims, t) {
  const cfg = state.effects.vignette;
  if (!cfg.enabled) return;
  const { width, height } = dims;
  ctx.save();
  const glow = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.78);
  glow.addColorStop(0, hexToRgba(cfg.color, 0.12 * cfg.opacity * (1 + Math.sin(t * Math.PI * 2) * 0.2)));
  glow.addColorStop(0.48, 'rgba(0,0,0,0)');
  glow.addColorStop(1, `rgba(0,0,0,${0.72 * cfg.opacity})`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawAudioMock(ctx, state, dims, t) {
  const cfg = state.effects.audio;
  if (!cfg.enabled) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = hexToRgba(cfg.color, cfg.opacity);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= dims.width; x += 10) {
    const p = x / dims.width;
    const amp = Math.sin((p * 4 + t * cfg.speed) * Math.PI * 2) * Math.sin((p * 13 - t * cfg.speed) * Math.PI * 2);
    const y = dims.height * 0.72 + amp * 42 * cfg.intensity * cfg.scale;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

export default function App() {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const imageRef = useRef(null);
  const cacheRef = useRef({});
  const stateRef = useRef(cloneStudioState(defaultState));
  const startRef = useRef(performance.now());
  const viewportRef = useRef({ cssWidth: 0, cssHeight: 0, dpr: 0, width: 0, height: 0 });
  const interactingRef = useRef(false);
  const autoPerformanceRef = useRef(false);
  const lastRenderRef = useRef(0);
  const frameAvgRef = useRef(16);
  const [state, setState] = useState(() => cloneStudioState(defaultState));
  const [imageName, setImageName] = useState('');
  const [hidden, setHidden] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [autoPerformance, setAutoPerformance] = useState(false);
  const [sections, setSections] = useState({ image: true, effects: true, presets: false, export: true });
  const [exportState, setExportState] = useState({ duration: 10, fps: 30, running: false, progress: 0 });
  const [download, setDownload] = useState(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const render = useCallback((normalizedTime, options = {}) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exporting = Boolean(options.exporting);
    const performanceMode = !exporting && (interactingRef.current || autoPerformanceRef.current);
    const dpr = previewDprFor(stateRef.current.previewQuality, performanceMode, exporting);
    const cssWidth = Math.max(1, window.innerWidth);
    const cssHeight = Math.max(1, window.innerHeight);
    const width = Math.max(1, Math.floor(cssWidth * dpr));
    const height = Math.max(1, Math.floor(cssHeight * dpr));
    const viewport = viewportRef.current;
    if (viewport.width !== width || viewport.height !== height || viewport.cssWidth !== cssWidth || viewport.cssHeight !== cssHeight || viewport.dpr !== dpr) {
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${cssWidth}px`;
      canvas.style.height = `${cssHeight}px`;
      viewportRef.current = { cssWidth, cssHeight, dpr, width, height };
      ctxRef.current = canvas.getContext('2d', { alpha: false });
    }
    const ctx = ctxRef.current || canvas.getContext('2d', { alpha: false });
    ctxRef.current = ctx;
    if (!ctx) return;
    const dims = { width, height };
    const current = { ...stateRef.current, isPerformanceMode: performanceMode };
    try {
      ctx.clearRect(0, 0, width, height);
      if (imageRef.current) coverDraw(ctx, imageRef.current, width, height, current.image);
      else drawFallback(ctx, dims, normalizedTime);
      drawDigitalRain(ctx, current, cacheRef.current, dims, normalizedTime);
      drawHaloRings(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawHudOverlay(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawLensFlares(ctx, current, cacheRef.current, dims, normalizedTime);
      drawLightSweep(ctx, current, cacheRef.current, dims, normalizedTime);
      drawStarfield(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawLightning(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawFire(ctx, current, cacheRef.current, dims, normalizedTime);
      drawFog(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawGeometry(ctx, current, cacheRef.current, dims, normalizedTime);
      drawParticles(ctx, current, cacheRef.current, dims, normalizedTime);
      drawAudioMock(ctx, current, dims, normalizedTime);
      drawVignette(ctx, current, dims, normalizedTime);
      drawVisualizerBars(ctx, current, cacheRef.current, dims, normalizedTime);
      if (!performanceMode) drawGlitch(ctx, current, cacheRef.current, dims, normalizedTime);
    } catch (error) {
      console.error('ImageFX render frame failed:', error);
    }
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = (now) => {
      const targetFrameMs = interactingRef.current ? 66 : autoPerformanceRef.current ? 50 : 33;

      if (now - lastRenderRef.current >= targetFrameMs) {
        lastRenderRef.current = now;

        const loopMs = stateRef.current.loopDuration * 1000;
        const t = ((now - startRef.current) % loopMs) / loopMs;

        const started = performance.now();
        render(t);
        const frameCost = performance.now() - started;

        frameAvgRef.current = frameAvgRef.current * 0.94 + frameCost * 0.06;
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [render]);

  const loadImage = useCallback((file) => {
    if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (imageRef.current?.src?.startsWith('blob:')) URL.revokeObjectURL(imageRef.current.src);
      imageRef.current = img;
      setImageName(file.name);
      render(0);
    };
    img.src = url;
  }, [render]);

  useEffect(() => {
    const end = () => {
      interactingRef.current = false;
      setIsInteracting(false);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);
    window.addEventListener('blur', end);
    return () => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('mouseup', end);
      window.removeEventListener('touchend', end);
      window.removeEventListener('blur', end);
    };
  }, []);

  const beginInteraction = () => {
    interactingRef.current = true;
    setIsInteracting(true);
  };

  const endInteraction = () => {
    interactingRef.current = false;
    setIsInteracting(false);
  };

  const updateImage = (key, value) => {
    stateRef.current = {
      ...stateRef.current,
      image: {
        ...stateRef.current.image,
        [key]: value
      }
    };

    setState(stateRef.current);
  };

  const updatePreviewQuality = (previewQuality) => {
    stateRef.current = {
      ...stateRef.current,
      previewQuality
    };

    setState(stateRef.current);
  };

  const updateEffect = (effect, key, value) => {
    stateRef.current = {
      ...stateRef.current,
      effects: {
        ...stateRef.current.effects,
        [effect]: {
          ...stateRef.current.effects[effect],
          [key]: value
        }
      }
    };

    setState(stateRef.current);
  };

  const applyPreset = (name) => {
    const patch = presets[name];
    setState((s) => {
      const effects = Object.fromEntries(
        Object.entries(s.effects).map(([key, value]) => [key, { ...value, ...(patch[key] || {}) }])
      );
      return { ...s, effects };
    });
  };

  const randomSeed = () => setState((s) => ({ ...s, seed: `imagefx-${Math.random().toString(36).slice(2, 8)}` }));

  const updateSeed = (seed) => setState((s) => ({ ...s, seed }));

  const doExport = async () => {
    const canvas = canvasRef.current;

    setDownload(null);
    setExportState((s) => ({ ...s, running: true, progress: 0 }));

    try {
      const result = await exportVideo({
        canvas,
        duration: exportState.duration,
        loopDuration: stateRef.current.loopDuration,
        fps: exportState.fps,
        renderFrame: (t) => render(t, { exporting: true }),
        onProgress: (progress) => setExportState((s) => ({ ...s, progress }))
      });

      const url = URL.createObjectURL(result.blob);
      setDownload({ url, filename: result.filename });
    } finally {
      setExportState((s) => ({ ...s, running: false, progress: 1 }));
      startRef.current = performance.now();
    }
  };

  const dropHandlers = useMemo(() => ({
    onDragOver: (event) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event) => {
      event.preventDefault();
      setDragging(false);
      loadImage(event.dataTransfer.files?.[0]);
    }
  }), [loadImage]);

  return (
    <main className="app" {...dropHandlers}>
      <canvas ref={canvasRef} className="stageCanvas" />
      {!imageName && (
        <div className="emptyHint">
          <span>Upload an image to begin</span>
        </div>
      )}
      <div className="topStatus">
        <span>{imageName || 'Fallback procedural scene'}</span>
        <span>{state.loopDuration}s seamless loop</span>
        {(isInteracting || autoPerformance) && <span>Performance mode active</span>}
      </div>
      {!hidden && (
        <ControlPanel
          state={state}
          sections={sections}
          setSections={setSections}
          onImage={loadImage}
          onImageChange={updateImage}
          onEffectChange={updateEffect}
          onPreviewQualityChange={updatePreviewQuality}
          onSeed={updateSeed}
          onRandomSeed={randomSeed}
          onPreset={applyPreset}
          onReset={() => {
            setState(cloneStudioState(defaultState));
            cacheRef.current = {};
          }}
          onHide={() => setHidden(true)}
          onInteractionStart={beginInteraction}
          onInteractionEnd={endInteraction}
          onExport={doExport}
          exportState={exportState}
          setExportState={setExportState}
          download={download}
        />
      )}
      {hidden && <button className="showButton" onClick={() => setHidden(false)} title="Show UI"><Eye size={18} /></button>}
      {dragging && <div className="dropOverlay">Drop image to fill the canvas</div>}
    </main>
  );
}
