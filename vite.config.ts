import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// base: './' 덕분에 어떤 GitHub Pages 하위 경로에서도 그대로 동작합니다.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
  },
});
