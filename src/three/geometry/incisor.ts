import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  TubeGeometry,
  Vector3,
} from 'three';

export interface ToothRing {
  y: number;
  width: number;
  depth: number;
  centerX?: number;
  centerZ?: number;
  labialBoost?: number;
}

const RADIAL_SEGMENTS = 48;

function ringPoint(ring: ToothRing, angle: number): Vector3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.72);
  const sz = Math.sign(s) * Math.pow(Math.abs(s), 0.88);
  const labial = s > 0 ? 1 + (ring.labialBoost ?? 0.1) : 0.78;
  return new Vector3(
    (ring.centerX ?? 0) + ring.width * sx,
    ring.y,
    (ring.centerZ ?? 0) + ring.depth * sz * labial,
  );
}

export function createRingSolid(rings: ToothRing[], segments = RADIAL_SEGMENTS): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  rings.forEach((ring) => {
    for (let i = 0; i < segments; i += 1) {
      const point = ringPoint(ring, (i / segments) * Math.PI * 2);
      positions.push(point.x, point.y, point.z);
    }
  });

  for (let r = 0; r < rings.length - 1; r += 1) {
    for (let i = 0; i < segments; i += 1) {
      const next = (i + 1) % segments;
      const a = r * segments + i;
      const b = r * segments + next;
      const c = (r + 1) * segments + i;
      const d = (r + 1) * segments + next;
      indices.push(a, c, b, b, c, d);
    }
  }

  const bottomCenter = positions.length / 3;
  positions.push(rings[0]!.centerX ?? 0, rings[0]!.y, rings[0]!.centerZ ?? 0);
  const topRing = rings[rings.length - 1]!;
  const topCenter = positions.length / 3;
  positions.push(topRing.centerX ?? 0, topRing.y, topRing.centerZ ?? 0);

  for (let i = 0; i < segments; i += 1) {
    const next = (i + 1) % segments;
    indices.push(bottomCenter, next, i);
    const topBase = (rings.length - 1) * segments;
    indices.push(topCenter, topBase + i, topBase + next);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createRingBand(
  rings: ToothRing[],
  segments = RADIAL_SEGMENTS,
): BufferGeometry {
  return createRingSolid(rings, segments);
}

export function createCurveTube(
  points: Vector3[],
  radius: number,
  tubularSegments = 48,
  radialSegments = 8,
): BufferGeometry {
  const curve = new CatmullRomCurve3(points);
  return new TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

const crownOuter: ToothRing[] = [
  { y: 0, width: 0.46, depth: 0.34, labialBoost: 0.08 },
  { y: 0.35, width: 0.53, depth: 0.39, labialBoost: 0.1 },
  { y: 0.9, width: 0.62, depth: 0.43, labialBoost: 0.14 },
  { y: 1.5, width: 0.69, depth: 0.44, labialBoost: 0.16 },
  { y: 2.05, width: 0.73, depth: 0.4, labialBoost: 0.14 },
  { y: 2.32, width: 0.7, depth: 0.24, labialBoost: 0.1 },
  { y: 2.42, width: 0.62, depth: 0.13, labialBoost: 0.06 },
];

const crownInner: ToothRing[] = crownOuter.map((ring) => ({
  ...ring,
  width: ring.width * 0.86,
  depth: ring.depth * 0.84,
}));

const rootOuter: ToothRing[] = [
  { y: 0.04, width: 0.44, depth: 0.33 },
  { y: -0.4, width: 0.41, depth: 0.31, centerX: 0.02 },
  { y: -1.1, width: 0.34, depth: 0.26, centerX: 0.06 },
  { y: -1.9, width: 0.25, depth: 0.19, centerX: 0.09 },
  { y: -2.6, width: 0.15, depth: 0.12, centerX: 0.08 },
  { y: -3.15, width: 0.06, depth: 0.05, centerX: 0.04 },
  { y: -3.3, width: 0.025, depth: 0.022, centerX: 0.02 },
];

const rootCementum: ToothRing[] = rootOuter.map((ring, i) => ({
  ...ring,
  width: ring.width * (i === 0 ? 1.01 : 1.05),
  depth: ring.depth * (i === 0 ? 1.01 : 1.05),
}));

const dentinBody: ToothRing[] = [...crownInner.slice().reverse(), ...rootOuter];

const pulpBody: ToothRing[] = [
  { y: 1.72, width: 0.1, depth: 0.07 },
  { y: 1.28, width: 0.2, depth: 0.13 },
  { y: 0.78, width: 0.24, depth: 0.16 },
  { y: 0.18, width: 0.17, depth: 0.12 },
  { y: -0.5, width: 0.08, depth: 0.065, centerX: 0.03 },
  { y: -1.6, width: 0.06, depth: 0.05, centerX: 0.07 },
  { y: -2.7, width: 0.035, depth: 0.03, centerX: 0.055 },
  { y: -3.2, width: 0.015, depth: 0.014, centerX: 0.025 },
];

const boneSocket: ToothRing[] = rootOuter.map((ring, i) => ({
  ...ring,
  width: ring.width + (i < 2 ? 0.28 : 0.16),
  depth: ring.depth + (i < 2 ? 0.22 : 0.13),
}));

const ligamentShell: ToothRing[] = rootOuter.map((ring) => ({
  ...ring,
  width: ring.width + 0.035,
  depth: ring.depth + 0.03,
}));

const gingivaBand: ToothRing[] = [
  { y: -0.22, width: 0.56, depth: 0.46, labialBoost: 0.08 },
  { y: -0.02, width: 0.55, depth: 0.45, labialBoost: 0.08 },
  { y: 0.16, width: 0.52, depth: 0.42, labialBoost: 0.08 },
];

export const incisorGeometry = {
  enamel: createRingSolid(crownOuter),
  dentin: createRingSolid(dentinBody),
  junction: createRingBand([
    { ...crownInner[0]!, y: 0.01 },
    { ...crownInner[0]!, y: 0.09 },
  ]),
  pulp: createRingSolid(pulpBody),
  rootCanal: createCurveTube(
    [
      new Vector3(0, 0.45, 0),
      new Vector3(0.02, -0.35, 0),
      new Vector3(0.07, -1.35, 0),
      new Vector3(0.06, -2.3, 0),
      new Vector3(0.025, -3.18, 0),
    ],
    0.035,
  ),
  pulpHornMesial: createCurveTube(
    [
      new Vector3(0, 0.9, 0),
      new Vector3(-0.12, 1.24, 0.01),
      new Vector3(-0.2, 1.58, 0.02),
    ],
    0.035,
  ),
  pulpHornDistal: createCurveTube(
    [
      new Vector3(0, 0.9, 0),
      new Vector3(0.12, 1.24, 0.01),
      new Vector3(0.2, 1.58, 0.02),
    ],
    0.035,
  ),
  nerves: createCurveTube(
    [
      new Vector3(-0.02, -3.15, 0),
      new Vector3(0.05, -2.15, 0),
      new Vector3(0.02, -0.65, 0),
      new Vector3(-0.08, 0.65, 0),
      new Vector3(-0.16, 1.38, 0),
    ],
    0.016,
  ),
  arteries: createCurveTube(
    [
      new Vector3(0.03, -3.16, 0.01),
      new Vector3(0.08, -2.05, 0.01),
      new Vector3(0.06, -0.6, 0.01),
      new Vector3(0.1, 0.6, 0.01),
      new Vector3(0.16, 1.35, 0.01),
    ],
    0.012,
  ),
  veins: createCurveTube(
    [
      new Vector3(-0.02, -3.16, -0.02),
      new Vector3(-0.04, -2.05, -0.02),
      new Vector3(-0.03, -0.6, -0.02),
      new Vector3(-0.08, 0.6, -0.02),
      new Vector3(-0.14, 1.32, -0.02),
    ],
    0.014,
  ),
  cementum: createRingSolid(rootCementum),
  ligament: createRingSolid(ligamentShell),
  alveolarBone: createRingSolid(boneSocket),
  gingiva: createRingSolid(gingivaBand),
  ligamentFibers: [
    createCurveTube(
      [new Vector3(-0.48, -0.4, 0), new Vector3(-0.62, -1.1, 0), new Vector3(-0.76, -1.9, 0)],
      0.008,
      24,
    ),
    createCurveTube(
      [new Vector3(0.48, -0.4, 0), new Vector3(0.62, -1.1, 0), new Vector3(0.76, -1.9, 0)],
      0.008,
      24,
    ),
    createCurveTube(
      [new Vector3(-0.42, -0.8, 0.24), new Vector3(-0.55, -1.5, 0.3), new Vector3(-0.66, -2.2, 0.32)],
      0.008,
      24,
    ),
    createCurveTube(
      [new Vector3(0.42, -0.8, 0.24), new Vector3(0.55, -1.5, 0.3), new Vector3(0.66, -2.2, 0.32)],
      0.008,
      24,
    ),
  ],
};
