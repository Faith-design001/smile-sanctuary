import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  LatheGeometry,
  MeshBasicMaterial,
  Vector2,
  Vector3,
} from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

/**
 * Procedural anatomy geometry for a permanent maxillary first molar.
 * These are educational surfaces, not a validated clinical asset. Every
 * structure is generated separately so it can be selected, isolated and
 * transformed without merging the model into one mesh.
 */

export interface CuspDefinition {
  id: 'MB' | 'DB' | 'ML' | 'DL';
  name: string;
  position: [number, number];
  height: number;
  prominence: number;
}

/**
 * Buccal is +z, lingual is −z, mesial is −x, distal is +x.
 * The mesiolingual cusp is usually the largest; the distolingual cusp is
 * commonly the smallest and is absent in some teeth.
 */
export const CUSPS: CuspDefinition[] = [
  { id: 'MB', name: 'Mesiobuccal', position: [-0.47, 0.35], height: 1.78, prominence: 0.46 },
  { id: 'DB', name: 'Distobuccal', position: [0.5, 0.32], height: 1.64, prominence: 0.36 },
  { id: 'ML', name: 'Mesiolingual', position: [-0.48, -0.38], height: 1.88, prominence: 0.52 },
  { id: 'DL', name: 'Distolingual', position: [0.46, -0.42], height: 1.5, prominence: 0.27 },
];

export interface RootDefinition {
  key: 'Mesiobuccal' | 'Distobuccal' | 'Palatal';
  short: 'MB' | 'DB' | 'P';
  curve: CatmullRomCurve3;
  canalCurves: CatmullRomCurve3[];
  radius: number;
  flatten: number;
  apex: Vector3;
}

const curveFrom = (points: [number, number, number][]) =>
  new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));

export const ROOTS: RootDefinition[] = [
  {
    key: 'Mesiobuccal',
    short: 'MB',
    curve: curveFrom([
      [-0.36, 0.72, 0.24],
      [-0.46, 0.05, 0.31],
      [-0.55, -0.9, 0.36],
      [-0.59, -1.68, 0.33],
      [-0.56, -2.16, 0.25],
    ]),
    // Two canals are common in the mesiobuccal root; the second is often fine.
    canalCurves: [
      curveFrom([
        [-0.35, 0.95, 0.2],
        [-0.44, 0.2, 0.27],
        [-0.52, -0.85, 0.3],
        [-0.56, -1.7, 0.28],
        [-0.55, -2.1, 0.22],
      ]),
      curveFrom([
        [-0.18, 0.93, 0.12],
        [-0.28, 0.18, 0.18],
        [-0.38, -0.8, 0.2],
        [-0.46, -1.62, 0.18],
        [-0.48, -1.94, 0.15],
      ]),
    ],
    radius: 0.31,
    flatten: 0.82,
    apex: new Vector3(-0.56, -2.16, 0.25),
  },
  {
    key: 'Distobuccal',
    short: 'DB',
    curve: curveFrom([
      [0.36, 0.72, 0.2],
      [0.48, 0.02, 0.28],
      [0.56, -0.8, 0.32],
      [0.6, -1.5, 0.29],
      [0.58, -1.98, 0.22],
    ]),
    canalCurves: [
      curveFrom([
        [0.35, 0.95, 0.17],
        [0.46, 0.18, 0.24],
        [0.54, -0.78, 0.28],
        [0.58, -1.48, 0.26],
        [0.57, -1.92, 0.2],
      ]),
    ],
    radius: 0.27,
    flatten: 0.86,
    apex: new Vector3(0.58, -1.98, 0.22),
  },
  {
    key: 'Palatal',
    short: 'P',
    curve: curveFrom([
      [0, 0.7, -0.3],
      [0.02, -0.1, -0.42],
      [0.04, -1.1, -0.52],
      [0.02, -1.9, -0.54],
      [0, -2.42, -0.48],
    ]),
    canalCurves: [
      curveFrom([
        [0, 0.95, -0.26],
        [0.01, 0.1, -0.38],
        [0.03, -1.08, -0.48],
        [0.01, -1.9, -0.5],
        [0, -2.36, -0.45],
      ]),
    ],
    radius: 0.36,
    flatten: 0.94,
    apex: new Vector3(0, -2.42, -0.48),
  },
];

