import { useFrame, useThree } from '@react-three/fiber';
import { cameraForProgress, dissectionScroll } from './tooth-dissection-controller';

interface ToothDissectionCameraRigProps {
  enabled: boolean;
}

/** Camera path derived directly from the scroll value used by the anatomy transforms. */
export function ToothDissectionCameraRig({ enabled }: ToothDissectionCameraRigProps) {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  useFrame(() => {
    if (!enabled) return;

    const { position, target } = cameraForProgress(dissectionScroll.progress);
    const aspect = height > 0 ? width / height : 1;

    // Keep the full layer stack smaller and fully in frame.
    position.z *= width >= 900 ? 1.28 : 1.18;
    if (aspect < 0.75) position.z *= 0.75 / aspect;

    // Aim left of the model so it sits in the right-hand stage, beside the text.
    const halfFovTan = Math.tan((42 * Math.PI) / 360) * aspect;
    const lateralRatio = Math.min(0.34, halfFovTan * 0.55);
    target.x = position.x - position.z * lateralRatio;

    camera.position.copy(position);
    camera.lookAt(target);
  });

  return null;
}
