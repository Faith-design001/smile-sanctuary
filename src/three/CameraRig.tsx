import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import { CHAPTERS } from '../content/chapters';
import { useExperienceStore } from '../state/store';

/**
 * Camera choreography for the scroll journey and the smile atelier.
 * The Anatomy Lab hands camera control to OrbitControls in ExperienceCanvas,
 * so this rig must not fight the user's orbit/zoom while the lab is open.
 */
export function CameraRig() {
  const { camera } = useThree();
  const lookAt = useRef(new Vector3(0, 0.4, 0));
  const desiredPosition = useMemo(() => new Vector3(), []);
  const desiredLook = useMemo(() => new Vector3(), []);

  const experienceMode = useExperienceStore((state) => state.experienceMode);
  const reduced = useExperienceStore((state) => state.reducedMotion);

  useFrame((_, delta) => {
    if (experienceMode === 'anatomy') return;

    // Read scroll-derived values without subscribing React to every frame.
    const { scrollProgress } = useExperienceStore.getState();
    const continuous = scrollProgress * (CHAPTERS.length - 1);
    const lower = Math.floor(continuous);
    const upper = Math.min(CHAPTERS.length - 1, lower + 1);
    const t = continuous - lower;
    const from = CHAPTERS[lower].camera;
    const to = CHAPTERS[upper].camera;

    desiredPosition.set(
      MathUtils.lerp(from.position[0], to.position[0], t),
      MathUtils.lerp(from.position[1], to.position[1], t),
      MathUtils.lerp(from.position[2], to.position[2], t),
    );
    desiredLook.set(
      MathUtils.lerp(from.target[0], to.target[0], t),
      MathUtils.lerp(from.target[1], to.target[1], t),
      MathUtils.lerp(from.target[2], to.target[2], t),
    );

    if (experienceMode === 'smile') {
      desiredPosition.set(0, 0.65, 3.9);
      desiredLook.set(0, -0.05, 0);
    }

    if (reduced) {
      camera.position.copy(desiredPosition);
      lookAt.current.copy(desiredLook);
    } else {
      camera.position.x = MathUtils.damp(camera.position.x, desiredPosition.x, 3.2, delta);
      camera.position.y = MathUtils.damp(camera.position.y, desiredPosition.y, 3.2, delta);
      camera.position.z = MathUtils.damp(camera.position.z, desiredPosition.z, 3.2, delta);
      lookAt.current.x = MathUtils.damp(lookAt.current.x, desiredLook.x, 3.2, delta);
      lookAt.current.y = MathUtils.damp(lookAt.current.y, desiredLook.y, 3.2, delta);
      lookAt.current.z = MathUtils.damp(lookAt.current.z, desiredLook.z, 3.2, delta);
    }

    camera.lookAt(lookAt.current);
  });

  return null;
}
