# ฝั่ง remote: เปิดของให้คนอื่นใช้

แก้ `reports/vite.config.js` ทั้งไฟล์

```js
import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'reports',
      filename: 'remoteEntry.js',
      exposes: {
        './Reports': './src/Reports.jsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
  ],
  server: { port: 5174, strictPort: true, origin: 'http://localhost:5174' },
  preview: { port: 5174, strictPort: true },
  build: { target: 'esnext' },
})
```

## อ่านทีละบรรทัด

| บรรทัด | แปลว่า |
|---|---|
| `name: 'reports'` | ชื่อของ remote นี้ host จะอ้างด้วยชื่อนี้ |
| `filename: 'remoteEntry.js'` | ชื่อไฟล์สารบัญ |
| `'./Reports': './src/Reports.jsx'` | ซ้าย = ชื่อที่คนอื่นเรียก, ขวา = ไฟล์จริง |
| `shared` | React ใช้ร่วมกับ host |
| `dts: false` | ปิดการสร้างไฟล์ type ของ TypeScript เราไม่ได้ใช้ |
| `origin` | ตอน dev ให้ลิงก์ไฟล์ชี้มาที่ 5174 ไม่ใช่ที่ของ host |
| `target: 'esnext'` | ยอมให้ผลลัพธ์ใช้ JavaScript รุ่นใหม่ ซึ่งปลั๊กอินต้องใช้ |

สังเกตว่า **`Reports.jsx` ไม่ต้องแก้เลย** มันเป็น component ธรรมดาเหมือนเดิม

## ทดสอบ

```bash
bun run dev
```

เปิดสองที่

- `http://localhost:5174` เห็นหน้ารายงานเหมือนเดิม
- `http://localhost:5174/remoteEntry.js` เห็นโค้ด JavaScript นั่นคือสารบัญ

ถ้าเปิดได้ทั้งสอง ฝั่ง remote เสร็จแล้ว **เปิดทิ้งไว้** แล้วไปบทต่อไป

ตอน build (`bun run build`) ไฟล์ `remoteEntry.js` จะอยู่ที่ราก `dist/` ชื่อคงที่ ไม่มี hash ส่วนไฟล์โค้ดข้างในอยู่ใน `dist/assets/` และมี hash ตามที่อธิบายไว้ใน Part 5
