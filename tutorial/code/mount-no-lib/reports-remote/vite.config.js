import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // โหมด library ไม่แทนค่า process.env.NODE_ENV ให้ ต้องใส่เอง (เฉพาะตอน build)
  define: command === 'build' ? { 'process.env.NODE_ENV': '"production"' } : {},
  build: {
    lib: {
      entry: 'src/entry.jsx',
      formats: ['es'],
      fileName: () => 'reports.js', // ชื่อคงที่ ให้ host ชี้ได้
    },
  },
}))
