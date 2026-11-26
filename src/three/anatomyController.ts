import gsap from 'gsap';
import { useExperienceStore } from '../state/store';
import type { DissectionStage } from '../types';

/**
 * Central, deterministic controller for the anatomical dissection sequence.
 * Every component reads dissectionProgress from the store; no component owns
 * its own animation offset, so replaying or reversing always returns to the
 * same authored transforms.
 */

export interface DissectionStep {
  stage: DissectionStage;
  label: string;
  caption: string;
  progress: number;
}

export const DISSECTION_STEPS: DissectionStep[] = [
  { stage: 'ASSEMBLED', label: 'Assembled', caption: 'Complete maxillary first molar', progress: 0 },
  { stage: 'ENAMEL_REVEAL', label: 'Enamel', caption: 'Crown surface and dentin beneath', progress: 0.14 },
  { stage: 'CROWN_DISSECTION', label: 'Crown', caption: 'Enamel, dentin and junction separate', progress: 0.28 },
  { stage: 'PULP_REVEAL', label: 'Pulp', caption: 'Chamber, horns and neurovascular tissue', progress: 0.43 },
  { stage: 'ROOT_DISSECTION', label: 'Roots', caption: 'Three roots and four canals', progress: 0.57 },
  { stage: 'PERIODONTAL_REVEAL', label: 'Support', caption: 'Cementum, ligament and bone', progress: 0.72 },
  { stage: 'FULL_EXPLODED', label: 'Exploded', caption: 'Full authored anatomy view', progress: 1 },
];

const PROGRESS_BY_STAGE: Record<DissectionStage, number> = {
  ASSEMBLED: 0,
  ENAMEL_REVEAL: 0.14,
  CROWN_DISSECTION: 0.28,
  PULP_REVEAL: 0.43,
  ROOT_DISSECTION: 0.57,
  PERIODONTAL_REVEAL: 0.72,
  FULL_EXPLODED: 1,
  REASSEMBLING: 0,
  XRAY: 0,
  MICROSCOPIC: 0,
};

let activeAnimation: gsap.core.Tween | gsap.core.Timeline | null = null;

export function stageFromProgress(progress: number): DissectionStage {
  if (progress < 0.07) return 'ASSEMBLED';
  if (progress < 0.21) return 'ENAMEL_REVEAL';
  if (progress < 0.35) return 'CROWN_DISSECTION';
  if (progress < 0.5) return 'PULP_REVEAL';
  if (progress < 0.64) return 'ROOT_DISSECTION';
  if (progress < 0.86) return 'PERIODONTAL_REVEAL';
  return 'FULL_EXPLODED';
}

function commit(progress: number) {
  useExperienceStore.getState().setDissectionState(stageFromProgress(progress), progress);
}

function stopActiveAnimation() {
  activeAnimation?.kill();
  activeAnimation = null;
}

function animateTo(
  target: number,
  options: { stageOverride?: DissectionStage; durationScale?: number } = {},
) {
  stopActiveAnimation();
  const state = useExperienceStore.getState();
  const start = state.dissectionProgress;
  const duration = Math.max(0.35, Math.abs(target - start) * 4.2 * (options.durationScale ?? 1));

  if (state.reducedMotion || Math.abs(target - start) < 0.001) {
    commit(target);
    return;
  }

  if (options.stageOverride) {
    state.setDissectionState(options.stageOverride, start);
  }

  const proxy = { progress: start };
  activeAnimation = gsap.to(proxy, {
    progress: target,
    duration,
    ease: 'power2.inOut',
    onUpdate: () => {
      if (options.stageOverride) {
        useExperienceStore.getState().setDissectionProgress(proxy.progress);
      } else {
        commit(proxy.progress);
      }
    },
    onComplete: () => {
      activeAnimation = null;
      commit(target);
    },
  });
}

/** Manual timeline scrubbing: deterministic, immediately interruptible. */
export function setDissectionProgress(progress: number) {
  stopActiveAnimation();
  commit(progress);
}

export function goToDissectionStage(stage: DissectionStage) {
  animateTo(PROGRESS_BY_STAGE[stage]);
}

export function playDissection() {
  animateTo(1);
}

export function reassembleTooth() {
  animateTo(0, { stageOverride: 'REASSEMBLING' });
}

/** Full cinematic dissection followed by an exact, authored reassembly. */
export function playFullSequence() {
  stopActiveAnimation();
  const state = useExperienceStore.getState();
  if (state.reducedMotion) {
    commit(0);
    return;
  }

  const proxy = { progress: state.dissectionProgress };
  activeAnimation = gsap
    .timeline({
      onComplete: () => {
        activeAnimation = null;
        commit(0);
      },
    })
    .to(proxy, {
      progress: 1,
      duration: Math.max(1, (1 - proxy.progress) * 4.2),
      ease: 'power2.inOut',
      onUpdate: () => commit(proxy.progress),
    })
    .to(proxy, {
      progress: 0,
      duration: 3.2,
      ease: 'power2.inOut',
      onStart: () => useExperienceStore.getState().setDissectionState('REASSEMBLING', proxy.progress),
      onUpdate: () => useExperienceStore.getState().setDissectionProgress(proxy.progress),
    });
}

export function stopDissectionAnimation() {
  stopActiveAnimation();
}
