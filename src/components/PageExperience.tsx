import { ANATOMY } from '../content/anatomy';
import { CHAPTERS } from '../content/chapters';
import { SMILE_PRESETS, SMILE_SHAPES } from '../content/smile';
import { ModeSwitcher } from './ModeSwitcher';

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: 'Smile Sanctuary',
  description:
    'An educational guide to dental anatomy and sample smile design. Explore a first molar in 3D and try three smile presets.',
  genre: 'Educational 3D model',
  audience: 'Learners, designers and portfolio reviewers',
};

/** Complete, crawlable written experience. Loads no WebGL bundle. */
export function PageExperience() {
  return (
    <div className="page-experience">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <header className="page-header page-hero">
        <div className="page-header-top">
          <p className="sm-caps">Smile Sanctuary / Written edition</p>
          <ModeSwitcher />
        </div>

        <div className="page-hero-grid">
          <div className="page-hero-copy">
            <p className="sm-caps page-eyebrow">Written edition / Educational study</p>
            <h1>Learn dental anatomy, one layer at a time.</h1>
            <p className="page-lead">
              Smile Sanctuary is a calm guide to dental anatomy and illustrative smile design.
              Study a first molar layer by layer, explore 12 structures, then try three smile
              presets. Use it for learning and portfolio review, not for diagnosis or treatment.
            </p>
            <div className="page-hero-actions">
              <a className="sm-pill page-hero-cta" href="#arrival">
                EXPLORE THE WRITTEN JOURNEY <span className="sm-dot" aria-hidden="true" />
              </a>
              <a className="sm-link" href="#atelier">
                OPEN SMILE ATELIER →
              </a>
            </div>
          </div>

          <div
            className="page-hero-visual"
            role="img"
            aria-label="Illustrated first molar showing the crown, pulp and three roots"
          >
            <div className="page-tooth" aria-hidden="true">
              <div className="page-tooth-crown" />
              <div className="page-tooth-root page-tooth-root-left" />
              <div className="page-tooth-root page-tooth-root-middle" />
              <div className="page-tooth-root page-tooth-root-right" />
              <div className="page-tooth-pulp" />
            </div>
            <div className="page-visual-labels" aria-hidden="true">
              <span className="page-visual-chip sm-mono">ENAMEL</span>
              <span className="page-visual-chip sm-mono">PULP</span>
              <span className="page-visual-chip sm-mono">ROOTS</span>
            </div>
            <p className="page-visual-caption sm-mono">EDUCATIONAL 3D STUDY · FIRST MOLAR</p>
          </div>
        </div>
      </header>

      <nav className="page-nav" aria-label="Written experience sections">
        <a className="sm-link" href="#arrival">The journey</a>
        <a className="sm-link" href="#anatomy">Anatomy lab</a>
        <a className="sm-link" href="#atelier">Smile atelier</a>
        <a className="sm-link" href="#about">About</a>
      </nav>

      <main>
        <section className="page-highlights" aria-label="What you can explore">
          <article>
            <p className="sm-caps">01 / Learn</p>
            <h2>12 structures</h2>
            <p>Short, plain-language notes for each part of a first molar.</p>
          </article>
          <article>
            <p className="sm-caps">02 / Explore</p>
            <h2>6 chapters</h2>
            <p>A guided path from the sanctuary setting to the smile atelier.</p>
          </article>
          <article>
            <p className="sm-caps">03 / Design</p>
            <h2>3 presets</h2>
            <p>Compare three sample finishes and change brightness and tooth shape.</p>
          </article>
        </section>

        <section className="page-section page-split" id="arrival" aria-labelledby="arrival-title">
          <div className="page-split-intro">
            <h2 className="sm-caps" id="arrival-title">The journey / Six chapters</h2>
            <p>
              Six short chapters move from a calm setting to the anatomy lab and the smile atelier.
              Each chapter focuses on one idea.
            </p>
          </div>
          <ol className="chapter-list">
            {CHAPTERS.map((chapter) => (
              <li key={chapter.id} id={chapter.id}>
                <p className="sm-mono">{chapter.kicker}</p>
                <h3>{chapter.title}</h3>
                <p>{chapter.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="page-section page-split" id="anatomy" aria-labelledby="anatomy-title">
          <div className="page-split-intro">
            <h2 className="sm-caps" id="anatomy-title">Anatomy lab / First molar</h2>
            <p>
              The model shows a first molar with four cusps, three roots and an internal pulp system.
              Select any of the 12 structures to read a short note about its role, location and links
              to nearby parts. In SPACE mode you can open and close layers, isolate a structure, cut
              away the surface, see an X-ray and magnify the view.
            </p>
          </div>
          <div className="page-split-body">
            <ol className="anatomy-list">
              {ANATOMY.map((item, index) => (
                <li key={item.id}>
                  <p className="sm-mono">
                    {String(index + 1).padStart(2, '0')} / {item.id}
                  </p>
                  <h3>
                    {item.name}
                    {item.scientificName && <span> ({item.scientificName})</span>}
                  </h3>
                  <p>{item.description}</p>
                  <p>
                    <strong>What it does:</strong> {item.function}
                  </p>
                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>
                  <p>
                    <strong>Nearby structures:</strong> {item.relationships}
                  </p>
                  {item.variation && (
                    <p>
                      <strong>Variation:</strong> {item.variation}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            <p className="page-note sm-mono">
              Educational illustration only. Not for diagnosis or treatment. Magnified views are
              simplified. Colors and pulses explain the model; they do not show real blood flow or
              nerve activity.
            </p>
          </div>
        </section>

        <section className="page-section page-split" id="atelier" aria-labelledby="atelier-title">
          <div className="page-split-intro">
            <h2 className="sm-caps" id="atelier-title">Smile atelier / Sample design</h2>
            <p>
              The smile configurator uses a sample model. Compare three presets, change brightness
              and try different tooth shapes. This shows an interaction; it does not predict a
              clinical result.
            </p>
          </div>
          <div className="page-split-body page-feature-grid">
            <div>
              <h3>Presets</h3>
              <ul className="page-inline-list">
                {SMILE_PRESETS.map((preset) => (
                  <li key={preset.id}>
                    <strong>{preset.label}</strong> — {preset.note}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Shapes</h3>
              <ul className="page-inline-list">
                {SMILE_SHAPES.map((shape) => (
                  <li key={shape.id}>{shape.label}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="page-section" id="about" aria-labelledby="about-title">
          <h2 className="sm-caps" id="about-title">About this experience</h2>
          <p>
            Smile Sanctuary is a portfolio demo of clear storytelling, real-time 3D and accessible
            interaction. The anatomy content is for learning only. Do not use it for diagnosis or
            treatment. No patient data or photos are collected.
          </p>
        </section>
      </main>

      <footer className="page-footer">
        <p className="sm-caps">Smile Sanctuary — Portfolio edition</p>
        <ModeSwitcher />
      </footer>
    </div>
  );
}
