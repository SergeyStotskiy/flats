import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One self-contained HTML file, so the page still opens by double click.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: { fs: { allow: ['..'] } },
})
