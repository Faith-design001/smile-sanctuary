import { Vector3 } from 'three';

export interface PartTransform {
  position: Vector3;
  rotation: Vector3;
  scale: number;
}

const IDENTITY: PartTransform = {
  position: new Vector3(0, 0, 0),
  rotation: new Vector3(0, 0, 0),
  scale: 1,
};

interface PartAnimation {
  explode: PartTransform;
  explodeStart: number;
  explodeEnd: number;
  revealStart: number;
  minOpacity: number;
  maxOpacity: number;
}

function part(
  explode: [number, number, number],
  rotate: [number, number, number],
  explodeStart: number,
  explodeEnd: number,
  revealStart: number,
  maxOpacity = 1,
  minOpacity = 0,
): PartAnimation {
  return {
    explode: {
      position: new Vector3(...explode),
      rotation: new Vector3(...rotate),
      scale: 1,
    },
    explodeStart,
    explodeEnd,
    revealStart,
    minOpacity,
    maxOpacity,
  };
}

/**
 * Original transforms are always zero. Exploded transforms are absolute offsets,
 * so every frame is derived from progress alone and scrolling never accumulates error.
 */
/** Ordered left-to-right layer stack. No scattering and no rotation drift. */
export const PART_ANIMATIONS: Record<string, PartAnimation> = {
  enamel: part([-3.1, 0, 0], [0, 0, 0], 0.1, 0.24, 0, 0.96, 1),
  'enamel-dentin-junction': part([-2.48, 0, 0], [0, 0, 0], 0.16, 0.3, 0.12, 0.9),
  dentin: part([-1.86, 0, 0], [0, 0, 0], 0.24, 0.38, 0, 0.98, 1),
  pulp: part([-1.24, 0, 0], [0, 0, 0], 0.38, 0.5, 0.35, 0.94),
  'root-canal': part([-0.62, 0, 0], [0, 0, 0], 0.54, 0.66, 0.52, 0.95),
  nerves: part([0, 0, 0], [0, 0, 0], 0.44, 0.56, 0.4),
  'blood-vessels': part([0.62, 0, 0], [0, 0, 0], 0.46, 0.58, 0.42),
  cementum: part([1.24, 0, 0], [0, 0, 0], 0.7, 0.8, 0, 0.9, 1),
  'periodontal-ligament': part([1.86, 0, 0], [0, 0, 0], 0.72, 0.82, 0.68, 0.72),
  'alveolar-bone': part([2.48, 0, 0], [0, 0, 0], 0.74, 0.86, 0.7, 0.58),
  gingiva: part([3.1, 0, 0], [0, 0, 0], 0.72, 0.82, 0.68, 0.82),
};

export function smoothstep(value: number): number {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function segmentProgress(progress: number, start: number, end: number): number {
  return smoothstep((progress - start) / (end - start));
}

export function transformForPart(id: string, progress: number): PartTransform {
  const animation = PART_ANIMATIONS[id];
  if (!animation) return IDENTITY;
  const amount = segmentProgress(progress, animation.explodeStart, animation.explodeEnd);
  return {
    position: animation.explode.position.clone().multiplyScalar(amount),
    rotation: animation.explode.rotation.clone().multiplyScalar(amount),
    scale: animation.explode.scale,
  };
}

export function opacityForPart(id: string, progress: number): number {
  const animation = PART_ANIMATIONS[id];
  if (!animation) return 1;
  const reveal = segmentProgress(progress, animation.revealStart, animation.revealStart + 0.08);
  return animation.minOpacity + (animation.maxOpacity - animation.minOpacity) * reveal;
}

interface CameraKeyframe {
  progress: number;
  position: Vector3;
  target: Vector3;
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { progress: 0, position: new Vector3(0, 0.1, 8.5), target: new Vector3(0, -0.3, 0) },
  { progress: 0.2, position: new Vector3(1.2, 0.35, 8.3), target: new Vector3(0, -0.15, 0) },
  { progress: 0.4, position: new Vector3(2.2, 0.6, 8.4), target: new Vector3(0, 0.05, 0) },
  { progress: 0.49, position: new Vector3(1.1, 0.9, 5.2), target: new Vector3(0, 0.9, 0) },
  { progress: 0.62, position: new Vector3(2.4, -0.3, 5.9), target: new Vector3(0, -1.25, 0) },
  { progress: 0.74, position: new Vector3(2.8, 0.3, 8.6), target: new Vector3(0, -0.5, 0) },
  { progress: 0.86, position: new Vector3(1.4, 0.5, 10.5), target: new Vector3(0, -0.35, 0) },
  { progress: 1, position: new Vector3(0, 0.6, 12.5), target: new Vector3(0, -0.35, 0) },
];

export function cameraForProgress(progress: number): { position: Vector3; target: Vector3 } {
  const value = Math.max(0, Math.min(1, progress));
  const upper = CAMERA_KEYFRAMES.findIndex((frame) => frame.progress >= value);
  if (upper <= 0) {
    const first = CAMERA_KEYFRAMES[0]!;
    return { position: first.position.clone(), target: first.target.clone() };
  }
  if (upper === -1) {
    const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1]!;
    return { position: last.position.clone(), target: last.target.clone() };
  }
  const from = CAMERA_KEYFRAMES[upper - 1]!;
  const to = CAMERA_KEYFRAMES[upper]!;
  const amount = segmentProgress(value, from.progress, to.progress);
  return {
    position: from.position.clone().lerp(to.position, amount),
    target: from.target.clone().lerp(to.target, amount),
  };
}

/** Shared scroll state. Written by ScrollTrigger, read inside useFrame without React renders. */
export const dissectionScroll = {
  progress: 0,
  active: false,
};
