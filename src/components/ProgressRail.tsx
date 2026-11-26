import { CHAPTERS } from '../content/chapters';

interface ProgressRailProps {
  chapter: number;
  progress: number;
  onNavigate: (index: number) => void;
}

export function ProgressRail({ chapter, progress, onNavigate }: ProgressRailProps) {
  return (
    <aside className="progress-rail" aria-label="Chapter progress">
      <span className="sm-mono rail-count" aria-hidden="true">
        0{Math.min(chapter + 1, CHAPTERS.length)} / 0{CHAPTERS.length}
      </span>
      <div className="rail-track" aria-hidden="true">
        <span className="rail-fill" style={{ transform: `scaleY(${progress})` }} />
      </div>
      <ol className="rail-list">
        {CHAPTERS.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              className="rail-dot"
              aria-label={`Go to chapter ${index + 1}: ${item.title}`}
              aria-current={chapter === index ? 'step' : undefined}
              onClick={() => onNavigate(index)}
            >
              <span aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <span className="sm-caps rail-label" aria-hidden="true">
        SCROLL
      </span>
    </aside>
  );
}