export interface CrownProfile {
  scaleX: number;
  scaleZ: number;
  cuspScale: number;
  baseY: number;
  cervicalY: number;
  grooveDepth: number;
}

export const ENAMEL_PROFILE: CrownProfile = {
  scaleX: 1,
  scaleZ: 1,
  cuspScale: 1,
  baseY: 0,
  cervicalY: 0.62,
  grooveDepth: 1,
};

export const DENTIN_PROFILE: CrownProfile = {
  scaleX: 0.87,
  scaleZ: 0.86,
  cuspScale: 0.78,
  baseY: -0.02,
  cervicalY: 0.58,
  grooveDepth: 0.45,
};

export const EDJ_PROFILE: CrownProfile = {
  scaleX: 0.92,
  scaleZ: 0.91,
  cuspScale: 0.88,
  baseY: -0.01,
  cervicalY: 0.6,
  grooveDepth: 0.65,
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

function occlusalHeight(x: number, z: number, profile: CrownProfile) {
  let height = 1.27;

  CUSPS.forEach((cusp) => {
    const dx = (x - cusp.position[0] * profile.scaleX) / (0.34 * profile.scaleX);
    const dz = (z - cusp.position[1] * profile.scaleZ) / (0.29 * profile.scaleZ);
    height += cusp.prominence * profile.cuspScale * Math.exp(-(dx * dx + dz * dz) * 1.35);
  });

  // Central fossa and the three principal developmental grooves.
  const fossa = Math.exp(-((x / 0.17) ** 2 + (z / 0.14) ** 2));
  height -= 0.2 * profile.grooveDepth * fossa;

  const central = Math.exp(-((z / 0.075) ** 2)) * clamp01(1 - Math.abs(x) / 0.72);
  height -= 0.11 * profile.grooveDepth * central;

  const buccal = Math.exp(-(((x - 0.02) / 0.055) ** 2)) * clamp01(z / 0.34);
  height -= 0.07 * profile.grooveDepth * buccal;

  const lingual = Math.exp(-(((x + 0.01) / 0.06) ** 2)) * clamp01(-z / 0.38);
  height -= 0.06 * profile.grooveDepth * lingual;

  return profile.baseY + 1.27 + (height - 1.27);
}

function ringBand(
  innerX: number,
  innerZ: number,
  outerX: number,
  outerZ: number,
  innerY: (angle: number) => number,
  outerY: (angle: number) => number,
  segments = 72,
): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    positions.push(Math.cos(angle) * innerX, innerY(angle), Math.sin(angle) * innerZ);
    positions.push(Math.cos(angle) * outerX, outerY(angle), Math.sin(angle) * outerZ);
  }

  for (let i = 0; i < segments; i += 1) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const gingivalScallop = (angle: number) =>
  0.035 + 0.045 * Math.max(0, Math.sin(angle * 2 + 0.6));

export function createGingivaGeometry(kind: 'margin' | 'attached' | 'sulcus'): BufferGeometry {
  if (kind === 'margin') {
    return ringBand(0.79, 0.56, 0.88, 0.64, (a) => 0.62 + gingivalScallop(a), (a) => 0.6 + gingivalScallop(a));
  }
  if (kind === 'sulcus') {
    return ringBand(0.77, 0.54, 0.8, 0.57, () => 0.53, (a) => 0.6 + gingivalScallop(a));
  }
  return ringBand(0.87, 0.63, 1.22, 0.94, (a) => 0.6 + gingivalScallop(a), () => 0.34);
}

