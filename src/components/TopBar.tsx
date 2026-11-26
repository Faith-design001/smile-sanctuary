import { CHAPTERS } from '../content/chapters';
import { useExperienceStore } from '../state/store';
import { ModeSwitcher } from './ModeSwitcher';

interface TopBarProps {
  chapter: number;
  onNavigate: (index: number) => void;
}

export function TopBar({ chapter, onNavigate }: TopBarProps) {
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const setReducedMotion = useExperienceStore((state) => state.setReducedMotion);

  return (
    <header className="topbar">
      <a
        className="brand sm-caps"
        href="#chapter-arrival"
        onClick={(event) => {
          event.preventDefault();
          onNavigate(0);
        }}
      >
        <span className="brand-mark" aria-hidden="true" />
        SMILE <span className="brand-light">SANCTUARY</span>
      </a>

      <nav className="chapter-nav" aria-label="Sanctuary chapters">
        {CHAPTERS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="chapter-nav-button sm-mono"
            aria-label={`Chapter ${index + 1}: ${item.title}`}
            aria-current={chapter === index ? 'step' : undefined}
            onClick={() => onNavigate(index)}
          >
            <span aria-hidden="true">0{index + 1}</span>
            <span className="chapter-nav-label">{item.title}</span>
          </button>
        ))}
      </nav>

      <div className="topbar-actions">
        <button
          type="button"
          className="motion-toggle sm-caps"
          aria-pressed={reducedMotion}
          onClick={() => setReducedMotion(!reducedMotion)}
        >
          MOTION <span aria-hidden="true">{reducedMotion ? 'OFF' : 'ON'}</span>
          <span className="sr-only">
            {reducedMotion ? 'Motion is reduced. Activate to enable motion.' : 'Motion is enabled. Activate to reduce motion.'}
          </span>
        </button>
        <ModeSwitcher />
      </div>
    </header>
  );
}
