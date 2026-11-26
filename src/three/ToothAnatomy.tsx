import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  MathUtils,
  Object3D,
  Plane,
  Vector3,
} from 'three';
import { ANATOMY_BY_ID } from '../content/anatomy';
import { useExperienceStore } from '../state/store';
import {
  canalCurveName,
  createBoneSocketGeometry,
  createImplicitGeometry,
  createPDLGeometry,
  createTrabecularGeometry,
  dentinCrownImplicitField,
  edjImplicitField,
  enamelImplicitField,
  pulpChamberImplicitField,
  pulpHornsImplicitField,
  pulpTissueImplicitField,
  rootCementumImplicitField,
  rootDentinImplicitField,
  ROOTS,
  type RootDefinition,
} from './anatomyGeometry';

/**
 * Permanent maxillary first molar. Every anatomical structure is a separate
 * named mesh with a stable anatomyId in userData. The complete model and the
 * exploded model are the same objects, driven by one authored progress value.
 */

const CUTAWAY_PLANES = [new Plane(new Vector3(0.84, 0, 0.54).normalize(), 0.14)];

const STRUCTURE_RANGES: Record<string, [number, number]> = {
  enamel: [0.06, 0.26],
  edj: [0.14, 0.32],
  dentin: [0.2, 0.38],
  'pulp-chamber': [0.34, 0.48],
  'pulp-horns': [0.38, 0.5],
  'pulp-tissue': [0.4, 0.52],
  nerves: [0.46, 0.6],
  'blood-vessels': [0.46, 0.6],
  'root-canals': [0.48, 0.62],
  cementum: [0.62, 0.76],
  pdl: [0.68, 0.82],
  'alveolar-bone': [0.7, 0.86],
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smoothstep = (value: number) => value * value * (3 - 2 * value);

function localAmount(id: string, range: [number, number] | undefined, progress: number) {
  const [start, end] = range ?? STRUCTURE_RANGES[id] ?? [0, 1];
  return smoothstep(clamp01((progress - start) / (end - start)));
}

function resolveStructure(object: Object3D | null): string | null {
  let current: Object3D | null = object;
  while (current) {
    const id = current.userData?.anatomyId as string | undefined;
    if (id) return id;
    current = current.parent;
  }
  return null;
}

function shiftedCurve(curve: CatmullRomCurve3, offset: Vector3) {
  return new CatmullRomCurve3(curve.points.map((point) => point.clone().add(offset)));
}

interface Visual {
  color: string;
  opacity: number;
  emissive: string;
  emissiveIntensity: number;
}

function useAnatomyVisual() {
  const selected = useExperienceStore((state) => state.selectedStructure);
  const hovered = useExperienceStore((state) => state.hoveredStructure);
  const viewMode = useExperienceStore((state) => state.viewMode);
  const progress = useExperienceStore((state) => state.dissectionProgress);

  return (id: string, baseColor: string, baseOpacity = 1): Visual => {
    let opacity = baseOpacity;

    if (viewMode === 'xray') {
      if (id === 'enamel') opacity = 0.07;
      else if (id === 'dentin') opacity = 0.18;
      else if (['gingiva', 'alveolar-bone', 'cementum'].includes(id)) opacity = 0.12;
      else opacity = Math.max(opacity, 0.82);
    } else if (viewMode === 'cutaway') {
      if (id === 'enamel') opacity = 0.5;
      else if (id === 'alveolar-bone') opacity = 0.16;
      else if (id === 'gingiva') opacity = 0.42;
    } else if (progress > 0.04 && progress < 0.28 && id === 'enamel') {
      opacity = MathUtils.lerp(baseOpacity, 0.28, progress / 0.28);
    }

    const active = selected === id || hovered === id;
    const dimmed = selected !== null && selected !== id;
    if (dimmed) opacity *= 0.2;

    return {
      color: active ? new Color(baseColor).lerp(new Color('#ffffff'), 0.38).getStyle() : baseColor,
      opacity,
      emissive: active ? baseColor : '#000000',
      emissiveIntensity: active ? 0.42 : 0,
    };
  };
}

interface PartProps {
  id: string;
  groupName: string;
  children: ReactNode;
  basePosition?: [number, number, number];
  offset?: [number, number, number];
  rotationOffset?: [number, number, number];
  range?: [number, number];
}

function Part({
  id,
  groupName,
  children,
  basePosition = [0, 0, 0],
  offset,
  rotationOffset,
  range,
}: PartProps) {
  const ref = useRef<Group>(null);
  const definition = ANATOMY_BY_ID[id];
  const finalOffset = offset ?? definition.explodedTransform.position;
  const finalRotation = rotationOffset ?? definition.explodedTransform.rotation;

  useFrame((_, delta) => {
    const group = ref.current;
    if (!group) return;

    const state = useExperienceStore.getState();
    const hidden = state.hiddenStructures.includes(id);
    const isolatedOff = state.isolatedStructure !== null && state.isolatedStructure !== id;
    group.visible = !hidden && !isolatedOff;
    if (!group.visible) return;

    const amount = localAmount(id, range, state.dissectionProgress);
    const targetX = basePosition[0] + finalOffset[0] * amount;
    const targetY = basePosition[1] + finalOffset[1] * amount;
    const targetZ = basePosition[2] + finalOffset[2] * amount;
    const targetRX = finalRotation[0] * amount;
    const targetRY = finalRotation[1] * amount;
    const targetRZ = finalRotation[2] * amount;

    if (state.reducedMotion) {
      group.position.set(targetX, targetY, targetZ);
      group.rotation.set(targetRX, targetRY, targetRZ);
      return;
    }

    group.position.x = MathUtils.damp(group.position.x, targetX, 9, delta);
    group.position.y = MathUtils.damp(group.position.y, targetY, 9, delta);
    group.position.z = MathUtils.damp(group.position.z, targetZ, 9, delta);
    group.rotation.x = MathUtils.damp(group.rotation.x, targetRX, 9, delta);
    group.rotation.y = MathUtils.damp(group.rotation.y, targetRY, 9, delta);
    group.rotation.z = MathUtils.damp(group.rotation.z, targetRZ, 9, delta);

    // Exact authored rest state after reassembly, not an accumulated offset.
    if (Math.abs(group.position.x - targetX) < 0.0005) group.position.x = targetX;
    if (Math.abs(group.position.y - targetY) < 0.0005) group.position.y = targetY;
    if (Math.abs(group.position.z - targetZ) < 0.0005) group.position.z = targetZ;
    if (Math.abs(group.rotation.x - targetRX) < 0.0005) group.rotation.x = targetRX;
    if (Math.abs(group.rotation.y - targetRY) < 0.0005) group.rotation.y = targetRY;
    if (Math.abs(group.rotation.z - targetRZ) < 0.0005) group.rotation.z = targetRZ;
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    useExperienceStore.getState().hoverStructure(id);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    useExperienceStore.getState().hoverStructure(null);
    document.body.style.cursor = '';
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    useExperienceStore.getState().selectStructure(resolveStructure(event.object) ?? id);
  };

  return (
    <group
      ref={ref}
      name={groupName}
      userData={{ anatomyId: id }}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {children}
    </group>
  );
}

function MicroscopicView() {
  const selected = useExperienceStore((state) => state.selectedStructure);
  const kind = (selected ? ANATOMY_BY_ID[selected]?.microscopicAsset : undefined) ?? 'enamel';

  if (kind === 'dentinal') {
    return (
      <group name="Magnified_Dentinal_Tubules">
        {Array.from({ length: 48 }).map((_, index) => {
          const x = ((index % 16) - 7.5) * 0.13;
          const z = (Math.floor(index / 16) - 1) * 0.42;
          return (
            <mesh
              key={index}
              position={[x, 0, z]}
              rotation={[0, 0, (index % 5) * 0.035 - 0.07]}
            >
              <cylinderGeometry args={[0.014, 0.022, 1.6, 8, 1, true]} />
              <meshStandardMaterial color="#d8cfbe" roughness={0.42} side={DoubleSide} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (kind === 'pulp') {
    return (
      <group name="Magnified_Pulp_Vasculature">
        <mesh>
          <sphereGeometry args={[0.78, 32, 24]} />
          <meshPhysicalMaterial color="#2f9c95" transparent opacity={0.24} roughness={0.28} />
        </mesh>
        {Array.from({ length: 10 }).map((_, index) => {
          const angle = index * 1.9;
          const curve = new CatmullRomCurve3([
            new Vector3(0, -0.6, 0),
            new Vector3(Math.cos(angle) * 0.28, -0.15, Math.sin(angle) * 0.2),
            new Vector3(Math.cos(angle) * 0.55, 0.35 + (index % 3) * 0.1, Math.sin(angle) * 0.4),
          ]);
          return (
            <mesh key={index}>
              <tubeGeometry args={[curve, 20, 0.022, 8, false]} />
              <meshBasicMaterial color={index % 2 ? '#b98578' : '#6f92a6'} toneMapped={false} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (kind === 'ligament') {
    return (
      <group name="Magnified_PDL_Fibres">
        {Array.from({ length: 24 }).map((_, index) => (
          <mesh
            key={index}
            position={[(index - 11.5) * 0.075, 0, 0]}
            rotation={[0, 0, 0.42 + (index % 4) * 0.06]}
          >
            <cylinderGeometry args={[0.008, 0.008, 2.1, 6]} />
            <meshStandardMaterial color="#8fb7ae" roughness={0.7} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group name="Magnified_Enamel_Prisms">
      {Array.from({ length: 64 }).map((_, index) => {
        const x = ((index % 8) - 3.5) * 0.2;
        const z = (Math.floor(index / 8) - 3.5) * 0.2;
        return (
          <mesh key={index} position={[x, 0, z]} rotation={[0, (index % 4) * 0.12, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 1.5, 6]} />
            <meshPhysicalMaterial color="#e4dfda" roughness={0.2} transparent opacity={0.88} />
          </mesh>
        );
      })}
    </group>
  );
}

export function ToothAnatomy() {
  const groupRef = useRef<Group>(null);
  const viewMode = useExperienceStore((state) => state.viewMode);
  const visual = useAnatomyVisual();
  const cutaway = viewMode === 'cutaway';

  const anatomyGeometries = useMemo(
    () => ({
      enamel: createImplicitGeometry(enamelImplicitField, { resolution: 64, maxPolyCount: 90000 }),
      dentin: createImplicitGeometry(dentinCrownImplicitField, { resolution: 60, maxPolyCount: 90000 }),
      edj: createImplicitGeometry(edjImplicitField, { resolution: 56, maxPolyCount: 90000 }),
      pulpChamber: createImplicitGeometry(pulpChamberImplicitField, {
        resolution: 48,
        maxPolyCount: 40000,
      }),
      pulpHorns: createImplicitGeometry(pulpHornsImplicitField, {
        resolution: 56,
        maxPolyCount: 60000,
      }),
      pulpTissue: createImplicitGeometry(pulpTissueImplicitField, {
        resolution: 52,
        maxPolyCount: 60000,
      }),
      roots: ROOTS.map((_, index) => ({
        dentin: createImplicitGeometry(rootDentinImplicitField(index), {
          resolution: 56,
          maxPolyCount: 50000,
        }),
        cementum: createImplicitGeometry(rootCementumImplicitField(index), {
          resolution: 56,
          maxPolyCount: 50000,
        }),
      })),
    }),
    [],
  );

  const supportGeometries = useMemo(
    () => ({
      pdl: createPDLGeometry(ROOTS),
      bone: createBoneSocketGeometry(),
      trabecular: createTrabecularGeometry(),
    }),
    [],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const state = useExperienceStore.getState();
    if (state.viewMode === 'microscopic') return;

    if (state.dissectionStage === 'REASSEMBLING') {
      group.rotation.y = MathUtils.damp(group.rotation.y, 0, 4, delta);
      if (Math.abs(group.rotation.y) < 0.0005) group.rotation.y = 0;
      return;
    }

    const idle =
      state.dissectionProgress < 0.05 &&
      state.viewMode === 'normal' &&
      !state.selectedStructure &&
      !state.reducedMotion &&
      state.ambientAnimation;
    if (idle) group.rotation.y += delta * 0.08;
  });

  const enamel = visual('enamel', '#e9e4dc', 0.64);
  const dentin = visual('dentin', '#cfc7b8', 0.96);
  const edj = visual('edj', '#9fd8cf', 0.62);
  const cementum = visual('cementum', '#bdb4a3', 0.88);
  const pulp = visual('pulp-chamber', '#2f9c95', 0.9);
  const horns = visual('pulp-horns', '#58b8ae', 0.92);
  const tissue = visual('pulp-tissue', '#69aaa3', 0.34);
  const canals = visual('root-canals', '#7fc9bf', 0.88);
  const nerves = visual('nerves', '#2f9c95', 0.95);
  const artery = visual('blood-vessels', '#b98578', 0.92);
  const vein = visual('blood-vessels', '#6f92a6', 0.88);
  const pdl = visual('pdl', '#8fb7ae', 0.66);
  const bone = visual('alveolar-bone', '#7d7a70', 0.26);

  // Three.js expects null (not undefined) when clipping is disabled.
  const clip = cutaway ? CUTAWAY_PLANES : null;

  const rootSpread = (root: RootDefinition): [number, number, number] => {
    if (root.short === 'MB') return [-0.5, -0.3, 0.22];
    if (root.short === 'DB') return [0.5, -0.3, 0.22];
    return [0, -0.38, -0.42];
  };

  return (
    <group ref={groupRef} name="ToothRoot" userData={{ anatomyId: 'tooth-root' }} position={[0, 0.1, 0]}>
      {viewMode === 'microscopic' ? (
        <MicroscopicView />
      ) : (
        <>
          <group name="Crown">
            <Part id="enamel" groupName="Enamel_Layer">
              <mesh name="Enamel" geometry={anatomyGeometries.enamel} castShadow receiveShadow>
                <meshPhysicalMaterial
                  color={enamel.color}
                  roughness={0.16}
                  clearcoat={0.7}
                  clearcoatRoughness={0.22}
                  transmission={0.12}
                  thickness={0.7}
                  transparent
                  opacity={enamel.opacity}
                  depthWrite={false}
                  side={DoubleSide}
                  clippingPlanes={clip}
                  emissive={enamel.emissive}
                  emissiveIntensity={enamel.emissiveIntensity}
                />
              </mesh>
            </Part>

            <Part id="dentin" groupName="Crown_Dentin_Layer">
              <mesh name="Crown_Dentin" geometry={anatomyGeometries.dentin}>
                <meshStandardMaterial
                  color={dentin.color}
                  roughness={0.5}
                  transparent
                  opacity={dentin.opacity}
                  side={DoubleSide}
                  clippingPlanes={clip}
                  emissive={dentin.emissive}
                  emissiveIntensity={dentin.emissiveIntensity}
                />
              </mesh>
            </Part>

            <Part id="edj" groupName="Enamel_Dentin_Junction_Layer">
              <mesh name="Enamel_Dentin_Junction" geometry={anatomyGeometries.edj}>
                <meshPhysicalMaterial
                  color={edj.color}
                  roughness={0.28}
                  transparent
                  opacity={edj.opacity}
                  side={DoubleSide}
                  depthWrite={false}
                  clippingPlanes={clip}
                  emissive={edj.emissive}
                  emissiveIntensity={edj.emissiveIntensity}
                />
              </mesh>
            </Part>

            <Part id="pulp-chamber" groupName="Pulp_Chamber_Layer">
              <mesh name="Pulp_Chamber" geometry={anatomyGeometries.pulpChamber}>
                <meshStandardMaterial
                  color={pulp.color}
                  emissive={pulp.color}
                  emissiveIntensity={pulp.emissiveIntensity + 0.2}
                  roughness={0.38}
                  transparent
                  opacity={pulp.opacity}
                />
              </mesh>
            </Part>

            <Part id="pulp-horns" groupName="Pulp_Horns_Layer">
              <mesh name="Pulp_Horns" geometry={anatomyGeometries.pulpHorns}>
                <meshStandardMaterial
                  color={horns.color}
                  emissive={horns.color}
                  emissiveIntensity={horns.emissiveIntensity + 0.14}
                  transparent
                  opacity={horns.opacity}
                />
              </mesh>
            </Part>
          </group>

          <group name="Roots">
            {ROOTS.map((root, rootIndex) => {
              const spread = rootSpread(root);
              return (
                <group key={root.key} name={`${root.key}Root`} userData={{ anatomyId: 'root' }}>
                  <Part
                    id="dentin"
                    groupName={`${root.key}_Root_Dentin_Layer`}
                    offset={[
                      ANATOMY_BY_ID.dentin.explodedTransform.position[0] + spread[0],
                      ANATOMY_BY_ID.dentin.explodedTransform.position[1] + spread[1],
                      ANATOMY_BY_ID.dentin.explodedTransform.position[2] + spread[2],
                    ]}
                    range={[0.48, 0.64]}
                  >
                    <mesh
                      name={`${root.key}_Root_Dentin`}
                      geometry={anatomyGeometries.roots[rootIndex].dentin}
                    >
                      <meshStandardMaterial
                        color={dentin.color}
                        roughness={0.52}
                        transparent
                        opacity={dentin.opacity}
                        clippingPlanes={clip}
                      />
                    </mesh>
                  </Part>

                  <Part
                    id="cementum"
                    groupName={`${root.key}_Cementum_Layer`}
                    offset={[
                      ANATOMY_BY_ID.cementum.explodedTransform.position[0] + spread[0],
                      ANATOMY_BY_ID.cementum.explodedTransform.position[1] + spread[1],
                      ANATOMY_BY_ID.cementum.explodedTransform.position[2] + spread[2],
                    ]}
                  >
                    <mesh
                      name={`Cementum_${root.key}`}
                      geometry={anatomyGeometries.roots[rootIndex].cementum}
                    >
                      <meshPhysicalMaterial
                        color={cementum.color}
                        roughness={0.66}
                        transparent
                        opacity={cementum.opacity}
                        side={DoubleSide}
                        depthWrite={false}
                        clippingPlanes={clip}
                      />
                    </mesh>
                  </Part>

                  <Part
                    id="root-canals"
                    groupName={`${root.key}_Canals_Layer`}
                    offset={[
                      ANATOMY_BY_ID['root-canals'].explodedTransform.position[0] + spread[0],
                      ANATOMY_BY_ID['root-canals'].explodedTransform.position[1] + spread[1],
                      ANATOMY_BY_ID['root-canals'].explodedTransform.position[2] + spread[2],
                    ]}
                  >
                    {root.canalCurves.map((curve, index) => (
                      <mesh key={`canal-${root.short}-${index}`} name={`Root_Canal_${canalCurveName(root, index)}`}>
                        <tubeGeometry args={[curve, 36, 0.042, 10, false]} />
                        <meshStandardMaterial
                          color={canals.color}
                          roughness={0.35}
                          transparent
                          opacity={canals.opacity}
                          emissive={canals.emissive}
                          emissiveIntensity={canals.emissiveIntensity}
                        />
                      </mesh>
                    ))}
                  </Part>
                </group>
              );
            })}
          </group>

          <group name="PulpSystem">
            <Part id="pulp-tissue" groupName="Pulp_Connective_Tissue_Layer">
              <mesh name="Pulp_Connective_Tissue" geometry={anatomyGeometries.pulpTissue}>
                <meshPhysicalMaterial
                  color={tissue.color}
                  transparent
                  opacity={tissue.opacity}
                  roughness={0.42}
                  depthWrite={false}
                />
              </mesh>
              {ROOTS.flatMap((root) =>
                root.canalCurves.map((curve, index) => (
                  <mesh
                    key={`pulp-tissue-${root.short}-${index}`}
                    name={`Pulp_Tissue_${canalCurveName(root, index)}`}
                  >
                    <tubeGeometry args={[curve, 32, 0.045, 8, false]} />
                    <meshPhysicalMaterial color={tissue.color} transparent opacity={tissue.opacity} depthWrite={false} />
                  </mesh>
                )),
              )}
            </Part>

            {ROOTS.map((root) => {
              const spread = rootSpread(root);
              return (
                <group key={root.key} name={`${root.key}_Neurovascular`}>
                  <Part
                    id="nerves"
                    groupName={`${root.key}_Nerve_Bundles_Layer`}
                    offset={[
                      ANATOMY_BY_ID.nerves.explodedTransform.position[0] + spread[0],
                      ANATOMY_BY_ID.nerves.explodedTransform.position[1] + spread[1],
                      ANATOMY_BY_ID.nerves.explodedTransform.position[2] + spread[2],
                    ]}
                  >
                    {root.canalCurves.map((curve, index) => (
                      <mesh key={`nerve-${root.short}-${index}`} name={`Nerve_${canalCurveName(root, index)}`}>
                        <tubeGeometry args={[curve, 36, 0.018, 8, false]} />
                        <meshBasicMaterial color={nerves.color} transparent opacity={nerves.opacity} toneMapped={false} />
                      </mesh>
                    ))}
                  </Part>

                  <Part
                    id="blood-vessels"
                    groupName={`${root.key}_Blood_Vessels_Layer`}
                    offset={[
                      ANATOMY_BY_ID['blood-vessels'].explodedTransform.position[0] + spread[0],
                      ANATOMY_BY_ID['blood-vessels'].explodedTransform.position[1] + spread[1],
                      ANATOMY_BY_ID['blood-vessels'].explodedTransform.position[2] + spread[2],
                    ]}
                  >
                    {root.canalCurves.map((curve, index) => {
                      const arteryCurve = shiftedCurve(curve, new Vector3(0.035, 0, 0.02));
                      const veinCurve = shiftedCurve(curve, new Vector3(-0.035, 0, -0.02));
                      const key = canalCurveName(root, index);
                      return (
                        <group key={`vessels-${root.short}-${index}`}>
                          <mesh name={`Artery_${key}`}>
                            <tubeGeometry args={[arteryCurve, 32, 0.024, 8, false]} />
                            <meshStandardMaterial color={artery.color} roughness={0.48} transparent opacity={artery.opacity} />
                          </mesh>
                          <mesh name={`Vein_${key}`}>
                            <tubeGeometry args={[veinCurve, 32, 0.032, 8, false]} />
                            <meshStandardMaterial color={vein.color} roughness={0.48} transparent opacity={vein.opacity} />
                          </mesh>
                        </group>
                      );
                    })}
                  </Part>
                </group>
              );
            })}
          </group>

          <group name="PeriodontalStructures">
            <Part id="pdl" groupName="Periodontal_Ligament_Layer">
              <lineSegments name="PDL_Fibers" geometry={supportGeometries.pdl}>
                <lineBasicMaterial color={pdl.color} transparent opacity={pdl.opacity} />
              </lineSegments>
            </Part>

            <Part id="alveolar-bone" groupName="Alveolar_Bone_Layer">
              <mesh name="Alveolar_Bone_Cortical" geometry={supportGeometries.bone} scale={[0.98, 1, 0.82]}>
                <meshPhysicalMaterial
                  color={bone.color}
                  roughness={0.82}
                  transparent
                  opacity={bone.opacity}
                  side={DoubleSide}
                  depthWrite={false}
                  clippingPlanes={clip}
                />
              </mesh>
              <lineSegments name="Alveolar_Bone_Trabecular" geometry={supportGeometries.trabecular}>
                <lineBasicMaterial color="#a49e90" transparent opacity={Math.min(0.6, bone.opacity + 0.22)} />
              </lineSegments>
            </Part>
          </group>
        </>
      )}
    </group>
  );
}
