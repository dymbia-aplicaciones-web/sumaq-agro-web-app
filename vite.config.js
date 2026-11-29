import {defineConfig, loadEnv} from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Docker publishes the API through the frontend gateway; a standalone API can override this target.
  const apiTarget = process.env.SUMAQAGRO_API_PROXY_TARGET || env.SUMAQAGRO_API_PROXY_TARGET || 'http://127.0.0.1:5192';
  return {
    plugins: [vue()],
    server: {proxy: {
      // Archive imports can read multiple scenes before finding both indices.
      '^/api/v1/satellite-observations/imports(?:/latest)?(?:\\?|$)': {
        target: apiTarget, changeOrigin: true, timeout: 120000, proxyTimeout: 120000
      },
      '/api': {target: apiTarget, changeOrigin: true, timeout: 15000, proxyTimeout: 15000}
    }}
  };
});
