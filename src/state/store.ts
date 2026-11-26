import { create } from 'zustand';
import { DEFAULT_SMILE } from '../content/smile';
import type {
  AnatomyViewMode,
  DissectionStage,
  SmilePreset,
  SmileShape,
} from '../types';

export type ViewMode = 'space' | 'page';
export type ExperienceMode = 'journey' | 'anatomy' | 'smile';

interface SmileSanctuaryState {
  // experience
  mode: ViewMode;
  chapter: number;
  scrollProgress: number;
  experienceMode: ExperienceMode;
  reducedMotion: boolean;
  isLoading: boolean;
  webglFailed: boolean;

  // anatomy
  selectedStructure: string | null;
  hoveredStructure: string | null;
  exploded: boolean;
  xray: boolean;
  microscopic: boolean;
  ambientAnimation: boolean;
  autoRotate: boolean;
  viewMode: AnatomyViewMode;
  dissectionStage: DissectionStage;
  dissectionProgress: number;
  dissectionSelected: string | null;
  dissectionHidden: string[];
  dissectionFreeLook: boolean;
  hiddenStructures: string[];
  isolatedStructure: string | null;
  cameraResetToken: number;

  // smile
  preset: SmilePreset;
  brightness: number;
  shape: SmileShape;
  comparing: boolean;

  // actions
  setMode: (mode: ViewMode) => void;
  setChapter: (chapter: number) => void;
  setScrollProgress: (value: number) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  setReducedMotion: (value: boolean) => void;
  setLoading: (value: boolean) => void;
  setWebglFailed: (value: boolean) => void;
  selectStructure: (id: string | null) => void;
  hoverStructure: (id: string | null) => void;
  toggleExploded: () => void;
  toggleXray: () => void;
  toggleMicroscopic: () => void;
  toggleAmbient: () => void;
  toggleAutoRotate: () => void;
  setAutoRotate: (value: boolean) => void;
  setAnatomyView: (view: AnatomyViewMode) => void;
  setDissectionState: (stage: DissectionStage, progress: number) => void;
  setDissectionProgress: (progress: number) => void;
  selectDissectionStructure: (id: string | null) => void;
  toggleDissectionVisibility: (id: string) => void;
  toggleDissectionFreeLook: () => void;
  showAllDissectionStructures: () => void;
  toggleStructureVisibility: (id: string) => void;
  showStructure: (id: string) => void;
  isolateStructure: (id: string | null) => void;
  showAllStructures: () => void;
  requestCameraReset: () => void;
  setPreset: (preset: SmilePreset) => void;
  setBrightness: (brightness: number) => void;
  setShape: (shape: SmileShape) => void;
  toggleComparing: () => void;
  resetAnatomy: () => void;
  resetSmile: () => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const useExperienceStore = create<SmileSanctuaryState>()((set) => ({
  mode: 'space',
  chapter: 0,
  scrollProgress: 0,
  experienceMode: 'journey',
  reducedMotion: false,
  isLoading: true,
  webglFailed: false,

  selectedStructure: null,
  hoveredStructure: null,
  exploded: false,
  xray: false,
  microscopic: false,
  ambientAnimation: true,
  autoRotate: false,
  viewMode: 'normal',
  dissectionStage: 'ASSEMBLED',
  dissectionProgress: 0,
  dissectionSelected: null,
  dissectionHidden: [],
  dissectionFreeLook: false,
  hiddenStructures: [],
  isolatedStructure: null,
  cameraResetToken: 0,

  preset: DEFAULT_SMILE.preset,
  brightness: DEFAULT_SMILE.brightness,
  shape: DEFAULT_SMILE.shape,
  comparing: false,

  setMode: (mode) => set({ mode }),
  setChapter: (chapter) => set({ chapter: clamp(Math.round(chapter), 0, 5) }),
  setScrollProgress: (scrollProgress) => set({ scrollProgress: clamp(scrollProgress, 0, 1) }),
  setExperienceMode: (experienceMode) => set({ experienceMode }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setLoading: (isLoading) => set({ isLoading }),
  setWebglFailed: (webglFailed) => set({ webglFailed }),
  selectStructure: (selectedStructure) => set({ selectedStructure }),
  hoverStructure: (hoveredStructure) => set({ hoveredStructure }),
  toggleExploded: () => set((state) => ({ exploded: !state.exploded })),
  toggleXray: () => set((state) => ({ xray: !state.xray })),
  toggleMicroscopic: () => set((state) => ({ microscopic: !state.microscopic })),
  toggleAmbient: () => set((state) => ({ ambientAnimation: !state.ambientAnimation })),
  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
  setAutoRotate: (autoRotate) => set({ autoRotate }),

  setAnatomyView: (viewMode) =>
    set({
      viewMode,
      exploded: viewMode === 'exploded',
      xray: viewMode === 'xray',
      microscopic: viewMode === 'microscopic',
      isolatedStructure: null,
    }),
  setDissectionState: (dissectionStage, dissectionProgress) =>
    set({
      dissectionStage,
      dissectionProgress: clamp(dissectionProgress, 0, 1),
      exploded: dissectionStage === 'FULL_EXPLODED',
    }),
  setDissectionProgress: (dissectionProgress) => set({ dissectionProgress: clamp(dissectionProgress, 0, 1) }),
  selectDissectionStructure: (dissectionSelected) => set({ dissectionSelected }),
  toggleDissectionVisibility: (id) =>
    set((state) => ({
      dissectionHidden: state.dissectionHidden.includes(id)
        ? state.dissectionHidden.filter((item) => item !== id)
        : [...state.dissectionHidden, id],
    })),
  showAllDissectionStructures: () => set({ dissectionHidden: [] }),
  toggleDissectionFreeLook: () =>
    set((state) => ({ dissectionFreeLook: !state.dissectionFreeLook })),
  toggleStructureVisibility: (id) =>
    set((state) => ({
      hiddenStructures: state.hiddenStructures.includes(id)
        ? state.hiddenStructures.filter((item) => item !== id)
        : [...state.hiddenStructures, id],
    })),
  showStructure: (id) =>
    set((state) => ({
      hiddenStructures: state.hiddenStructures.filter((item) => item !== id),
    })),
  isolateStructure: (isolatedStructure) => set({ isolatedStructure }),
  showAllStructures: () => set({ hiddenStructures: [], isolatedStructure: null }),
  requestCameraReset: () => set((state) => ({ cameraResetToken: state.cameraResetToken + 1 })),

  setPreset: (preset) => set({ preset }),
  setBrightness: (brightness) => set({ brightness: clamp(brightness, 0.4, 1) }),
  setShape: (shape) => set({ shape }),
  toggleComparing: () => set((state) => ({ comparing: !state.comparing })),
  resetAnatomy: () =>
    set({
      selectedStructure: null,
      hoveredStructure: null,
      exploded: false,
      xray: false,
      microscopic: false,
      autoRotate: false,
      viewMode: 'normal',
      dissectionStage: 'ASSEMBLED',
      dissectionProgress: 0,
      dissectionSelected: null,
      dissectionHidden: [],
      dissectionFreeLook: false,
      hiddenStructures: [],
      isolatedStructure: null,
    }),
  resetSmile: () =>
    set({
      preset: DEFAULT_SMILE.preset,
      brightness: DEFAULT_SMILE.brightness,
      shape: DEFAULT_SMILE.shape,
      comparing: false,
    }),
}));
