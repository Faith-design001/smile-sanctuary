export interface DissectionStructure {
  id: string;
  name: string;
  layer: number;
  description: string;
  function: string;
  location: string;
  relationship: string;
}

export interface DissectionStage {
  id: string;
  progress: [number, number];
  index: string;
  title: string;
  subtitle: string;
  structures: string[];
}

export const DISSECTION_STRUCTURES: DissectionStructure[] = [
  {
    id: 'enamel',
    name: 'Enamel',
    layer: 1,
    description: 'Hard outer layer of the crown.',
    function: 'Protects the crown as you bite and chew.',
    location: 'Covers the crown and stops near the gum line.',
    relationship: 'Sits over the dentin and meets the gum at the neck of the tooth.',
  },
  {
    id: 'dentin',
    name: 'Dentin',
    layer: 2,
    description: 'Ivory-colored tissue that makes up most of the tooth.',
    function: 'Gives the crown and root their shape and strength.',
    location: 'Under the enamel and around the pulp.',
    relationship: 'Surrounds the pulp; cementum covers it over the root.',
  },
  {
    id: 'enamel-dentin-junction',
    name: 'Enamel–dentin junction',
    layer: 3,
    description: 'The boundary between enamel and dentin.',
    function: 'Shows where the two crown tissues meet.',
    location: 'Follows the inside contour of the crown.',
    relationship: 'Separates the outer enamel from the dentin beneath it.',
  },
  {
    id: 'pulp',
    name: 'Dental pulp',
    layer: 4,
    description: 'Soft tissue in the center of the tooth.',
    function: 'Holds the tooth’s nerves and blood vessels.',
    location: 'In the crown, continuing into the root canal.',
    relationship: 'Surrounded by dentin and linked to the root tip by the canal.',
  },
  {
    id: 'root-canal',
    name: 'Root canal',
    layer: 5,
    description: 'The channel that runs down the root.',
    function: 'Carries nerves and blood vessels through the root.',
    location: 'From the pulp chamber toward the root tip.',
    relationship: 'Connects the pulp chamber with the opening at the root tip.',
  },
  {
    id: 'nerves',
    name: 'Nerve bundles',
    layer: 6,
    description: 'Thin nerve pathways inside the pulp.',
    function: 'Show the nerve route through the tooth.',
    location: 'In the pulp chamber and root canal.',
    relationship: 'Run beside blood vessels toward the root tip.',
  },
  {
    id: 'blood-vessels',
    name: 'Blood vessels',
    layer: 7,
    description: 'Small vessels inside the pulp.',
    function: 'Show the blood vessel route through the tooth.',
    location: 'Enter near the root tip and extend into the pulp.',
    relationship: 'Run beside the nerves inside the canal.',
  },
  {
    id: 'cementum',
    name: 'Cementum',
    layer: 8,
    description: 'Thin covering on the outside of the root.',
    function: 'Gives support fibers a place to attach.',
    location: 'Covers the root, not the enamel crown.',
    relationship: 'Sits outside root dentin, under the ligament.',
  },
  {
    id: 'periodontal-ligament',
    name: 'Periodontal ligament',
    layer: 9,
    description: 'Fibrous tissue that holds the root in place.',
    function: 'Shows how the root attaches to surrounding bone.',
    location: 'Between the cementum and the bone.',
    relationship: 'Connects the root surface to the bone around it.',
  },
  {
    id: 'alveolar-bone',
    name: 'Alveolar bone',
    layer: 10,
    description: 'Bone that forms the tooth socket.',
    function: 'Holds and supports the root.',
    location: 'Around the ligament, beside the root.',
    relationship: 'Keeps the root in the jaw through the ligament.',
  },
  {
    id: 'gingiva',
    name: 'Gum (gingiva)',
    layer: 11,
    description: 'The gum margin beside the tooth.',
    function: 'Shows where the tooth meets the gum.',
    location: 'Around the neck of the crown.',
    relationship: 'Sits where the crown meets the root surface.',
  },
];

export const DISSECTION_STAGES: DissectionStage[] = [
  {
    id: 'complete-smile',
    progress: [0, 0.1],
    index: '00',
    title: 'The whole tooth',
    subtitle: 'Start with the first molar as it appears in the mouth.',
    structures: [],
  },
  {
    id: 'enamel',
    progress: [0.1, 0.25],
    index: '01',
    title: 'Enamel',
    subtitle: 'The hard outer layer of the crown.',
    structures: ['enamel', 'enamel-dentin-junction'],
  },
  {
    id: 'dentin',
    progress: [0.25, 0.4],
    index: '02',
    title: 'Dentin',
    subtitle: 'The ivory tissue under the enamel.',
    structures: ['dentin'],
  },
  {
    id: 'pulp',
    progress: [0.4, 0.55],
    index: '03',
    title: 'Dental pulp',
    subtitle: 'Soft tissue with nerves and blood vessels.',
    structures: ['pulp', 'nerves', 'blood-vessels'],
  },
  {
    id: 'root-canal',
    progress: [0.55, 0.7],
    index: '04',
    title: 'Root canal',
    subtitle: 'The channel from the pulp chamber to the root tip.',
    structures: ['root-canal', 'nerves', 'blood-vessels'],
  },
  {
    id: 'supporting',
    progress: [0.7, 0.85],
    index: '05',
    title: 'Supporting tissues',
    subtitle: 'Cementum, ligament, gum and bone around the root.',
    structures: ['cementum', 'periodontal-ligament', 'alveolar-bone', 'gingiva'],
  },
  {
    id: 'exploded',
    progress: [0.85, 1],
    index: '06',
    title: 'All layers',
    subtitle: 'Enamel through pulp, root and supporting tissues.',
    structures: DISSECTION_STRUCTURES.map((structure) => structure.id),
  },
];

export function structureById(id: string): DissectionStructure | undefined {
  return DISSECTION_STRUCTURES.find((structure) => structure.id === id);
}

export function stageForProgress(progress: number): DissectionStage {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    DISSECTION_STAGES.find(
      (stage) => clamped >= stage.progress[0] && clamped < stage.progress[1],
    ) ?? DISSECTION_STAGES[DISSECTION_STAGES.length - 1]!
  );
}
