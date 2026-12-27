import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    // The campus cloud serves the node under these hostnames; Vite blocks unknown hosts
    // by default, which would break the dev server when reached through them.
    allowedHosts: ['.node.fhstp.cc', '.node.ustp.cloud'],
    proxy: {
      // Lets the dev server talk to the API on :3000 without CORS, and keeps local
      // development on the same relative '/api' path production uses.
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:3000', changeOrigin: true },
      '/socket.io': { target: 'http://localhost:3000', ws: true, changeOrigin: true },
    },
  },
})
