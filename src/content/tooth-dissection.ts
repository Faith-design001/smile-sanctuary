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
    description: 'The highly mineralised outer covering of the crown.',
    function: 'Protects the crown during everyday use.',
    location: 'Covers the crown only, ending near the cervical contour.',
    relationship: 'Sits over the dentin and meets the gingiva at the cervical margin.',
  },
  {
    id: 'dentin',
    name: 'Dentin',
    layer: 2,
    description: 'The warm ivory tissue that forms most of the tooth body.',
    function: 'Gives the crown and root their bulk and shape.',
    location: 'Beneath the enamel and around the pulp chamber.',
    relationship: 'Surrounds the pulp and is covered by cementum over the root.',
  },
  {
    id: 'enamel-dentin-junction',
    name: 'Enamel–dentin junction',
    layer: 3,
    description: 'The natural boundary between enamel and dentin.',
    function: 'Marks where the two crown tissues meet.',
    location: 'Follows the internal contour of the crown.',
    relationship: 'Separates the outer enamel shell from the dentin beneath it.',
  },
  {
    id: 'pulp',
    name: 'Dental pulp',
    layer: 4,
    description: 'The soft central tissue, including the chamber and pulp horns.',
    function: 'Holds the tooth’s internal nerves and blood vessels.',
    location: 'Centred in the crown and continuous with the root canal.',
    relationship: 'Enclosed by dentin and connected to the apical region by the canal.',
  },
  {
    id: 'root-canal',
    name: 'Root canal',
    layer: 5,
    description: 'The internal canal space running through the root.',
    function: 'Carries the pulp’s nerve and vessel structures.',
    location: 'From the pulp chamber toward the root apex.',
    relationship: 'Connects the chamber with the apical foramen.',
  },
  {
    id: 'nerves',
    name: 'Nerve bundles',
    layer: 6,
    description: 'Fine nerve structures positioned within the pulp space.',
    function: 'Represent the nerve pathway inside the tooth.',
    location: 'Within the pulp chamber and root canal.',
    relationship: 'Travel alongside blood vessels through the apical region.',
  },
  {
    id: 'blood-vessels',
    name: 'Blood vessels',
    layer: 7,
    description: 'Red and blue branching vessels within the pulp.',
    function: 'Represent the internal vascular pathway.',
    location: 'Enter near the apex and extend into the pulp.',
    relationship: 'Run beside the nerve bundles inside the canal space.',
  },
  {
    id: 'cementum',
    name: 'Cementum',
    layer: 8,
    description: 'A thin covering over the external root surface.',
    function: 'Provides a surface for supporting fibres to attach.',
    location: 'Covers the root, not the enamel crown.',
    relationship: 'Sits outside the root dentin and beneath the periodontal ligament.',
  },
  {
    id: 'periodontal-ligament',
    name: 'Periodontal ligament',
    layer: 9,
    description: 'Fibrous tissue surrounding the root.',
    function: 'Shows the relationship between the root and its supporting bone.',
    location: 'Between the cementum and the alveolar bone.',
    relationship: 'Connects the root surface to the surrounding bone.',
  },
  {
    id: 'alveolar-bone',
    name: 'Alveolar bone',
    layer: 10,
    description: 'The bone that surrounds and supports the root.',
    function: 'Forms the socket around the tooth.',
    location: 'Around the periodontal ligament.',
    relationship: 'Holds the root within the jaw through the supporting fibres.',
  },
  {
    id: 'gingiva',
    name: 'Gingiva',
    layer: 11,
    description: 'The gingival margin and the small sulcus beside the tooth.',
    function: 'Shows where the tooth meets the surrounding tissue.',
    location: 'Around the cervical region of the crown.',
    relationship: 'Sits at the boundary between the crown and the root surface.',
  },
];

export const DISSECTION_STAGES: DissectionStage[] = [
  {
    id: 'complete-smile',
    progress: [0, 0.1],
    index: '00',
    title: 'Beyond the Surface',
    subtitle: 'Discover the remarkable anatomy behind every smile.',
    structures: [],
  },
  {
    id: 'enamel',
    progress: [0.1, 0.25],
    index: '01',
    title: 'Enamel',
    subtitle: 'The highly mineralised outer covering of the crown.',
    structures: ['enamel', 'enamel-dentin-junction'],
  },
  {
    id: 'dentin',
    progress: [0.25, 0.4],
    index: '02',
    title: 'Dentin',
    subtitle: 'The ivory structure beneath the enamel, surrounding the pulp.',
    structures: ['dentin'],
  },
  {
    id: 'pulp',
    progress: [0.4, 0.55],
    index: '03',
    title: 'Dental pulp',
    subtitle: 'The central soft tissue, with nerves and blood vessels.',
    structures: ['pulp', 'nerves', 'blood-vessels'],
  },
  {
    id: 'root-canal',
    progress: [0.55, 0.7],
    index: '04',
    title: 'Root canal system',
    subtitle: 'The internal pathway from the pulp chamber to the root apex.',
    structures: ['root-canal', 'nerves', 'blood-vessels'],
  },
  {
    id: 'supporting',
    progress: [0.7, 0.85],
    index: '05',
    title: 'The supporting structures',
    subtitle: 'Cementum, ligament, gingiva and bone around the root.',
    structures: ['cementum', 'periodontal-ligament', 'alveolar-bone', 'gingiva'],
  },
  {
    id: 'exploded',
    progress: [0.85, 1],
    index: '06',
    title: 'Complete anatomical view',
    subtitle: 'External enamel through dentin and pulp to the root and supporting tissues.',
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
