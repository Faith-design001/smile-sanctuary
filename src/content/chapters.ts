import type { Chapter } from '../types';

/**
 * Six scroll-driven chapters. Camera values are authored waypoints; the
 * CameraRig interpolates between them using scroll progress.
 */
export const CHAPTERS: Chapter[] = [
  {
    id: 'arrival',
    index: 0,
    title: 'The Arrival',
    kicker: '00 / Welcome',
    description:
      'A quiet space to begin. The journey opens like a small museum, with one idea at a time and nothing competing for attention.',
    camera: { position: [0, 3.4, 9.6], target: [0, 0.2, 0] },
  },
  {
    id: 'botanical',
    index: 1,
    title: 'The Botanical Lounge',
    kicker: '01 / Setting',
    description:
      'Soft botanical forms frame the approach. The setting is calm, cultivated and deliberately unhurried.',
    camera: { position: [4.4, 2.2, 6.4], target: [0, 0.4, 0] },
  },
  {
    id: 'tooth',
    index: 2,
    title: 'The Tooth of Light',
    kicker: '02 / Centerpiece',
    description:
      'A first molar becomes the centerpiece. Its structures are shown one by one, with clear views and plain-language notes.',
    camera: { position: [0.2, 1.6, 5.2], target: [0, 0.7, 0] },
  },
  {
    id: 'comfort',
    index: 3,
    title: 'The Comfort Studio',
    kicker: '03 / Care',
    description:
      'Light, proportion and material shape a gentler way to look at dental care: clear, calm and easy to follow.',
    camera: { position: [-3.8, 1.9, 5.8], target: [0, 0.4, 0] },
  },
  {
    id: 'atelier',
    index: 4,
    title: 'The Smile Atelier',
    kicker: '04 / Design',
    description:
      'A sample smile becomes a simple canvas. Compare presets, adjust brightness and explore shape without clinical promises.',
    camera: { position: [0, 1.3, 4.4], target: [0, 0.5, 0] },
  },
  {
    id: 'confidence',
    index: 5,
    title: 'The Confidence Garden',
    kicker: '05 / Departure',
    description:
      'The journey ends where it began: with the smile as part of a wider composition, and the learner back at the center.',
    camera: { position: [0, 2.8, 8.4], target: [0, 0.4, 0] },
  },
];

export const getChapter = (index: number): Chapter =>
  CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, index))];
