import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Points,
} from 'three';
import { useExperienceStore } from '../state/store';

const LEAVES = Array.from({ length: 18 }).map((_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  return {
    angle,
    radius: 2.05 + (index % 3) * 0.22,
    height: -0.1 + (index % 4) * 0.32,
    scale: 0.7 + (index % 5) * 0.08,
  };
});

const COLUMNS = Array.from({ length: 6 }).map((_, index) => {
  const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
  return {
    x: Math.cos(angle) * 2.65,
    z: Math.sin(angle) * 2.65,
  };
});

function BotanicalForms() {
  const groupRef = useRef<Group>(null);
  const chapter = useExperienceStore((state) => state.chapter);
  const reduced = useExperienceStore((state) => state.reducedMotion);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const emphasis = chapter === 1 ? 1.16 : 0.92;
    const scale = MathUtils.damp(group.scale.x, emphasis, 3, delta);
    group.scale.setScalar(scale);
    if (reduced) return;
    group.rotation.y += delta * 0.012;
    group.children.forEach((child, index) => {
      if (index > 17) return;
      child.rotation.z = Math.sin(state.clock.elapsedTime * 0.35 + index) * 0.09;
    });
  });

  return (
    <group ref={groupRef}>
      {LEAVES.map((leaf, index) => (
        <group
          key={index}
          position={[
            Math.cos(leaf.angle) * leaf.radius,
            leaf.height,
            Math.sin(leaf.angle) * leaf.radius,
          ]}
          rotation={[0, -leaf.angle, 0]}
        >
          <mesh scale={[leaf.scale, 0.05, leaf.scale * 1.5]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color="#3d6b5f" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.32 * leaf.scale, 0]}>
            <cylinderGeometry args={[0.018, 0.022, 0.7 * leaf.scale, 6]} />
            <meshStandardMaterial color="#4b5d50" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Particles() {
  const ref = useRef<Points>(null);
  const reduced = useExperienceStore((state) => state.reducedMotion);
  const geometry = useMemo(() => {
    const positions: number[] = [];
    for (let index = 0; index < 320; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.2 + Math.random() * 5.5;
      positions.push(
        Math.cos(angle) * radius,
        -2 + Math.random() * 5.6,
        Math.sin(angle) * radius,
      );
    }
    const result = new BufferGeometry();
    result.setAttribute('position', new Float32BufferAttribute(positions, 3));
    return result;
  }, []);

  useFrame((_, delta) => {
    if (ref.current && !reduced) ref.current.rotation.y += delta * 0.008;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial color="#e4dfda" size={0.018} transparent opacity={0.35} sizeAttenuation />
    </points>
  );
}

export function SanctuaryEnvironment() {
  const chapter = useExperienceStore((state) => state.chapter);

  return (
    <group>
      <mesh position={[0, -2.58, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 2.85, 0.38, 64]} />
        <meshStandardMaterial color="#1b1d18" roughness={0.86} metalness={0.08} />
      </mesh>
      <mesh position={[0, -2.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.05, 0.035, 8, 80]} />
        <meshBasicMaterial color="#2f9c95" transparent opacity={0.42} toneMapped={false} />
      </mesh>

      {COLUMNS.map((column, index) => (
        <group key={index} position={[column.x, -0.78, column.z]}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.095, 3.1, 12]} />
            <meshStandardMaterial color="#2a2c25" roughness={0.72} />
          </mesh>
          <mesh position={[0, 1.62, 0]}>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshStandardMaterial color="#3d4a42" roughness={0.6} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.98, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[2.65, 0.045, 8, 64, Math.PI]} />
        <meshStandardMaterial color="#2a2c25" roughness={0.7} />
      </mesh>

      <BotanicalForms />

      {[-3.1, -3.5].map((y, index) => (
        <group key={index} position={[0, y, 0]}>
          <mesh scale={[4.4 + index, 0.22, 3.8 + index]}>
            <sphereGeometry args={[1, 24, 12]} />
            <meshStandardMaterial color="#1b1d18" transparent opacity={0.55} roughness={1} />
          </mesh>
        </group>
      ))}

      <Particles />

      <group visible={chapter >= 3}>
        <mesh position={[-2.2, -0.4, -1.4]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.08, 2.4, 1.5]} />
          <meshPhysicalMaterial color="#e4dfda" transparent opacity={0.1} roughness={0.2} />
        </mesh>
        <mesh position={[2.2, -0.4, -1.4]} rotation={[0, -0.3, 0]}>
          <boxGeometry args={[0.08, 2.4, 1.5]} />
          <meshPhysicalMaterial color="#e4dfda" transparent opacity={0.1} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}
