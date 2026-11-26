import { SMILE_PRESETS, SMILE_SHAPES } from '../content/smile';
import { track } from '../lib/analytics';
import { useExperienceStore } from '../state/store';

interface SmileControlsProps {
  onClose: () => void;
}

interface SummaryItemProps {
  label: string;
  value: string;
}

function SummaryItem({ label, value }: SummaryItemProps) {
  return (
    <div className="smile-summary-item">
      <dt className="sm-caps">{label}</dt>
      <dd className="sm-mono">{value}</dd>
    </div>
  );
}

interface ControlLegendProps {
  step: string;
  children: string;
}

function ControlLegend({ step, children }: ControlLegendProps) {
  return (
    <legend>
      <span className="control-step">{step}</span>
      <span>{children}</span>
    </legend>
  );
}

/** Smile Atelier controls grouped into a readable preset → finish → shape → review order. */
export function SmileControls({ onClose }: SmileControlsProps) {
  const preset = useExperienceStore((state) => state.preset);
  const setPreset = useExperienceStore((state) => state.setPreset);
  const brightness = useExperienceStore((state) => state.brightness);
  const setBrightness = useExperienceStore((state) => state.setBrightness);
  const shape = useExperienceStore((state) => state.shape);
  const setShape = useExperienceStore((state) => state.setShape);
  const comparing = useExperienceStore((state) => state.comparing);
  const toggleComparing = useExperienceStore((state) => state.toggleComparing);
  const resetSmile = useExperienceStore((state) => state.resetSmile);

  const activePreset = SMILE_PRESETS.find((item) => item.id === preset);
  const activeShape = SMILE_SHAPES.find((item) => item.id === shape);
  const brightnessPercent = Math.round(brightness * 100);

  return (
    <aside className="side-panel smile-panel" aria-label="Smile Atelier controls">
      <header className="panel-header">
        <div>
          <p className="sm-caps panel-kicker">Smile Atelier</p>
          <h2 className="panel-title">Design a smile</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close smile atelier and return to the journey"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <div className="panel-body">
        <dl className="smile-summary" aria-label="Current smile settings">
          <SummaryItem label="Style" value={activePreset?.label ?? 'Natural'} />
          <SummaryItem label="Finish" value={`${brightnessPercent}%`} />
          <SummaryItem label="Shape" value={activeShape?.label ?? 'Soft'} />
        </dl>

        <fieldset className="control-group smile-section">
          <ControlLegend step="01">Preset</ControlLegend>
          <div className="option-row">
            {SMILE_PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="sm-pill"
                aria-pressed={preset === item.id}
                onClick={() => {
                  setPreset(item.id);
                  setBrightness(item.brightness);
                  track('smile_preset_selected', { preset: item.id });
                }}
              >
                {item.label.toUpperCase()}
              </button>
            ))}
          </div>
          <p className="control-note sm-mono">{activePreset?.note}</p>
        </fieldset>

        <fieldset className="control-group smile-section">
          <ControlLegend step="02">Finish</ControlLegend>
          <input
            id="brightness"
            className="brightness-range"
            type="range"
            min={0.4}
            max={1}
            step={0.01}
            value={brightness}
            aria-label="Tooth brightness"
            onChange={(event) => {
              const value = Number(event.target.value);
              setBrightness(value);
              track('smile_brightness_changed', { brightness: value });
            }}
          />
          <output className="sm-mono" htmlFor="brightness">
            {brightnessPercent}%
          </output>
        </fieldset>

        <fieldset className="control-group smile-section">
          <ControlLegend step="03">Shape</ControlLegend>
          <div className="option-row">
            {SMILE_SHAPES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="sm-pill"
                aria-pressed={shape === item.id}
                onClick={() => {
                  setShape(item.id);
                  track('smile_shape_changed', { shape: item.id });
                }}
              >
                {item.label.toUpperCase()}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="control-group control-actions smile-section smile-actions">
          <ControlLegend step="04">Review</ControlLegend>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={comparing}
            onClick={() => {
              toggleComparing();
              track('smile_comparison_enabled', { enabled: !comparing });
            }}
          >
            {comparing ? 'SHOW SINGLE SMILE' : 'COMPARE ORIGINAL'}
          </button>
          <button type="button" className="sm-pill" onClick={resetSmile}>
            RESET
          </button>
        </fieldset>

        <p className="detail-disclaimer sm-mono">
          Illustrative sample model only. No clinical prediction or diagnosis is made.
        </p>
      </div>
    </aside>
  );
}
