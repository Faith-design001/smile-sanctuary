import type { CSSProperties } from 'react';
import { fallbackToWrittenMode } from '../lib/webgl';
import { useExperienceStore } from '../state/store';

export function Loader() {
  const isLoading = useExperienceStore((state) => state.isLoading);
  if (!isLoading) return null;

  return (
    <div className="loader" role="status" aria-live="polite" aria-label="Loading the 3D journey">
      <p className="sm-caps loader-title">SMILE SANCTUARY</p>
      <div className="sm-loader" aria-hidden="true">
        {Array.from({ length: 7 }).map((_, index) => (
          <span key={index} style={{ '--i': index } as CSSProperties} />
        ))}
      </div>
      <p className="sm-mono loader-note">PREPARING THE 3D JOURNEY</p>
      <button
        type="button"
        className="sm-pill loader-escape"
        onClick={fallbackToWrittenMode}
      >
        CONTINUE IN WRITTEN EDITION
      </button>
    </div>
  );
}
