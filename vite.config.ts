import { fileURLToPath, URL } from 'node:url';
import netlify from '@netlify/vite-plugin-tanstack-start';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
// @ts-expect-error a plain script, shared with `pnpm design`.
import { designTokens } from './scripts/design-tokens.mjs';

export default defineConfig(({ command }) => ({
  // On a Pono server the preview is opened through its own address: allow it.
  server: { allowedHosts: true },
  // Netlify's adapter only for the build: its local emulation is not needed to develop.
  plugins: [designTokens(), tanstackStart(), ...(command === 'build' ? [netlify()] : []), react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
}));
