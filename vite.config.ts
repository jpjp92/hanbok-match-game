import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vercel 빌드 환경에 따른 화면 표시. 운영과 로컬에서는 빈 값
const envLabel =
  process.env.VERCEL_ENV !== 'preview'
    ? ''
    : process.env.VERCEL_GIT_COMMIT_REF === 'staging'
      ? 'STAGING'
      : 'PREVIEW';

export default defineConfig({
  define: {
    __ENV_LABEL__: JSON.stringify(envLabel),
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    }
  }
});
