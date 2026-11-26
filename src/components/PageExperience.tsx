import { ANATOMY } from '../content/anatomy';
import { CHAPTERS } from '../content/chapters';
import { SMILE_PRESETS, SMILE_SHAPES } from '../content/smile';
import { ModeSwitcher } from './ModeSwitcher';

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'CreativeWork',
  name: 'Smile Sanctuary',
  description:
    'An interactive portfolio experience exploring dental anatomy and illustrative smile design.',
  genre: 'Interactive 3D education',
  audience: 'Portfolio reviewers, designers and curious explorers',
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
            <h1>Keep the learner at the core.</h1>
            <p className="page-lead">
              Smile Sanctuary is a calm guide to dental anatomy and illustrative smile design.
              Study a first molar layer by layer, explore twelve structures, then try simple smile
              presets. Everything here is for learning and portfolio review, not diagnosis or
              treatment.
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
            aria-label="Illustrated tooth showing the crown, pulp and three roots"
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
            <p className="page-visual-caption sm-mono">EDUCATIONAL 3D STUDY · FDI 16 MOLAR</p>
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
            <h2>4 presets</h2>
            <p>Illustrative shapes and brightness controls, with no clinical promises.</p>
          </article>
        </section>

        <section className="page-section page-split" id="arrival" aria-labelledby="arrival-title">
          <div className="page-split-intro">
            <h2 className="sm-caps" id="arrival-title">The journey / Six chapters</h2>
            <p>
              Six short chapters move from a quiet setting to the anatomy lab and the smile atelier.
              Each one changes the focus, not the pace.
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
            <h2 className="sm-caps" id="anatomy-title">Anatomy lab / A permanent first molar</h2>
            <p>
              The centerpiece is a first molar with a four-cusped crown, three roots and an internal
              pulp system. Each structure is shown on its own with a short description, its location
              and how it relates to nearby parts. In SPACE mode you can dissect, rebuild, isolate,
              section, view as X-ray and magnify.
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
                    <strong>Role:</strong> {item.function}
                  </p>
                  <p>
                    <strong>Location:</strong> {item.location}
                  </p>
                  <p>
                    <strong>Relationships:</strong> {item.relationships}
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
              EDUCATIONAL ILLUSTRATION ONLY — NOT FOR DIAGNOSIS. Magnified views are labelled
              educational representations. Travelling pulses and nerve highlights are explanatory
              cues, not simulations of blood flow or nerve impulses. Geometry and descriptions
              require review by a qualified dental professional.
            </p>
          </div>
        </section>

        <section className="page-section page-split" id="atelier" aria-labelledby="atelier-title">
          <div className="page-split-intro">
            <h2 className="sm-caps" id="atelier-title">Smile atelier / Illustrative design</h2>
            <p>
              The smile configurator uses a sample model. Compare presets, adjust brightness and
              explore tooth shape. It demonstrates an interaction; it does not predict a clinical
              outcome.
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
            Smile Sanctuary is a portfolio demonstration of clear storytelling, real-time 3D and
            accessible interaction design. The anatomy content is educational and must not be used
            for diagnosis or treatment decisions. No patient data or photographs are collected.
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
