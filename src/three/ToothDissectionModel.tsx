import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, type ReactNode } from 'react';
import { DoubleSide, MeshStandardMaterial, type Group, type Material, type Mesh } from 'three';
import { useExperienceStore } from '../state/store';
import { incisorGeometry } from './geometry/incisor';
import {
  dissectionScroll,
  opacityForPart,
  smoothstep,
  transformForPart,
} from './tooth-dissection-controller';

interface AnatomyPartProps {
  id: string;
  onSelect: (id: string) => void;
  children: ReactNode;
}

function AnatomyPart({ id, onSelect, children }: AnatomyPartProps) {
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    let meshIndex = 0;
    group.traverse((child) => {
      const mesh = child as Mesh;
      if (!mesh.isMesh) return;
      meshIndex += 1;
      mesh.userData.meshId = `${id}-${meshIndex}`;
      mesh.userData.anatomyId = id;
    });
  }, [id]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const progress = dissectionScroll.progress;
    const transform = transformForPart(id, progress);
    const { dissectionHidden, dissectionSelected } = useExperienceStore.getState();
    const selected = dissectionSelected === id;
    const opacity = dissectionHidden.includes(id) ? 0 : opacityForPart(id, progress);

    group.position.copy(transform.position);
    group.rotation.set(transform.rotation.x, transform.rotation.y, transform.rotation.z);
    group.scale.setScalar(transform.scale);
    group.visible = opacity > 0.01;

    group.traverse((child) => {
      const mesh = child as Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material: Material) => {
        material.opacity = opacity;
        material.transparent = opacity < 0.999;
        material.depthWrite = opacity > 0.7;

        if (material instanceof MeshStandardMaterial) {
          if (mesh.userData.baseEmissive === undefined) {
            mesh.userData.baseEmissive = material.emissive.getHex();
            mesh.userData.baseEmissiveIntensity = material.emissiveIntensity;
          }
          if (selected && opacity > 0.01) {
            material.emissive.set('#7fd3c6');
            material.emissiveIntensity = 0.32;
          } else {
            material.emissive.setHex(mesh.userData.baseEmissive as number);
            material.emissiveIntensity = mesh.userData.baseEmissiveIntensity as number;
          }
        }
      });
    });
  });

  return (
    <group
      ref={groupRef}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(id);
      }}
    >
      {children}
    </group>
  );
}

interface ToothDissectionModelProps {
  onSelect?: (id: string) => void;
}

/** Eleven independent anatomical meshes driven by one reversible scroll value. */
export function ToothDissectionModel({ onSelect }: ToothDissectionModelProps) {
  const storeSelect = useExperienceStore((state) => state.selectDissectionStructure);
  const select = onSelect ?? storeSelect;
  const rootRef = useRef<Group>(null);

  useFrame(() => {
    if (!rootRef.current) return;
    const progress = dissectionScroll.progress;
    const { reducedMotion } = useExperienceStore.getState();
    const openingTurn = reducedMotion
      ? 0
      : Math.sin((progress / 0.1) * Math.PI) * 0.05 * (1 - smoothstep(progress / 0.1));
    rootRef.current.rotation.y = -0.1 + openingTurn;
  });

  return (
    <group ref={rootRef} position={[0, 0.35, 0]} rotation={[0, -0.1, 0]}>
      <AnatomyPart id="enamel" onSelect={select}>
        <mesh geometry={incisorGeometry.enamel} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#f4efe4"
            roughness={0.24}
            metalness={0}
            clearcoat={0.55}
            clearcoatRoughness={0.22}
            transmission={0.08}
            thickness={0.35}
            side={DoubleSide}
          />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="dentin" onSelect={select}>
        <mesh geometry={incisorGeometry.dentin} castShadow receiveShadow>
          <meshPhysicalMaterial color="#d9c49a" roughness={0.48} clearcoat={0.2} side={DoubleSide} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="enamel-dentin-junction" onSelect={select}>
        <mesh geometry={incisorGeometry.junction}>
          <meshStandardMaterial color="#8fc7bf" roughness={0.42} transparent side={DoubleSide} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="pulp" onSelect={select}>
        <mesh geometry={incisorGeometry.pulp} castShadow>
          <meshPhysicalMaterial
            color="#e9a89d"
            roughness={0.38}
            transmission={0.12}
            thickness={0.4}
            side={DoubleSide}
          />
        </mesh>
        <mesh geometry={incisorGeometry.pulpHornMesial}>
          <meshStandardMaterial color="#e9a89d" roughness={0.4} side={DoubleSide} />
        </mesh>
        <mesh geometry={incisorGeometry.pulpHornDistal}>
          <meshStandardMaterial color="#e9a89d" roughness={0.4} side={DoubleSide} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="root-canal" onSelect={select}>
        <mesh geometry={incisorGeometry.rootCanal}>
          <meshStandardMaterial color="#b46f6d" roughness={0.45} side={DoubleSide} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="nerves" onSelect={select}>
        <mesh geometry={incisorGeometry.nerves}>
          <meshStandardMaterial
            color="#f2d98b"
            emissive="#8b6a1f"
            emissiveIntensity={0.28}
            roughness={0.5}
          />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="blood-vessels" onSelect={select}>
        <mesh geometry={incisorGeometry.arteries}>
          <meshStandardMaterial color="#b84a4a" roughness={0.42} />
        </mesh>
        <mesh geometry={incisorGeometry.veins}>
          <meshStandardMaterial color="#4b6fb5" roughness={0.42} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="cementum" onSelect={select}>
        <mesh geometry={incisorGeometry.cementum} castShadow receiveShadow>
          <meshPhysicalMaterial color="#c7b58d" roughness={0.6} side={DoubleSide} />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="periodontal-ligament" onSelect={select}>
        <mesh geometry={incisorGeometry.ligament}>
          <meshStandardMaterial color="#c3a88b" roughness={0.7} transparent side={DoubleSide} />
        </mesh>
        {incisorGeometry.ligamentFibers.map((geometry, index) => (
          <mesh key={index} geometry={geometry}>
            <meshStandardMaterial color="#d7c6ad" roughness={0.75} />
          </mesh>
        ))}
      </AnatomyPart>

      <AnatomyPart id="alveolar-bone" onSelect={select}>
        <mesh geometry={incisorGeometry.alveolarBone} receiveShadow>
          <meshPhysicalMaterial
            color="#8d8577"
            roughness={0.85}
            transparent
            opacity={0.58}
            side={DoubleSide}
          />
        </mesh>
      </AnatomyPart>

      <AnatomyPart id="gingiva" onSelect={select}>
        <mesh geometry={incisorGeometry.gingiva} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#b8726c"
            roughness={0.62}
            transmission={0.05}
            side={DoubleSide}
          />
        </mesh>
      </AnatomyPart>

    </group>
  );
}
