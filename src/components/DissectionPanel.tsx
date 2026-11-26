import { useEffect, useState, type ReactNode } from 'react';
import {
  DISSECTION_STAGES,
  stageForProgress,
  structureById,
  type DissectionStructure,
} from '../content/tooth-dissection';
import { useExperienceStore } from '../state/store';
import { dissectionScroll } from '../three/tooth-dissection-controller';

function useDissectionStage(): { stageId: string } {
  const [stageId, setStageId] = useState(DISSECTION_STAGES[0]!.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const next = stageForProgress(dissectionScroll.progress).id;
      setStageId((current) => (current === next ? current : next));
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, []);

  return { stageId };
}

interface DissectionPanelProps {
  actions?: ReactNode;
}

/** Scroll-linked explanation and per-structure controls for the incisor dissection. */
export function DissectionPanel({ actions }: DissectionPanelProps) {
  const { stageId } = useDissectionStage();
  const stageIndex = Math.max(
    0,
    DISSECTION_STAGES.findIndex((item) => item.id === stageId),
  );
  const stage = DISSECTION_STAGES[stageIndex]!;

  const selectedId = useExperienceStore((state) => state.dissectionSelected);
  const hiddenIds = useExperienceStore((state) => state.dissectionHidden);
  const selectStructure = useExperienceStore((state) => state.selectDissectionStructure);
  const toggleVisibility = useExperienceStore((state) => state.toggleDissectionVisibility);
  const showAll = useExperienceStore((state) => state.showAllDissectionStructures);
  const freeLook = useExperienceStore((state) => state.dissectionFreeLook);
  const toggleFreeLook = useExperienceStore((state) => state.toggleDissectionFreeLook);

  const structures = stage.structures
    .map(structureById)
    .filter((structure): structure is DissectionStructure => Boolean(structure));
  const activeStructure =
    structures.find((structure) => structure.id === selectedId) ?? structures[0] ?? null;

  return (
    <aside className="dissection-panel" aria-live="polite">
      <div className="dissection-panel-heading">
        <p className="sm-caps">{stage.index} / Anatomy</p>
        <div className="dissection-progress" aria-hidden="true">
          {DISSECTION_STAGES.map((item, index) => (
            <span key={item.id} className={index <= stageIndex ? 'is-active' : undefined} />
          ))}
        </div>
      </div>

      <h2>{stage.title}</h2>
      <p className="dissection-subtitle">{stage.subtitle}</p>
      <p className="dissection-instruction sm-mono">
        SCROLL DOWN TO OPEN · SCROLL UP TO CLOSE · CLICK A LAYER TO INSPECT
      </p>
      <button
        type="button"
        className="dissection-mode"
        aria-pressed={freeLook}
        onClick={toggleFreeLook}
      >
        {freeLook ? 'RETURN TO SCROLL CAMERA' : 'FREE LOOK / ORBIT'}
      </button>

      {structures.length > 0 && (
        <>
          <div className="dissection-structures" role="group" aria-label="Anatomical structures">
            {structures.map((structure) => (
              <div key={structure.id} className="dissection-structure-row">
                <button
                  type="button"
                  className="dissection-structure-button"
                  aria-pressed={activeStructure?.id === structure.id}
                  onClick={() => selectStructure(structure.id)}
                >
                  <span className="sm-mono">{String(structure.layer).padStart(2, '0')}</span>
                  <span>{structure.name}</span>
                </button>
                <button
                  type="button"
                  className="dissection-visibility"
                  aria-pressed={!hiddenIds.includes(structure.id)}
                  aria-label={`${hiddenIds.includes(structure.id) ? 'Show' : 'Hide'} ${structure.name}`}
                  onClick={() => toggleVisibility(structure.id)}
                >
                  {hiddenIds.includes(structure.id) ? 'Show' : 'Hide'}
                </button>
              </div>
            ))}
          </div>

          {activeStructure && (
            <div className="dissection-selected-detail">
              <h3>{activeStructure.name}</h3>
              <p>{activeStructure.description}</p>
              <dl>
                <div>
                  <dt>Function</dt>
                  <dd>{activeStructure.function}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{activeStructure.location}</dd>
                </div>
                <div>
                  <dt>Relationship</dt>
                  <dd>{activeStructure.relationship}</dd>
                </div>
              </dl>
            </div>
          )}

          <button type="button" className="dissection-show-all" onClick={showAll}>
            Show all structures
          </button>
        </>
      )}

      {actions && <div className="dissection-actions">{actions}</div>}

      <p className="dissection-note sm-mono">
        EDUCATIONAL ILLUSTRATION — NOT FOR DIAGNOSIS OR TREATMENT DECISIONS
      </p>
    </aside>
  );
}
