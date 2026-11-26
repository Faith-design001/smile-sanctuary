import { useEffect, useMemo, useState } from 'react';
import { ANATOMY, ANATOMY_BY_ID } from '../content/anatomy';
import { track } from '../lib/analytics';
import { useExperienceStore } from '../state/store';
import {
  DISSECTION_STEPS,
  goToDissectionStage,
  playFullSequence,
  reassembleTooth,
  setDissectionProgress,
  stopDissectionAnimation,
} from '../three/anatomyController';
import type { AnatomyViewMode } from '../types';

interface AnatomyPanelProps {
  onClose: () => void;
}

type HierarchyNode =
  | { kind: 'group'; id: string; label: string; note?: string; children: HierarchyNode[] }
  | { kind: 'structure'; id: string };

const structure = (id: string): HierarchyNode => ({ kind: 'structure', id });

/** Mirrors the ToothRoot → Crown / Roots / PulpSystem / PeriodontalStructures scene graph. */
const HIERARCHY: HierarchyNode[] = [
  {
    kind: 'group',
    id: 'crown',
    label: 'Crown',
    children: [
      structure('enamel'),
      structure('dentin'),
      structure('edj'),
      structure('pulp-chamber'),
      structure('pulp-horns'),
    ],
  },
  {
    kind: 'group',
    id: 'roots',
    label: 'Roots',
    children: [
      {
        kind: 'group',
        id: 'mb-root',
        label: 'Mesiobuccal root',
        note: 'often 2 canals',
        children: [structure('cementum'), structure('root-canals')],
      },
      {
        kind: 'group',
        id: 'db-root',
        label: 'Distobuccal root',
        children: [structure('cementum'), structure('root-canals')],
      },
      {
        kind: 'group',
        id: 'p-root',
        label: 'Palatal root',
        note: 'largest',
        children: [structure('cementum'), structure('root-canals')],
      },
    ],
  },
  {
    kind: 'group',
    id: 'pulp-system',
    label: 'Pulp system',
    children: [structure('pulp-tissue'), structure('nerves'), structure('blood-vessels')],
  },
  {
    kind: 'group',
    id: 'periodontal',
    label: 'Periodontal structures',
    children: [structure('pdl'), structure('alveolar-bone')],
  },
];

const collectGroupIds = (nodes: HierarchyNode[]): string[] =>
  nodes.flatMap((node) =>
    node.kind === 'group' ? [node.id, ...collectGroupIds(node.children)] : [],
  );

const INITIAL_EXPANDED = Object.fromEntries(
  collectGroupIds(HIERARCHY).map((id) => [id, true]),
) as Record<string, boolean>;

const VIEWS: Array<{ id: AnatomyViewMode; label: string; note: string }> = [
  { id: 'normal', label: 'NORMAL', note: 'Realistic materials' },
  { id: 'exploded', label: 'EXPLODED', note: 'Authored separation' },
  { id: 'cutaway', label: 'CUTAWAY', note: 'Sectioned surface' },
  { id: 'xray', label: 'X-RAY', note: 'Internal anatomy' },
  { id: 'microscopic', label: 'MICRO', note: 'Magnified study' },
];

/** The four scientific modes exposed in the top viewing-mode bar. */
const TOP_VIEW_IDS: AnatomyViewMode[] = ['normal', 'exploded', 'xray', 'microscopic'];

type MobileTab = 'explore' | 'details' | 'controls';

