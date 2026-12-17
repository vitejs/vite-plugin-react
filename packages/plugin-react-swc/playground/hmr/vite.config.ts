import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'

export default defineConfig({
  // ensure the refresh runtime passes the extended access check
  server: { fs: { strict: 'extended' } },
  plugins: [react()],
})
