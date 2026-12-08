/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  // Ścieżki względne: działa i na GitHub Pages (/food-truck-tycoon/), i później w Capacitorze.
  base: './',
  plugins: [preact()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 2000, // Phaser jest duży, to normalne
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
