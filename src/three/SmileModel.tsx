import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Color } from 'three';
import { DEFAULT_SMILE, SMILE_PRESETS, SMILE_SHAPES } from '../content/smile';
import { useExperienceStore } from '../state/store';

interface SmileModelProps {
  variant?: 'current' | 'original';
  position?: [number, number, number];
  scale?: number;
}

const TOOTH_COUNT = 10;

export function SmileModel({
  variant = 'current',
  position = [0, 0, 0],
  scale = 1,
}: SmileModelProps) {
  const preset = useExperienceStore((state) => state.preset);
  const brightness = useExperienceStore((state) => state.brightness);
  const shape = useExperienceStore((state) => state.shape);

  const config = variant === 'original' ? DEFAULT_SMILE : { preset, brightness, shape };
  const presetDefinition =
    SMILE_PRESETS.find((item) => item.id === config.preset) ?? SMILE_PRESETS[0];
  const shapeDefinition = SMILE_SHAPES.find((item) => item.id === config.shape) ?? SMILE_SHAPES[0];
  const effectiveBrightness =
    variant === 'original' ? config.brightness : brightness;

  const toothColor = useMemo(
    () =>
      new Color('#ded8ce')
        .lerp(new Color('#ffffff'), Math.max(0, effectiveBrightness - 0.5) * 1.1)
        .getStyle(),
    [effectiveBrightness],
  );

  const teeth = useMemo(
    () =>
      Array.from({ length: TOOTH_COUNT }).map((_, index) => {
        const t = index / (TOOTH_COUNT - 1);
        const angle = (t - 0.5) * 2.3;
        const isCentral = index === 4 || index === 5;
        return {
          x: Math.sin(angle) * 1.52,
          y: presetDefinition.curve * (1 - Math.cos(angle)) * 2 + (isCentral ? 0.04 : 0),
          z: Math.cos(angle) * 0.9 - 0.72,
          rotationY: -angle * 0.65,
          width: isCentral ? 0.36 : 0.31,
          height: isCentral ? 0.64 : 0.56,
        };
      }),
    [presetDefinition.curve],
  );

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, -0.42, -0.1]} scale={[1.72, 0.42, 0.62]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color="#8f7a74" roughness={0.8} />
      </mesh>

      {teeth.map((tooth, index) => (
        <RoundedBox
          key={index}
          args={[tooth.width, tooth.height, 0.28]}
          radius={0.09}
          smoothness={4}
          position={[tooth.x, tooth.y, tooth.z]}
          rotation={[0, tooth.rotationY, 0]}
          scale={shapeDefinition.scale}
        >
          <meshPhysicalMaterial
            color={toothColor}
            roughness={presetDefinition.roughness}
            clearcoat={0.55}
            clearcoatRoughness={0.2}
            emissive={toothColor}
            emissiveIntensity={0.04}
          />
        </RoundedBox>
      ))}
    </group>
  );
}
