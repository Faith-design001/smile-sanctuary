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

    // Wide screens keep the model beside the text; phones stack the panel below.
    if (width >= 900) target.x += 0.65;
    else if (width >= 640) target.x += 0.45;

    // Pull back on narrow screens so the ordered layer stack stays in frame.
    if (aspect < 0.75) position.z *= 0.75 / aspect;

    camera.position.copy(position);
    camera.lookAt(target);
  });

  return null;
}
