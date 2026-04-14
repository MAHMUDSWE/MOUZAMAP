import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { readFileSync } from 'fs'

function geojsonPlugin(): Plugin {
  return {
    name: 'geojson-loader',
    load(id) {
      if (id.endsWith('.geojson')) {
        const json = readFileSync(id, 'utf-8');
        return `export default ${json}`;
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), geojsonPlugin()],
})
