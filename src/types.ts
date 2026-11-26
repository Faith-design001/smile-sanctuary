export type ChapterId =
  | 'arrival'
  | 'botanical'
  | 'tooth'
  | 'comfort'
  | 'atelier'
  | 'confidence';

export interface Chapter {
  id: ChapterId;
  index: number;
  title: string;
  kicker: string;
  description: string;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
}

export type AnatomyLayer =
  | 'crown'
  | 'pulp'
  | 'root'
  | 'neural'
  | 'vascular'
  | 'support'
  | 'soft'
  | 'skeletal'
  | 'detail';

export type MicroscopicTarget = 'enamel' | 'dentinal' | 'pulp' | 'ligament';

export type AnatomyViewMode = 'normal' | 'exploded' | 'cutaway' | 'xray' | 'microscopic';

export type DissectionStage =
  | 'ASSEMBLED'
  | 'ENAMEL_REVEAL'
  | 'CROWN_DISSECTION'
  | 'PULP_REVEAL'
  | 'ROOT_DISSECTION'
  | 'PERIODONTAL_REVEAL'
  | 'FULL_EXPLODED'
  | 'REASSEMBLING'
  | 'XRAY'
  | 'MICROSCOPIC';

export interface AnatomyDefinition {
  id: string;
  name: string;
  scientificName?: string;
  description: string;
  function: string;
  location: string;
  relationships: string;
  variation?: string;
  meshNames: string[];
  color: string;
  cameraTarget: [number, number, number];
  explodedTransform: {
    position: [number, number, number];
    rotation: [number, number, number];
  };
  layer: AnatomyLayer;
  microscopicAsset?: MicroscopicTarget;
}

export type SmilePreset = 'natural' | 'bright' | 'refined';
export type SmileShape = 'soft' | 'rounded' | 'defined';
