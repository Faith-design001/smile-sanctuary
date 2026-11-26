import { lazy, Suspense, useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loader } from './components/Loader';
import { PageExperience } from './components/PageExperience';
import { fallbackToWrittenMode } from './lib/webgl';
import { useExperienceStore } from './state/store';

const SpaceApp = lazy(() => import('./SpaceApp').then((module) => ({ default: module.SpaceApp })));

/**
 * PAGE mode (and any WebGL failure) never imports the 3D bundle. SPACE mode
 * lazy-loads it on demand, mirroring the VEA-style PAGE / SPACE split.
 */
export function App() {
  const mode = useExperienceStore((state) => state.mode);
  const webglFailed = useExperienceStore((state) => state.webglFailed);
  const usePage = mode === 'page' || webglFailed;

  // A stalled WebGL renderer must never leave the visitor on a frozen loader.
  useEffect(() => {
    if (usePage) return;
    const timeout = window.setTimeout(() => {
      const state = useExperienceStore.getState();
      if (state.isLoading) fallbackToWrittenMode();
    }, 15000);
    return () => window.clearTimeout(timeout);
  }, [usePage]);

  if (usePage) return <PageExperience />;

  return (
    <ErrorBoundary>
      <Suspense fallback={<Loader />}>
        <SpaceApp />
      </Suspense>
    </ErrorBoundary>
  );
}
