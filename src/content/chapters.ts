import type { Chapter } from '../types';

/**
 * Six scroll-driven chapters. Camera values are authored waypoints; the
 * CameraRig interpolates between them using scroll progress.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'arrival',
    index: 0,
    title: 'Arrival',
    kicker: '00 / Start',
    description: 'Start here. Scroll through six short chapters, one idea at a time.',
    camera: { position: [0, 3.4, 9.6], target: [0, 0.2, 0] },
  },
  {
    id: 'botanical',
    index: 1,
    title: 'Botanical lounge',
    kicker: '01 / Setting',
    description: 'Plants frame the opening scene. The calm setting keeps the anatomy easy to follow.',
    camera: { position: [4.4, 2.2, 6.4], target: [0, 0.4, 0] },
  },
  {
    id: 'tooth',
    index: 2,
    title: 'First molar',
    kicker: '02 / Model',
    description: 'Study a first molar one structure at a time. Open the anatomy lab for all 12 structures.',
    camera: { position: [0.2, 1.6, 5.2], target: [0, 0.7, 0] },
  },
  {
    id: 'comfort',
    index: 3,
    title: 'Smile atelier',
    kicker: '03 / Design',
    description: 'Try a sample smile. Compare three presets, change brightness and shape, then review your choices.',
    camera: { position: [-3.8, 1.9, 5.8], target: [0, 0.4, 0] },
  },
  {
    id: 'atelier',
    index: 4,
    title: 'Open the layers',
    kicker: '04 / Layers',
    description: 'Scroll down to open the tooth layers. Select a layer to read a short note.',
    camera: { position: [0, 1.3, 4.4], target: [0, 0.5, 0] },
  },
  {
    id: 'confidence',
    index: 5,
    title: 'Finished view',
    kicker: '05 / Finish',
    description: 'All layers are open. Scroll up to close them, or restart the journey.',
    camera: { position: [0, 2.8, 8.4], target: [0, 0.4, 0] },
  },
];

export const getChapter = (index: number): Chapter =>
  CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, index))];
