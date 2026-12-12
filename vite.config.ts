import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "single" mode bundles everything into one HTML file (for sharing as a single page).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), viteSingleFile()] : [react()],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    target: 'es2019',
    copyPublicDir: mode !== 'single',
  },
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
}));
