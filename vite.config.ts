import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        assetFileNames: asset => asset.names.includes('resume.pdf') ? 'resume.pdf' : 'assets/[name]-[hash][extname]',
      },
    },
  },
})
