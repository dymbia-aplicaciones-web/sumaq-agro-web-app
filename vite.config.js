import {defineConfig, loadEnv} from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Docker publishes the API through the frontend gateway; a standalone API can override this target.
  const apiTarget = process.env.SUMAQAGRO_API_PROXY_TARGET || env.SUMAQAGRO_API_PROXY_TARGET || 'http://127.0.0.1:8080';
  return {
    plugins: [vue()],
    server: {proxy: {'/api': {target: apiTarget, changeOrigin: true, timeout: 15000, proxyTimeout: 15000}}}
  };
});