export function AnatomyPanel({ onClose }: AnatomyPanelProps) {
  const selected = useExperienceStore((state) => state.selectedStructure);
  const selectStructure = useExperienceStore((state) => state.selectStructure);
  const hiddenStructures = useExperienceStore((state) => state.hiddenStructures);
  const isolatedStructure = useExperienceStore((state) => state.isolatedStructure);
  const viewMode = useExperienceStore((state) => state.viewMode);
  const dissectionStage = useExperienceStore((state) => state.dissectionStage);
  const dissectionProgress = useExperienceStore((state) => state.dissectionProgress);
  const ambient = useExperienceStore((state) => state.ambientAnimation);
  const toggleAmbient = useExperienceStore((state) => state.toggleAmbient);
  const autoRotate = useExperienceStore((state) => state.autoRotate);
  const toggleAutoRotate = useExperienceStore((state) => state.toggleAutoRotate);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const resetAnatomy = useExperienceStore((state) => state.resetAnatomy);
  const showAllStructures = useExperienceStore((state) => state.showAllStructures);
  const toggleStructureVisibility = useExperienceStore((state) => state.toggleStructureVisibility);
  const isolateStructure = useExperienceStore((state) => state.isolateStructure);
  const setAnatomyView = useExperienceStore((state) => state.setAnatomyView);
  const requestCameraReset = useExperienceStore((state) => state.requestCameraReset);

  const [expanded, setExpanded] = useState<Record<string, boolean>>(INITIAL_EXPANDED);
  const [mobileTab, setMobileTab] = useState<MobileTab>('explore');

  const definition = selected ? ANATOMY_BY_ID[selected] : undefined;
  const selectedIndex = selected ? ANATOMY.findIndex((item) => item.id === selected) + 1 : 0;
  const isHidden = selected ? hiddenStructures.includes(selected) : false;
  const isIsolated = selected ? isolatedStructure === selected : false;

  const currentStep = useMemo(() => {
    if (dissectionStage === 'REASSEMBLING') {
      return { stage: dissectionStage, label: 'Reassembling', caption: 'Returning to the authored anatomy', progress: dissectionProgress };
    }
    return DISSECTION_STEPS.reduce((closest, step) =>
      Math.abs(step.progress - dissectionProgress) < Math.abs(closest.progress - dissectionProgress)
        ? step
        : closest,
    );
  }, [dissectionStage, dissectionProgress]);

  const handleSelect = (id: string) => {
    selectStructure(id);
    setMobileTab('details');
    track('anatomy_structure_selected', { id, index: ANATOMY.findIndex((item) => item.id === id) });
  };

  const activateView = (view: AnatomyViewMode) => {
    setAnatomyView(view);
    if (view === 'exploded') goToDissectionStage('FULL_EXPLODED');
    else goToDissectionStage('ASSEMBLED');
    track('anatomy_view_changed', { view });
  };

  const toggleView = (view: AnatomyViewMode) => {
    activateView(viewMode === view ? 'normal' : view);
  };

  const handleRotateToggle = () => {
    toggleAutoRotate();
    track('anatomy_rotate_toggled', { enabled: !autoRotate });
  };

  const handleReset = () => {
    stopDissectionAnimation();
    resetAnatomy();
    requestCameraReset();
    track('anatomy_reset');
  };

  // Keyboard parity for selection, dismissal and panel navigation.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (event.key === 'Escape') {
        if (selected) selectStructure(null);
        else onClose();
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const index = selected ? ANATOMY.findIndex((item) => item.id === selected) : -1;
        const next =
          event.key === 'ArrowRight'
            ? (index + 1) % ANATOMY.length
            : index <= 0
              ? ANATOMY.length - 1
              : index - 1;
        handleSelect(ANATOMY[next].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, selectStructure, onClose]);

  const renderNode = (node: HierarchyNode) => {
    if (node.kind === 'structure') {
      const item = ANATOMY_BY_ID[node.id];
      if (!item) return null;
      const hidden = hiddenStructures.includes(node.id);
      const isolated = isolatedStructure === node.id;
      const index = ANATOMY.findIndex((entry) => entry.id === node.id) + 1;

      return (
        <li key={node.id} className="hierarchy-leaf">
          <div className="leaf-row">
            <button
              type="button"
              className="structure-button"
              aria-pressed={selected === node.id}
              onClick={() => handleSelect(node.id)}
            >
              <span className="structure-swatch" style={{ backgroundColor: item.color }} aria-hidden="true" />
              <span className="structure-name">{item.name}</span>
              <span className="sm-mono structure-index">
                {hidden ? 'HIDDEN' : isolated ? 'ISO' : String(index).padStart(2, '0')}
              </span>
            </button>
            <div className="leaf-actions">
              <button
                type="button"
                className="leaf-action"
                aria-label={`${hidden ? 'Show' : 'Hide'} ${item.name}`}
                aria-pressed={hidden}
                onClick={() => toggleStructureVisibility(node.id)}
              >
                {hidden ? '+' : '−'}
              </button>
              <button
                type="button"
                className="leaf-action"
                aria-label={`${isolated ? 'Stop isolating' : 'Isolate'} ${item.name}`}
                aria-pressed={isolated}
                onClick={() => isolateStructure(isolated ? null : node.id)}
              >
                ◎
              </button>
            </div>
          </div>
        </li>
      );
    }

    const isOpen = expanded[node.id] !== false;
    return (
      <li key={node.id} className="hierarchy-group">
        <button
          type="button"
          className="hierarchy-toggle"
          aria-expanded={isOpen}
          onClick={() => setExpanded((previous) => ({ ...previous, [node.id]: !isOpen }))}
        >
          <span className="hierarchy-caret" aria-hidden="true">{isOpen ? '−' : '+'}</span>
          <span>{node.label}</span>
          {node.note && <span className="hierarchy-note">{node.note}</span>}
        </button>
        {isOpen && <ul className="hierarchy-children">{node.children.map(renderNode)}</ul>}
      </li>
    );
  };

  return (
    <div className="anatomy-lab" data-mobile-tab={mobileTab}>
      <div className="lab-viewbar lab-panel" role="group" aria-label="Anatomy lab viewing modes">
        <span className="sm-caps viewbar-label">VIEW</span>
        {TOP_VIEW_IDS.map((id) => {
          const view = VIEWS.find((item) => item.id === id)!;
          return (
            <button
              key={view.id}
              type="button"
              className="sm-pill"
              aria-pressed={viewMode === view.id}
              title={view.note}
              onClick={() => activateView(view.id)}
            >
              {view.label}
            </button>
          );
        })}
        <span className="dock-mode-note sm-mono">{VIEWS.find((view) => view.id === viewMode)?.note}</span>
      </div>

      <p className="lab-hint sm-caps" aria-hidden="true">
        Drag to orbit · Scroll to zoom · Click a structure to inspect
      </p>

      <aside className="anatomy-left lab-panel" aria-label="Anatomy structure hierarchy">
        <header className="panel-header">
          <div>
            <p className="sm-caps panel-kicker">Anatomy Lab / Explorer</p>
            <h2 className="panel-title">ToothRoot</h2>
            <p className="panel-subtitle sm-mono">MAXILLARY FIRST MOLAR · {ANATOMY.length} STRUCTURES</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close anatomy lab and return to the journey"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="lab-scroll">
          <ul className="hierarchy-list">{HIERARCHY.map(renderNode)}</ul>
        </div>

        <div className="lab-panel-footer">
          <button type="button" className="sm-pill" onClick={showAllStructures}>
            SHOW ALL
          </button>
          <button type="button" className="sm-pill" onClick={handleReset}>
            RESTORE COMPLETE TOOTH
          </button>
        </div>
      </aside>

      <aside className="anatomy-right lab-panel" aria-label="Selected structure details" aria-live="polite">
        <header className="panel-header detail-header">
          <div>
            <p className="sm-caps panel-kicker">Selected structure</p>
            <p className="sm-mono detail-index">
              ANATOMY / {selectedIndex ? String(selectedIndex).padStart(2, '0') : '—'}
            </p>
          </div>
          {definition?.microscopicAsset && (
            <button
              type="button"
              className="sm-pill"
              aria-pressed={viewMode === 'microscopic'}
              onClick={() => {
                const next = viewMode === 'microscopic' ? 'normal' : 'microscopic';
                activateView(next);
                track('anatomy_microscopic_entered', { enabled: next === 'microscopic', structure: definition.id });
              }}
            >
              {viewMode === 'microscopic' ? 'RETURN' : 'MAGNIFY'}
            </button>
          )}
        </header>

        <div className="lab-scroll detail-scroll">
          {definition ? (
            <>
              <h3 className="detail-title">{definition.name}</h3>
              {definition.scientificName && <p className="detail-scientific">{definition.scientificName}</p>}
              <p className="detail-description">{definition.description}</p>

              <dl className="detail-facts">
                <div>
                  <dt className="sm-caps">Function</dt>
                  <dd>{definition.function}</dd>
                </div>
                <div>
                  <dt className="sm-caps">Location</dt>
                  <dd>{definition.location}</dd>
                </div>
                <div>
                  <dt className="sm-caps">Relationships</dt>
                  <dd>{definition.relationships}</dd>
                </div>
                {definition.variation && (
                  <div>
                    <dt className="sm-caps">Variation</dt>
                    <dd>{definition.variation}</dd>
                  </div>
                )}
              </dl>

              {definition.microscopicAsset && (
                <p className="detail-note sm-mono">
                  MICROSCOPIC VIEW IS A MAGNIFIED EDUCATIONAL REPRESENTATION, NOT FULL-SCALE ANATOMY.
                </p>
              )}

              <div className="detail-actions">
                <button
                  type="button"
                  className="sm-pill"
                  aria-pressed={isHidden}
                  onClick={() => toggleStructureVisibility(definition.id)}
                >
                  {isHidden ? 'SHOW' : 'HIDE'}
                </button>
                <button
                  type="button"
                  className="sm-pill"
                  aria-pressed={isIsolated}
                  onClick={() => isolateStructure(isIsolated ? null : definition.id)}
                >
                  {isIsolated ? 'UNISOLATE' : 'ISOLATE'}
                </button>
              </div>
            </>
          ) : (
            <p className="detail-empty">
              Select a structure in the hierarchy or click the tooth. The model highlights it, dims
              unrelated structures and moves the camera toward it.
            </p>
          )}

          <p className="detail-disclaimer sm-mono">
            Educational illustration only — not for diagnosis. This is a procedural teaching model,
            not a validated clinical asset. Colour highlights are explanatory cues, not simulations.
          </p>
        </div>
      </aside>

      <footer className="anatomy-dock lab-panel" aria-label="Dissection and visualization controls">
        <div className="dock-row dock-timeline">
          <div className="timeline-head">
            <span className="sm-caps timeline-stage">{currentStep.label}</span>
            <span className="sm-mono timeline-caption">{currentStep.caption}</span>
            <span className="sm-mono timeline-percent">{Math.round(dissectionProgress * 100)}%</span>
          </div>
          <div className="timeline-track">
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(dissectionProgress * 100)}
              onChange={(event) => setDissectionProgress(Number(event.target.value) / 100)}
              aria-label="Anatomical dissection timeline"
              aria-valuetext={`${currentStep.label}, ${Math.round(dissectionProgress * 100)} percent`}
            />
            <div className="timeline-ticks" aria-hidden="true">
              {DISSECTION_STEPS.map((step) => (
                <span key={step.stage} style={{ left: `${step.progress * 100}%` }} />
              ))}
            </div>
          </div>
          <div className="timeline-steps" role="group" aria-label="Dissection stages">
            {DISSECTION_STEPS.map((step) => (
              <button
                key={step.stage}
                type="button"
                className="timeline-step"
                aria-current={currentStep.stage === step.stage ? 'step' : undefined}
                onClick={() => goToDissectionStage(step.stage)}
                title={step.caption}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>

        <div className="dock-row dock-actions" role="group" aria-label="Anatomy lab controls">
          <button
            type="button"
            className="sm-pill"
            aria-pressed={autoRotate}
            onClick={handleRotateToggle}
            title="Continuously orbit the camera around the tooth"
          >
            ROTATE
          </button>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={viewMode === 'exploded'}
            onClick={() => toggleView('exploded')}
            title="Separate the anatomical layers"
          >
            EXPLODE
          </button>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={viewMode === 'cutaway'}
            onClick={() => toggleView('cutaway')}
            title="Section the surface to reveal internal anatomy"
          >
            CUTAWAY
          </button>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={viewMode === 'xray'}
            onClick={() => toggleView('xray')}
            title="Make dense structures transparent"
          >
            X-RAY
          </button>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={viewMode === 'microscopic'}
            onClick={() => toggleView('microscopic')}
            title="Show a magnified educational study view"
          >
            MICROSCOPE
          </button>
          <button type="button" className="sm-pill" onClick={handleReset} title="Reset anatomy, camera and controls">
            RESET
          </button>
        </div>

        <div className="dock-row dock-secondary" role="group" aria-label="Dissection playback">
          <button type="button" className="sm-pill" onClick={playFullSequence}>PLAY SEQUENCE</button>
          <button type="button" className="sm-pill" onClick={reassembleTooth}>REASSEMBLE</button>
          <button type="button" className="sm-pill" onClick={requestCameraReset}>RESET CAMERA</button>
          <button
            type="button"
            className="sm-pill"
            aria-pressed={ambient && !reducedMotion}
            disabled={reducedMotion}
            onClick={toggleAmbient}
            title={reducedMotion ? 'Reduced motion is enabled in your system settings' : 'Toggle explanatory pulses'}
          >
            MOTION
          </button>
        </div>
      </footer>

      <nav className="anatomy-mobile-tabs" aria-label="Anatomy lab sections">
        {(['explore', 'details', 'controls'] as MobileTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mobileTab === tab}
            onClick={() => setMobileTab(tab)}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </nav>
    </div>
  );
}
