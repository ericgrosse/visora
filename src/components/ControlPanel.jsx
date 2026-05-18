import React from 'react';
import { ChevronDown, Download, EyeOff, RefreshCw, Shuffle, Upload } from 'lucide-react';
import Slider from './Slider.jsx';

const premiumEffectNames = [
  ['visualizerBars', 'Audio Visualizer Bars'],
  ['haloRings', 'Pulse Halo Rings'],
  ['lensFlares', 'Cinematic Lens Flares'],
  ['lightSweep', 'Light Sweep'],
  ['digitalRain', 'Digital Rain'],
  ['hudOverlay', 'HUD Geometry Overlay']
];

const effectNames = [
  ['particles', 'Particle Field'],
  ['lightning', 'Lightning Storm'],
  ['fire', 'Fire Patterns'],
  ['fog', 'Hazy Fog'],
  ['geometry', 'Geometry'],
  ['glitch', 'Glitch'],
  ['starfield', 'Starfield'],
  ['vignette', 'Vignette + Bloom'],
  ['audio', 'Audio Placeholder']
];

const premiumPresetNames = [
  'Cyber Goddess Visualizer',
  'Golden Halo',
  'Sci-Fi Music Visual',
  'Dark Techno HUD',
  'Cosmic Equalizer',
  'Neon Portal',
  'Futuristic Album Cover'
];

const presetNames = [
  ...premiumPresetNames,
  'Cyber Storm',
  'Inferno Ritual',
  'Dream Fog',
  'Cosmic Geometry',
  'VHS Glitch',
  'Neon Particles',
  'Dark Fantasy Portal'
];

function PanelSection({ id, title, sections, setSections, children }) {
  return (
    <section className="panelSection">
      <button
        className="sectionHead"
        onClick={() => setSections((s) => ({ ...s, [id]: !s[id] }))}
      >
        <span>{title}</span>
        <ChevronDown size={17} className={sections[id] ? 'open' : ''} />
      </button>
      {sections[id] && <div className="sectionBody">{children}</div>}
    </section>
  );
}

