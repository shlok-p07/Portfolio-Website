import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const page = (p) => path.resolve(process.cwd(), p)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // ShlokOS is the home page; the one-page portfolio lives at /simple/
      input: { main: page('index.html'), simple: page('simple/index.html') },
    },
  },
  // LevelEdge's API sends no CORS headers, so ShlokOS reaches it through /le: this proxy in dev and
  // preview, and the matching rewrite in vercel.json in production
  server: {
    proxy: {
      '/le': {
        target: 'https://d3fjtdwcrgebkyrrhwrje2xyva0jjjaq.lambda-url.us-east-1.on.aws',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/le/, ''),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), './src'),
    },
  },
})
