import { createRoot } from 'react-dom/client';
import '../design-system/tokens.css';
import '../design-system/components.css';
import './styles/app.css';
import { App } from './App';
import { useExperienceStore } from './state/store';
import { detectWebGL, initialMode, persistMode } from './lib/webgl';
import { track } from './lib/analytics';

const root = document.getElementById('root');
if (!root) throw new Error('Smile Sanctuary: #root element is missing.');

const mode = initialMode();
const webglAvailable = detectWebGL();
const store = useExperienceStore.getState();

store.setMode(mode);
store.setWebglFailed(mode === 'space' && !webglAvailable);
store.setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
persistMode(mode);

track('experience_started', { mode, webglAvailable });

createRoot(root).render(<App />);