export default function ControlPanel({
  state,
  sections,
  setSections,
  onImage,
  onImageChange,
  onEffectChange,
  onPreviewQualityChange,
  onSeed,
  onRandomSeed,
  onPreset,
  onReset,
  onHide,
  onInteractionStart,
  onExport,
  exportState,
  setExportState,
  download
}) {
  const sliderProps = {
    onInteractionStart
  };

  const renderCustomControls = (key, effect) => {
    if (key === 'visualizerBars') {
      return (
        <>
          <Slider {...sliderProps} label="Bar Count" value={effect.barCount} min={8} max={120} step={1} onChange={(v) => onEffectChange(key, 'barCount', v)} />
          <Slider {...sliderProps} label="Bar Height" value={effect.barHeight} min={0.2} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'barHeight', v)} />
          <Slider {...sliderProps} label="Bar Width" value={effect.barWidth} min={2} max={22} step={0.5} onChange={(v) => onEffectChange(key, 'barWidth', v)} />
          <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
        </>
      );
    }

    if (key === 'haloRings') {
      return (
        <>
          <Slider {...sliderProps} label="Ring Count" value={effect.ringCount} min={1} max={10} step={1} onChange={(v) => onEffectChange(key, 'ringCount', v)} />
          <Slider {...sliderProps} label="Radius" value={effect.radius} min={0.4} max={2.2} step={0.01} onChange={(v) => onEffectChange(key, 'radius', v)} />
          <Slider {...sliderProps} label="Thickness" value={effect.thickness} min={0.5} max={8} step={0.1} onChange={(v) => onEffectChange(key, 'thickness', v)} />
          <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
        </>
      );
    }

    if (key === 'lensFlares') {
      return (
        <>
          <Slider {...sliderProps} label="Flare Count" value={effect.flareCount} min={1} max={10} step={1} onChange={(v) => onEffectChange(key, 'flareCount', v)} />
          <Slider {...sliderProps} label="Streak Length" value={effect.streakLength} min={0.3} max={2.5} step={0.01} onChange={(v) => onEffectChange(key, 'streakLength', v)} />
          <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
        </>
      );
    }

    if (key === 'lightSweep') {
      return (
        <>
          <Slider {...sliderProps} label="Width" value={effect.width} min={0.2} max={3} step={0.01} onChange={(v) => onEffectChange(key, 'width', v)} />
          <Slider {...sliderProps} label="Angle" value={effect.angle} min={-90} max={90} step={1} onChange={(v) => onEffectChange(key, 'angle', v)} />
          <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
        </>
      );
    }

    if (key === 'digitalRain') {
      return (
        <>
          <Slider {...sliderProps} label="Count" value={effect.count} min={6} max={180} step={1} onChange={(v) => onEffectChange(key, 'count', v)} />
          <Slider {...sliderProps} label="Length" value={effect.length} min={0.2} max={3} step={0.01} onChange={(v) => onEffectChange(key, 'length', v)} />
          <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
        </>
      );
    }

    if (key === 'hudOverlay') {
      return (
        <Slider {...sliderProps} label="Line Width" value={effect.lineWidth} min={0.5} max={4} step={0.1} onChange={(v) => onEffectChange(key, 'lineWidth', v)} />
      );
    }

    return null;
  };

  const renderEffectBlock = ([key, label], premium = false) => {
    const effect = state.effects[key];
    if (!effect) return null;

    return (
      <div className={premium ? 'effectBlock premiumEffect' : 'effectBlock'} key={key}>
        <label className="toggleRow">
          <span>{label}</span>
          <input
            type="checkbox"
            checked={effect.enabled}
            onChange={(e) => onEffectChange(key, 'enabled', e.target.checked)}
          />
        </label>

        {effect.enabled && (
          <>
            <Slider {...sliderProps} label="Intensity" value={effect.intensity} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'intensity', v)} />
            <Slider {...sliderProps} label="Speed" value={effect.speed} min={0} max={3} step={0.01} onChange={(v) => onEffectChange(key, 'speed', v)} />
            <Slider {...sliderProps} label="Opacity" value={effect.opacity} min={0} max={1} step={0.01} onChange={(v) => onEffectChange(key, 'opacity', v)} />
            {'scale' in effect && (!premium || key === 'hudOverlay') && <Slider {...sliderProps} label="Scale" value={effect.scale} min={0.2} max={3} step={0.01} onChange={(v) => onEffectChange(key, 'scale', v)} />}

            {'color' in effect && (
              <input
                className="colorInput"
                type="color"
                value={effect.color}
                onChange={(e) => onEffectChange(key, 'color', e.target.value)}
              />
            )}

            {renderCustomControls(key, effect)}

            {key === 'particles' && (
              <>
                <Slider {...sliderProps} label="Count" value={effect.count} min={20} max={500} step={1} onChange={(v) => onEffectChange(key, 'count', v)} />
                <Slider {...sliderProps} label="Size" value={effect.size} min={0.3} max={4} step={0.01} onChange={(v) => onEffectChange(key, 'size', v)} />
                <Slider {...sliderProps} label="Trails" value={effect.trails} min={0} max={1} step={0.01} onChange={(v) => onEffectChange(key, 'trails', v)} />
              </>
            )}

            {key === 'lightning' && (
              <>
                <Slider {...sliderProps} label="Frequency" value={effect.frequency} min={0.2} max={5} step={0.01} onChange={(v) => onEffectChange(key, 'frequency', v)} />
                <Slider {...sliderProps} label="Glow" value={effect.glow} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'glow', v)} />
                <Slider {...sliderProps} label="Randomness" value={effect.randomness} min={0} max={2} step={0.01} onChange={(v) => onEffectChange(key, 'randomness', v)} />
              </>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <aside className="controlPanel">
      <div className="brand">
        <div>
          <h1>ImageFX Loop Studio</h1>
          <p>Seamless animated image loops</p>
        </div>
        <button className="iconButton" onClick={onHide} title="Hide UI">
          <EyeOff size={18} />
        </button>
      </div>

      <PanelSection id="image" title="Image" sections={sections} setSections={setSections}>
        <label className="uploadButton">
          <Upload size={18} />
          <span>Upload PNG, JPG, WebP</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => onImage(e.target.files?.[0])}
          />
        </label>

        <Slider {...sliderProps} label="Zoom" value={state.image.zoom} min={-10} max={10} step={0.01} onChange={(v) => onImageChange('zoom', v)} />
        <Slider {...sliderProps} label="Blur" value={state.image.blur} min={0} max={20} step={0.5} onChange={(v) => onImageChange('blur', v)} suffix="px" />
        <Slider {...sliderProps} label="Brightness" value={state.image.brightness} min={0.3} max={1.8} step={0.01} onChange={(v) => onImageChange('brightness', v)} />
        <Slider {...sliderProps} label="Contrast" value={state.image.contrast} min={0.4} max={2} step={0.01} onChange={(v) => onImageChange('contrast', v)} />
        <Slider {...sliderProps} label="Saturation" value={state.image.saturation} min={0} max={2.5} step={0.01} onChange={(v) => onImageChange('saturation', v)} />
        <Slider {...sliderProps} label="Pan X" value={state.image.panX} min={-1} max={1} step={0.01} onChange={(v) => onImageChange('panX', v)} />
        <Slider {...sliderProps} label="Pan Y" value={state.image.panY} min={-1} max={1} step={0.01} onChange={(v) => onImageChange('panY', v)} />
      </PanelSection>

      <PanelSection id="effects" title="Effects" sections={sections} setSections={setSections}>
        <div className="qualityRow">
          <span>Preview Quality</span>
          <div className="segmented qualityPicker">
            {['Low', 'Medium', 'High', 'Ultra'].map((quality) => {
              const value = quality.toLowerCase();

              return (
                <button
                  className={state.previewQuality === value ? 'active' : ''}
                  onClick={() => onPreviewQualityChange(value)}
                  key={value}
                  type="button"
                >
                  {quality}
                </button>
              );
            })}
          </div>
        </div>

        <div className="seedRow">
          <input
            value={state.seed}
            onChange={(e) => onSeed(e.target.value)}
            aria-label="Seed"
          />
          <button className="iconButton" onClick={onRandomSeed} title="Randomize seed" type="button">
            <Shuffle size={17} />
          </button>
        </div>

        <div className="effectGroupLabel">Premium Visual Effects</div>
        {premiumEffectNames.map((item) => renderEffectBlock(item, true))}
        <div className="effectGroupLabel">Classic Effects</div>
        {effectNames.map((item) => renderEffectBlock(item))}
      </PanelSection>

      <PanelSection id="presets" title="Presets" sections={sections} setSections={setSections}>
        <div className="presetGrid">
          {presetNames.map((preset) => (
            <button key={preset} onClick={() => onPreset(preset)} type="button">
              {preset}
            </button>
          ))}
        </div>
      </PanelSection>

      <PanelSection id="export" title="Export" sections={sections} setSections={setSections}>
        <div className="segmented">
          {[5, 10, 15, 30, 60].map((n) => (
            <button
              className={exportState.duration === n ? 'active' : ''}
              onClick={() => setExportState((s) => ({ ...s, duration: n }))}
              key={n}
              type="button"
            >
              {n}s
            </button>
          ))}
        </div>

        <div className="segmented">
          {[24, 30, 60].map((n) => (
            <button
              className={exportState.fps === n ? 'active' : ''}
              onClick={() => setExportState((s) => ({ ...s, fps: n }))}
              key={n}
              type="button"
            >
              {n}fps
            </button>
          ))}
        </div>

        <button className="primaryButton" onClick={onExport} disabled={exportState.running} type="button">
          <Download size={18} />
          {exportState.running ? 'Exporting...' : 'Export Loop'}
        </button>

        {exportState.running && <progress value={exportState.progress} max="1" />}

        {download && (
          <a className="downloadLink" href={download.url} download={download.filename}>
            Download {download.filename}
          </a>
        )}
      </PanelSection>

      <button className="resetButton" onClick={onReset} type="button">
        <RefreshCw size={17} /> Reset Studio
      </button>
    </aside>
  );
}
