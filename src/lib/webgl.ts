import { useExperienceStore, type ViewMode } from '../state/store';

export function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    const supported = Boolean(gl);
    if (gl && 'getExtension' in gl) {
      (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    }
    return supported;
  } catch {
    return false;
  }
}

export function readModeFromUrl(): ViewMode | null {
  const value = new URLSearchParams(window.location.search).get('mode');
  if (value === 'space' || value === 'page') return value;
  return null;
}

export function readStoredMode(): ViewMode | null {
  try {
    const value = sessionStorage.getItem('smileMode');
    return value === 'space' || value === 'page' ? value : null;
  } catch {
    return null;
  }
}

export function persistMode(mode: ViewMode) {
  try {
    sessionStorage.setItem('smileMode', mode);
  } catch {
    // Storage may be unavailable; the experience still works in-memory.
  }
}

export function initialMode(): ViewMode {
  return readModeFromUrl() ?? readStoredMode() ?? (detectWebGL() ? 'space' : 'page');
}

/** Downgrade to the crawlable experience and remember the choice for this session. */
export function fallbackToWrittenMode() {
  persistMode('page');
  const url = new URL(window.location.href);
  url.searchParams.set('mode', 'page');
  window.history.replaceState(null, '', url.toString());

  const state = useExperienceStore.getState();
  state.setMode('page');
  state.setWebglFailed(true);
}
