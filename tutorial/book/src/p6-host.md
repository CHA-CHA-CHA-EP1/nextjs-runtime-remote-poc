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

<svg viewBox="0 0 760 262" role="img" aria-label="ผลลัพธ์: portal แสดงหน้ารายงานที่โหลดมาจากแอป reports" style="max-width:100%;height:auto;display:block;margin:16px 0;font-family:&quot;Sukhumvit Set&quot;,&quot;Noto Sans Thai&quot;,-apple-system,sans-serif;font-size:17px">
<defs><clipPath id="c6a"><rect x="10" y="10" width="740" height="242" rx="18"/></clipPath></defs>
<rect x="10" y="10" width="740" height="242" rx="18" fill="#172023"/>
<g clip-path="url(#c6a)"><rect x="10" y="10" width="740" height="58" fill="#1b233a"/><rect x="10" y="68" width="180" height="184" fill="#1b233a"/></g>
<g fill="none" stroke="#8aa8ec" stroke-width="1.6"><rect x="10" y="10" width="740" height="242" rx="18"/><path d="M10 68 H750"/><path d="M190 68 V252"/></g>
<text x="30" y="46" font-weight="bold" fill="#8aa8ec" font-size="19">My Portal</text>
<text x="40" y="110" fill="#8aa8ec">หน้าแรก</text>
<rect x="26" y="132" width="148" height="38" rx="9" fill="#8aa8ec"/><text x="40" y="158" font-weight="bold" fill="#0f1730">รายงาน</text>
<text x="40" y="206" fill="#8aa8ec">ตั้งค่า</text>
<rect x="214" y="86" width="520" height="150" rx="14" fill="#2f2615" stroke="#e2b45a" stroke-width="2.2" stroke-dasharray="8 6"/>
<text x="474" y="140" text-anchor="middle" font-weight="bold" fill="#e2b45a" font-size="20">รายงาน (มาจากแอป reports)</text>
<text x="474" y="178" text-anchor="middle" fill="#cfcfcf" font-size="15">กรอบเส้นประสีส้ม = โค้ดจากอีกโปรเจกต์</text>
<text x="474" y="206" text-anchor="middle" fill="#cfcfcf" font-size="15">อีก server (:5174) โหลดมาตอนกดเมนู</text>
</svg>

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
