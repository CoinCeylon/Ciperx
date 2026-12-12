import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/Ciperx/' : '/',
  plugins: [
    react(),
    wasm(),
    nodePolyfills({
      include: ['buffer', 'crypto', 'stream', 'util', 'events', 'process', 'vm'],
      globals: { Buffer: true, global: true, process: true },
    }),
  ],
  server: { proxy: { '/api': 'http://127.0.0.1:4310' }, fs: { allow: ['.'] } },
  build: { target: 'esnext', chunkSizeWarningLimit: 2000 },
  optimizeDeps: {
    exclude: [
      '@midnight-ntwrk/compact-runtime',
      '@midnightntwrk/midnight-js-protocol',
      '@meshsdk/core',
    ],
    include: ['@midnight-ntwrk/compact-runtime > object-inspect'],
  },
});
