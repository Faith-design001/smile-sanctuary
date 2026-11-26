import { useExperienceStore } from '../state/store';
import type { Chapter } from '../types';
import { DissectionPanel } from './DissectionPanel';

interface ChapterOverlayProps {
  chapter: Chapter;
  index: number;
  onExploreAnatomy: () => void;
  onOpenAtelier: () => void;
  onRestart: () => void;
}

/** One chapter's copy and actions, with the first molar dissection isolated to 05/06. */
export function ChapterOverlay({
  chapter,
  index,
  onExploreAnatomy,
  onOpenAtelier,
  onRestart,
}: ChapterOverlayProps) {
  const experienceMode = useExperienceStore((state) => state.experienceMode);
  const activeChapterIndex = useExperienceStore((state) => state.chapter);
  const Heading = index === 0 ? 'h1' : 'h2';
  const showDissection = (index === 4 || index === 5) && experienceMode === 'journey';

  if (index === 0) {
    return (
      <div className="chapter-content landing-hero">
        <div className="landing-hero-copy">
          <p className="sm-caps chapter-kicker">{chapter.kicker}</p>
          <Heading className="chapter-title">{chapter.title}</Heading>
          <p className="chapter-description">{chapter.description}</p>

          <div className="chapter-actions landing-actions">
            <button type="button" className="sm-pill chapter-cta" onClick={onExploreAnatomy}>
              <span className="sm-dot" aria-hidden="true" /> EXPLORE ANATOMY
            </button>
            <button
              type="button"
              className="sm-pill chapter-cta chapter-cta-secondary"
              onClick={onOpenAtelier}
            >
              OPEN SMILE ATELIER <span aria-hidden="true">→</span>
            </button>
          </div>

          <p className="sm-mono scroll-hint" aria-hidden="true">
            SCROLL TO CONTINUE ↓
          </p>
        </div>

        <aside className="landing-hero-aside" aria-label="Quick guide">
          <p className="sm-caps">What you can do</p>
          <ol className="landing-guide-list">
            <li>
              <span className="sm-mono">01</span>
              <span>Study the anatomy</span>
              <span className="sm-mono">12 structures</span>
            </li>
            <li>
              <span className="sm-mono">02</span>
              <span>Compare presets</span>
              <span className="sm-mono">3 presets</span>
            </li>
            <li>
              <span className="sm-mono">03</span>
              <span>Move through chapters</span>
              <span className="sm-mono">6 chapters</span>
            </li>
          </ol>
        </aside>
      </div>
    );
  }

  if (showDissection) {
    const actions =
      index === 4 ? (
        <button type="button" className="sm-pill chapter-cta" onClick={onOpenAtelier}>
          <span className="sm-dot" aria-hidden="true" /> OPEN SMILE ATELIER
        </button>
      ) : (
        <button type="button" className="sm-pill chapter-cta" onClick={onRestart}>
          <span className="sm-dot" aria-hidden="true" /> RESTART JOURNEY
        </button>
      );

    return (
      <div className="chapter-content chapter-content-tooth-dissection">
        <div className="tooth-dissection-layout">
          {activeChapterIndex === index ? (
            <DissectionPanel actions={actions} />
          ) : (
            <div className="dissection-panel-placeholder" aria-hidden="true" />
          )}
          <div className="dissection-stage" aria-hidden="true">
            <p className="dissection-stage-caption sm-mono">
              {index === 4
                ? '3D MODEL · SCROLL DOWN TO OPEN LAYERS · SCROLL UP TO CLOSE'
                : 'ALL LAYERS OPEN · SCROLL UP TO CLOSE'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chapter-content">
      <p className="sm-caps chapter-kicker">{chapter.kicker}</p>
      <Heading className="chapter-title">{chapter.title}</Heading>
      <p className="chapter-description">{chapter.description}</p>

      <div className="chapter-actions">
        {index === 2 && (
          <button type="button" className="sm-pill chapter-cta" onClick={onExploreAnatomy}>
            <span className="sm-dot" aria-hidden="true" /> ENTER ANATOMY LAB
          </button>
        )}
      </div>
    </div>
  );
}
