import type { SmilePreset, SmileShape } from '../types';

export interface SmilePresetDefinition {
  id: SmilePreset;
  label: string;
  note: string;
  brightness: number;
  roughness: number;
  curve: number;
}

export const SMILE_PRESETS: SmilePresetDefinition[] = [
  {
    id: 'natural',
    label: 'Natural',
    note: 'Soft, balanced and unforced.',
    brightness: 0.72,
    roughness: 0.34,
    curve: 0,
  },
  {
    id: 'bright',
    label: 'Bright',
    note: 'A brighter illustrative finish.',
    brightness: 0.94,
    roughness: 0.2,
    curve: 0.02,
  },
  {
    id: 'refined',
    label: 'Refined',
    note: 'Slightly longer, more aligned contour.',
    brightness: 0.84,
    roughness: 0.16,
    curve: 0.06,
  },
];

export const SMILE_SHAPES: { id: SmileShape; label: string; scale: [number, number, number] }[] = [
  { id: 'soft', label: 'Soft', scale: [1, 0.94, 1] },
  { id: 'rounded', label: 'Rounded', scale: [1.04, 1, 1] },
  { id: 'defined', label: 'Defined', scale: [0.96, 1.08, 1] },
];

export const DEFAULT_SMILE = {
  preset: 'natural' as SmilePreset,
  brightness: 0.72,
  shape: 'soft' as SmileShape,
};
