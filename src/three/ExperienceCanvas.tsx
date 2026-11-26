import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import { Vector3 } from 'three';
import { CameraRig } from './CameraRig';
import { SanctuaryEnvironment } from './SanctuaryEnvironment';
import { SmileModel } from './SmileModel';
import { ToothAnatomy } from './ToothAnatomy';
import { ToothDissectionCameraRig } from './ToothDissectionCameraRig';
import { ToothDissectionModel } from './ToothDissectionModel';
import { ANATOMY_BY_ID } from '../content/anatomy';
import { fallbackToWrittenMode } from '../lib/webgl';
import { useExperienceStore } from '../state/store';

/** Structural subset of Drei's OrbitControls used by the focus animation. */
interface AnatomyControls {
  target: Vector3;
  update: () => void;
}

/**
 * GSAP-driven camera focus for the Anatomy Lab. It only runs when the
 * selection, view mode or reset token changes, so user orbiting is never
 * overwritten on a per-frame basis.
 */
function AnatomyCameraFocus() {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as AnatomyControls | null;
  const selected = useExperienceStore((state) => state.selectedStructure);
  const resetToken = useExperienceStore((state) => state.cameraResetToken);
  const viewMode = useExperienceStore((state) => state.viewMode);
  const reduced = useExperienceStore((state) => state.reducedMotion);

  useEffect(() => {
    if (!controls) return;

    let position = new Vector3(0, -0.1, 5.9);
    let target = new Vector3(0, -0.35, 0);

    if (viewMode === 'microscopic') {
      position = new Vector3(0, 0.05, 3.3);
      target = new Vector3(0, 0, 0);
    } else if (selected && ANATOMY_BY_ID[selected]) {
      const [x, y, z] = ANATOMY_BY_ID[selected].cameraTarget;
      target = new Vector3(x, y, z);
      position = new Vector3(x + 1.5, y + 0.5, z + 3.15);
    }

    if (reduced) {
      camera.position.copy(position);
      controls.target.copy(target);
      controls.update();
      return;
    }

    const proxy = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    };

    const tween = gsap.to(proxy, {
      px: position.x,
      py: position.y,
      pz: position.z,
      tx: target.x,
      ty: target.y,
      tz: target.z,
      duration: 0.85,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.set(proxy.px, proxy.py, proxy.pz);
        controls.target.set(proxy.tx, proxy.ty, proxy.tz);
        controls.update();
      },
    });

    return () => {
      tween.kill();
    };
  }, [camera, controls, selected, resetToken, viewMode, reduced]);

  return null;
}

function SceneContents() {
  const chapter = useExperienceStore((state) => state.chapter);
  const experienceMode = useExperienceStore((state) => state.experienceMode);
  const comparing = useExperienceStore((state) => state.comparing);
  const viewMode = useExperienceStore((state) => state.viewMode);
  const autoRotate = useExperienceStore((state) => state.autoRotate);
  const reducedMotion = useExperienceStore((state) => state.reducedMotion);
  const dissectionFreeLook = useExperienceStore((state) => state.dissectionFreeLook);

  // Chapters 05 and 06 are the only places the incisor dissection appears.
  const showDissection = experienceMode === 'journey' && (chapter === 4 || chapter === 5);
  const showSmile = experienceMode === 'smile';
  const showTooth = !showSmile && !showDissection;
  const anatomy = experienceMode === 'anatomy';

  // The Tooth of Light chapter and the Anatomy Lab are clinical views. The
  // botanical sanctuary is only authored for Arrival and the Botanical Lounge.
  const clinical = anatomy || (experienceMode === 'journey' && chapter >= 2);
  const showSanctuary = experienceMode === 'journey' && chapter <= 1;

  return (
    <>
      <color attach="background" args={[clinical ? '#0f1518' : '#12130f']} />
      {!clinical && <fog attach="fog" args={['#12130f', 8, 19]} />}

      {clinical ? (
        <>
          {/* Neutral clinical three-point lighting for anatomical inspection. */}
          <ambientLight intensity={0.88} color="#f3f7f8" />
          <hemisphereLight args={['#eef5f7', '#273238', 0.62]} />
          <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffffff" />
          <directionalLight position={[-4, 2, 3]} intensity={0.9} color="#cfe3e8" />
          <directionalLight position={[0, 2.5, -5]} intensity={1.3} color="#9fc8d0" />
          <pointLight position={[0, -2, 3]} intensity={3.5} distance={8} color="#e7ddd0" />
        </>
      ) : (
        <>
          <ambientLight intensity={0.65} />
          <hemisphereLight args={['#e4dfda', '#12130f', 0.55]} />
          <directionalLight position={[4, 7, 5]} intensity={1.8} color="#e4dfda" />
          <pointLight position={[-3, 1.5, 2]} intensity={12} distance={9} color="#2f9c95" />
          <pointLight position={[0, -1.5, 3]} intensity={6} distance={7} color="#cfc7b8" />
        </>
      )}

      {/* Leaves, floating platforms and pillars stay in Arrival / Botanical only. */}
      {showSanctuary && <SanctuaryEnvironment />}
      {showTooth && <ToothAnatomy />}
      {showDissection && <ToothDissectionModel />}
      {showSmile &&
        (comparing ? (
          <>
            <SmileModel variant="original" position={[-1.35, 0, 0]} scale={0.82} />
            <SmileModel variant="current" position={[1.35, 0, 0]} scale={0.82} />
          </>
        ) : (
          <SmileModel />
        ))}

      {anatomy && (
        <>
          <OrbitControls
            makeDefault
            target={[0, -0.35, 0]}
            enableDamping
            dampingFactor={0.08}
            minDistance={1.6}
            maxDistance={10}
            maxPolarAngle={Math.PI * 0.92}
            autoRotate={autoRotate && viewMode !== 'microscopic' && !reducedMotion}
            autoRotateSpeed={0.9}
          />
          <AnatomyCameraFocus />
        </>
      )}

      {showDissection && dissectionFreeLook && (
        <OrbitControls
          makeDefault
          target={[0, -0.35, 0]}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.2}
          maxDistance={12}
          maxPolarAngle={Math.PI * 0.95}
        />
      )}

      {showDissection ? (
        <ToothDissectionCameraRig enabled={!dissectionFreeLook} />
      ) : (
        <CameraRig />
      )}
    </>
  );
}

export function ExperienceCanvas() {
  const setLoading = useExperienceStore((state) => state.setLoading);
  const selectStructure = useExperienceStore((state) => state.selectStructure);

  return (
    <Canvas
      className="experience-canvas"
      dpr={[1, 1.75]}
      camera={{ position: [0, 3.4, 9.6], fov: 42, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => {
        const state = useExperienceStore.getState();
        if (state.experienceMode === 'journey' && (state.chapter === 4 || state.chapter === 5)) {
          state.selectDissectionStructure(null);
        } else {
          selectStructure(null);
        }
      }}
      onCreated={({ gl }) => {
        // Required by the cutaway view's local clipping planes.
        gl.localClippingEnabled = true;
        gl.setClearColor('#12130f');
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            fallbackToWrittenMode();
          },
          { once: true },
        );
        setLoading(false);
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </Canvas>
  );
}
