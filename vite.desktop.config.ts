import { defineConfig } from '@lovable.dev/vite-tanstack-config';

// Retain the same router and editor; only the desktop build uses a static shell.
export default defineConfig({
  nitro: false,
  tanstackStart: {
    server: { entry: 'server' },
    spa: { enabled: true, prerender: { outputPath: '/index.html' } },
    sitemap: { enabled: false },
  },
  vite: {
    publicDir: 'desktop-public',
    define: { 'import.meta.env.VITE_DESKTOP': JSON.stringify('true') },
  },
});