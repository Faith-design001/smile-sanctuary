import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Mobbin reference images are research artifacts, not app source.
      ignored: ['**/research/**'],
    },
  },
  build: {
    target: 'es2022',
    // No manualChunks: Vite splits the lazily imported SpaceApp naturally,
    // keeping React/Zustand in the entry chunk and Three.js in the SPACE chunk.
  },
});
