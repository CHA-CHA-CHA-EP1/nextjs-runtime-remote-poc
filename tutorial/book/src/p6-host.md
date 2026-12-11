# ฝั่ง host: เอาของเขามาใช้

มีสามขั้น

## ขั้น 1: บอก portal ว่า remote อยู่ไหน

แก้ `my-portal/vite.config.js`

```js
import { federation } from '@module-federation/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'portal',
      remotes: {
        reports: {
          type: 'module',
          name: 'reports',
          entry: 'http://localhost:5174/remoteEntry.js',
        },
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
  ],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  build: { target: 'esnext' },
})
```

- `reports:` (ด้านซ้าย) คือชื่อที่จะใช้ในคำสั่ง `import`
- `name` ต้องตรงกับ `name` ใน config ของ remote
- `entry` ที่อยู่ของสารบัญ
- `type: 'module'` บอกว่าสารบัญเป็น ES module (แบบที่ Vite สร้าง)

## ขั้น 2: import

แก้ `my-portal/src/pages/Reports.jsx` ทั้งไฟล์

```jsx
import { lazy, Suspense } from 'react'

const RemoteReports = lazy(() => import('reports/Reports'))

function Reports() {
  return (
    <Suspense fallback={<p>กำลังโหลด...</p>}>
      <RemoteReports />
    </Suspense>
  )
}

export default Reports
```

| ส่วน | ทำอะไร |
|---|---|
| `import('reports/Reports')` | `reports` = ชื่อใน `remotes`, `Reports` = ชื่อใน `exposes` |
| `lazy(...)` | ของใน React: "component นี้ยังไม่มา โหลดตอนจะใช้" |
| `<Suspense fallback>` | ระหว่างรอ ให้แสดงอะไร |

`lazy` กับ `Suspense` ไม่ใช่ของ Module Federation เป็นของ React ที่ใช้กับการโหลดโค้ดทีหลังอยู่แล้ว

## ขั้น 3: รัน

ต้องเปิด **สอง terminal**

```bash
cd reports && bun run dev
```

```bash
cd my-portal && bun run dev
```

เปิด `http://localhost:5173` กดเมนู "รายงาน"

```text
┌──────────────────────────────────────┐
│ My Portal                            │
├───────────┬──────────────────────────┤
│  หน้าแรก   │ ┌ ─ ─ (เส้นประสีส้ม) ─ ─ ┐  │
│ [รายงาน]  │   รายงาน (มาจากแอป reports) │
│  ตั้งค่า     │   ยอดขายวันนี้: 12,500 บาท   │
│           │   [กดไปแล้ว 0 ครั้ง]         │
└───────────┴──────────────────────────┘
```

**สำเร็จ** โค้ดในกรอบส้มอยู่คนละโปรเจกต์ คนละ server

## พิสูจน์ด้วยตา

กด F12 เปิดแท็บ Network แล้วรีเฟรช

1. เห็น `remoteEntry.js` จาก `:5174` ตั้งแต่เปิดหน้า
2. กดเมนู "รายงาน" จะมีไฟล์ของ `Reports` จาก `:5174` โหลดเพิ่ม

## ลองสิ่งที่ iframe ทำไม่ได้

ส่ง props จาก portal ไปให้ remote

```jsx
<RemoteReports user="สมชาย" />
```

แล้วใน `reports/src/Reports.jsx`

```jsx
function Reports({ user }) {
  // ...
  <p>ผู้ใช้: {user}</p>
```

ใช้ได้เหมือน component ในโปรเจกต์เดียวกัน

## ลองแก้ฝั่ง remote

แก้ยอดขายใน `reports/src/Reports.jsx` แล้วรีเฟรช portal ตัวเลขเปลี่ยน โดยเราไม่ได้แตะ portal เลย