/** Cortical socket shell with an open coronal entrance. */
export function createBoneSocketGeometry(): BufferGeometry {
  const points = [
    new Vector2(1.16, 0.48),
    new Vector2(1.2, 0.16),
    new Vector2(1.06, -0.5),
    new Vector2(0.82, -1.35),
    new Vector2(0.48, -2.05),
    new Vector2(0.12, -2.52),
    new Vector2(0.03, -2.58),
  ];
  return new LatheGeometry(points, 56);
}

/** Deterministic trabecular struts inside the cortical socket. */
export function createTrabecularGeometry(): BufferGeometry {
  const positions: number[] = [];
  for (let ring = 0; ring < 7; ring += 1) {
    const y = -0.2 - ring * 0.32;
    const radius = 0.92 - ring * 0.1;
    const count = 12 + ring * 2;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + ring * 0.27;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.8;
      positions.push(x, y, z);
      positions.push(x * 0.36, y - 0.24 - (i % 3) * 0.05, z * 0.36);
      if (i % 2 === 0) {
        positions.push(x, y, z);
        const nextAngle = ((i + 1) / count) * Math.PI * 2 + ring * 0.27;
        positions.push(Math.cos(nextAngle) * radius, y + 0.03, Math.sin(nextAngle) * radius * 0.8);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return geometry;
}

/** Radial PDL fibre segments following each root surface. */
export function createPDLGeometry(roots: RootDefinition[]): BufferGeometry {
  const positions: number[] = [];
  roots.forEach((root) => {
    const frames = root.curve.computeFrenetFrames(12, false);
    for (let level = 0; level < 12; level += 1) {
      const t = 0.12 + (level / 12) * 0.78;
      const center = root.curve.getPointAt(t);
      const radius = root.radius * Math.pow(1 - t, 0.72) * 0.9 + 0.1;
      const normal = frames.normals[level];
      const binormal = frames.binormals[level];
      for (let i = 0; i < 14; i += 1) {
        const angle = (i / 14) * Math.PI * 2 + level * 0.19;
        const dx = Math.cos(angle) * root.flatten;
        const dz = Math.sin(angle);
        const inner = new Vector3(
          center.x + normal.x * dx * radius + binormal.x * dz * radius,
          center.y + normal.y * dx * radius + binormal.y * dz * radius,
          center.z + normal.z * dx * radius + binormal.z * dz * radius,
        );
        const outerRadius = radius + 0.18;
        positions.push(inner.x, inner.y, inner.z);
        positions.push(
          center.x + normal.x * dx * outerRadius + binormal.x * dz * outerRadius,
          center.y + normal.y * dx * outerRadius + binormal.y * dz * outerRadius + 0.06,
          center.z + normal.z * dx * outerRadius + binormal.z * dz * outerRadius,
        );
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  return geometry;
}

export function canalCurveName(root: RootDefinition, index: number) {
  if (root.short === 'MB') return index === 0 ? 'MB1' : 'MB2';
  return root.short;
}

/* ------------------------------------------------------------------------- *
 * Implicit anatomical surfaces
 *
 * The older parametric crown was a height field with a straight cervical
 * wall, and the roots were simple swept tubes. These fields produce closed,
 * organically joined surfaces: a four-cusped occlusal table, a constricted
 * cervical contour, three tapered roots and soft-tissue pulp morphology.
 * All fields are sampled in the same millimetre-like model space so enamel,
 * dentin, cementum, EDJ and pulp remain aligned at rest and in explosion.
 * ------------------------------------------------------------------------- */

export interface ImplicitOptions {
  resolution?: number;
  maxPolyCount?: number;
  scale?: [number, number, number];
  offset?: [number, number, number];
  isolation?: number;
}

type Field = (x: number, y: number, z: number) => number;

const smooth01 = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

const smoothMax = (a: number, b: number, k = 0.08) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
};

interface TubeSample {
  points: Array<[number, number, number]>;
  radii: number[];
}

function sampleTube(
  curve: CatmullRomCurve3,
  steps: number,
  radiusAt: (t: number) => number,
): TubeSample {
  return {
    points: Array.from({ length: steps + 1 }, (_, index) => {
      const point = curve.getPointAt(index / steps);
      return [point.x, point.y, point.z] as [number, number, number];
    }),
    radii: Array.from({ length: steps + 1 }, (_, index) => radiusAt(index / steps)),
  };
}

const ROOT_SAMPLES = ROOTS.map((root) =>
  sampleTube(root.curve, 32, (t) => {
    const taper = 0.14 + 0.86 * Math.pow(1 - t, 0.72);
    const cervicalFlare = 1 + 0.18 * Math.exp(-((t / 0.12) ** 2));
    return root.radius * taper * cervicalFlare;
  }),
);

const HORN_CURVES = CUSPS.map((cusp) =>
  new CatmullRomCurve3([
    new Vector3(0, 1.02, -0.01),
    new Vector3(cusp.position[0] * 0.34, 1.22, cusp.position[1] * 0.28),
    new Vector3(cusp.position[0] * 0.62, 1.38 + cusp.prominence * 0.22, cusp.position[1] * 0.55),
    new Vector3(cusp.position[0] * 0.76, 1.52 + cusp.prominence * 0.3, cusp.position[1] * 0.68),
  ]),
);

const HORN_SAMPLES = HORN_CURVES.map((curve, index) =>
  sampleTube(curve, 14, (t) => {
    const prominence = CUSPS[index].prominence;
    return (0.105 + prominence * 0.035) * (1 - 0.78 * Math.pow(t, 1.4));
  }),
);

function tubeField(
  x: number,
  y: number,
  z: number,
  sample: TubeSample,
  feather = 0.05,
  radiusScale = 1,
) {
  let best = -1;
  for (let index = 0; index < sample.points.length - 1; index += 1) {
    const ax = sample.points[index][0];
    const ay = sample.points[index][1];
    const az = sample.points[index][2];
    const bx = sample.points[index + 1][0];
    const by = sample.points[index + 1][1];
    const bz = sample.points[index + 1][2];
    const abx = bx - ax;
    const aby = by - ay;
    const abz = bz - az;
    const lengthSq = abx * abx + aby * aby + abz * abz || 1;
    const t = Math.min(
      1,
      Math.max(0, ((x - ax) * abx + (y - ay) * aby + (z - az) * abz) / lengthSq),
    );
    const dx = x - (ax + abx * t);
    const dy = y - (ay + aby * t);
    const dz = z - (az + abz * t);
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const radius =
      (sample.radii[index] + (sample.radii[index + 1] - sample.radii[index]) * t) * radiusScale;
    best = Math.max(best, smooth01((radius - distance) / feather));
  }
  return best;
}

function crownImplicitField(x: number, y: number, z: number, profile: CrownProfile) {
  const s = clamp01((y - 0.42) / 1.5);
  const shoulder = Math.sin(Math.PI * s);
  const rx = 0.86 * profile.scaleX * (1 - 0.16 * s + 0.06 * shoulder);
  const rz = 0.62 * profile.scaleZ * (1 - 0.14 * s + 0.05 * shoulder);
  const radial = Math.sqrt((x / rx) ** 2 + (z / rz) ** 2);
  const occlusal = occlusalHeight(x, z, profile);

  const side = smooth01((1.02 - radial) / 0.06);
  const top = smooth01((occlusal - y) / 0.055);
  const cervical = smooth01((y - 0.42) / 0.07);
  return Math.min(side, top, cervical);
}

function rootsImplicitField(x: number, y: number, z: number, radiusScale = 1) {
  let roots = -1;
  ROOT_SAMPLES.forEach((sample) => {
    roots = Math.max(roots, tubeField(x, y, z, sample, 0.055, radiusScale));
  });
  return roots;
}

function ellipsoidField(
  x: number,
  y: number,
  z: number,
  center: [number, number, number],
  radii: [number, number, number],
  feather = 0.08,
) {
  const q = Math.sqrt(
    ((x - center[0]) / radii[0]) ** 2 +
      ((y - center[1]) / radii[1]) ** 2 +
      ((z - center[2]) / radii[2]) ** 2,
  );
  return smooth01((1 - q) / feather);
}

export function enamelImplicitField(x: number, y: number, z: number) {
  return crownImplicitField(x, y, z, ENAMEL_PROFILE);
}

export function edjImplicitField(x: number, y: number, z: number) {
  return crownImplicitField(x, y, z, EDJ_PROFILE);
}

export function dentinCrownImplicitField(x: number, y: number, z: number) {
  return crownImplicitField(x, y, z, DENTIN_PROFILE);
}

export function dentinImplicitField(x: number, y: number, z: number) {
  return smoothMax(
    crownImplicitField(x, y, z, DENTIN_PROFILE),
    rootsImplicitField(x, y, z, 0.86),
    0.12,
  );
}

export function cementumImplicitField(x: number, y: number, z: number) {
  return rootsImplicitField(x, y, z, 1);
}

/** Single-root fields keep each of the three roots independently addressable. */
export function rootCementumImplicitField(index: number) {
  const sample = ROOT_SAMPLES[index];
  return (x: number, y: number, z: number) => tubeField(x, y, z, sample, 0.055);
}

export function rootDentinImplicitField(index: number) {
  const sample = ROOT_SAMPLES[index];
  return (x: number, y: number, z: number) => tubeField(x, y, z, sample, 0.055, 0.86);
}

export function pulpChamberImplicitField(x: number, y: number, z: number) {
  return ellipsoidField(x, y, z, [0, 1.01, -0.01], [0.35, 0.33, 0.29]);
}

export function pulpHornsImplicitField(x: number, y: number, z: number) {
  let horns = -1;
  HORN_SAMPLES.forEach((sample) => {
    horns = Math.max(horns, tubeField(x, y, z, sample, 0.045));
  });
  return horns;
}

export function pulpTissueImplicitField(x: number, y: number, z: number) {
  return smoothMax(
    ellipsoidField(x, y, z, [0, 1.01, -0.01], [0.31, 0.29, 0.25]),
    pulpHornsImplicitField(x, y, z),
    0.1,
  );
}

/**
 * Closed surface from an implicit field. The returned geometry is in model
 * space; the marching grid itself works in the normalised [-1, 1] cube.
 */
export function createImplicitGeometry(field: Field, options: ImplicitOptions = {}) {
  const resolution = options.resolution ?? 64;
  const scale = options.scale ?? [1.05, 2.35, 0.78];
  const offset = options.offset ?? [0, -0.25, 0];
  const marching = new MarchingCubes(
    resolution,
    new MeshBasicMaterial(),
    false,
    false,
    options.maxPolyCount ?? 60000,
  );
  marching.isolation = options.isolation ?? 0.5;
  marching.reset();

  for (let z = 0; z < resolution; z += 1) {
    const fz = (z - marching.halfsize) / marching.halfsize;
    for (let y = 0; y < resolution; y += 1) {
      const fy = (y - marching.halfsize) / marching.halfsize;
      for (let x = 0; x < resolution; x += 1) {
        const fx = (x - marching.halfsize) / marching.halfsize;
        marching.setCell(
          x,
          y,
          z,
          field(
            fx * scale[0] + offset[0],
            fy * scale[1] + offset[1],
            fz * scale[2] + offset[2],
          ),
        );
      }
    }
  }

  marching.update();

  const vertexCount = marching.count;
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(marching.positionArray.slice(0, vertexCount * 3), 3),
  );
  geometry.setAttribute(
    'normal',
    new Float32BufferAttribute(marching.normalArray.slice(0, vertexCount * 3), 3),
  );
  geometry.scale(scale[0], scale[1], scale[2]);
  geometry.translate(offset[0], offset[1], offset[2]);
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}
