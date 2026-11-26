import { persistMode } from '../lib/webgl';
import { useExperienceStore, type ViewMode } from '../state/store';

function navigateToMode(mode: ViewMode) {
  persistMode(mode);
  const url = new URL(window.location.href);
  url.searchParams.set('mode', mode);
  window.location.assign(url.toString());
}

interface ModeSwitcherProps {
  className?: string;
}

export function ModeSwitcher({ className = '' }: ModeSwitcherProps) {
  const mode = useExperienceStore((state) => state.mode);

  return (
    <div
      className={`mode-switcher ${className}`.trim()}
      role="group"
      aria-label="Experience mode"
    >
      {(['space', 'page'] as const).map((value) => (
        <button
          key={value}
          type="button"
          className="mode-button sm-caps"
          aria-pressed={mode === value}
          onClick={() => navigateToMode(value)}
        >
          {value === 'space' ? 'SPACE' : 'PAGE'}
        </button>
      ))}
    </div>
  );
}
