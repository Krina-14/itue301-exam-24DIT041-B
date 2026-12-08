import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standard Vite configuration for React JSX compilation.
export default defineConfig({
  plugins: [react()],
});
