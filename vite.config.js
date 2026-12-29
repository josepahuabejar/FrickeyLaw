import { defineConfig } from 'vite';
import { site, inputs } from './layout/site.js';

export default defineConfig({
  appType: 'mpa',
  plugins: [site()],
  build: { rollupOptions: { input: inputs() } },
});
