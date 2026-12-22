import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One self-contained HTML file, so the page still opens by double click.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: {
    fs: { allow: ['..'] },
    // `npm run dev:api`: /api goes to the NestJS server, so no CORS is needed
    proxy: { '/api': { target: 'http://127.0.0.1:3000', rewrite: (path) => path.replace(/^\/api/, '') } },
  },
})
