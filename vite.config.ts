import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.CHRISTMAS_LETTERS_BASE ?? './',
  plugins: [react()],
});
