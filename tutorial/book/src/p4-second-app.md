# สร้างแอปที่สอง

## เรื่องสมมติ

บริษัทโตขึ้น หน้ารายงานมี **อีกทีมดูแล**

- ทีม A ดูแล portal (header, เมนู, หน้าแรก)
- ทีม B ดูแลหน้ารายงาน

ทีม B อยากแก้แล้วปล่อยของตัวเองได้เลย ไม่ต้องรอทีม A

ดังนั้นหน้ารายงานจึงแยกเป็นอีกโปรเจกต์ ชื่อ `reports`

## สร้างโปรเจกต์

ออกมาอยู่นอกโฟลเดอร์ `my-portal` แล้วสร้างข้างๆ กัน

```bash
bun create vite@latest reports --template react --no-interactive
```

```bash
cd reports
```

```bash
bun install
```

ล้างแม่แบบเหมือนเดิม (ลบ CSS, `assets` และบรรทัด `import './index.css'`)

## เขียนหน้ารายงาน

`src/Reports.jsx`

```jsx
import { useState } from 'react'

function Reports() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ border: '2px dashed #f59e0b', padding: 16 }}>
      <h2>รายงาน (มาจากแอป reports)</h2>
      <p>ยอดขายวันนี้: 12,500 บาท</p>
      <button onClick={() => setCount(count + 1)}>กดไปแล้ว {count} ครั้ง</button>
    </div>
  )
}

export default Reports
```

เส้นประสีส้มใส่ไว้ให้ดูออกว่า "ชิ้นนี้มาจากอีกแอป" ตอนมันไปโผล่ใน portal

`src/App.jsx`

```jsx
import Reports from './Reports.jsx'

function App() {
  return <Reports />
}

export default App
```

## ให้ใช้คนละ port

portal ใช้ 5173 อยู่ ให้ reports ใช้ 5174 โดยแก้ `vite.config.js`

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
})
```

`strictPort: true` แปลว่าถ้า 5174 ไม่ว่าง ให้ error ไปเลย อย่าแอบเปลี่ยนเลข เพราะอีกเดี๋ยว portal ต้องรู้เลขที่แน่นอน

```bash
bun run dev
```

เปิด `http://localhost:5174` จะเห็นหน้ารายงาน ทีม B พัฒนาและทดสอบของตัวเองได้โดยไม่ต้องมี portal

## ตอนนี้มีอะไร

```text
┌─ portal :5173 ──┐        ┌─ reports :5174 ─┐
│ Header          │        │ Reports         │
│ Sidebar         │   ??   │                 │
│ ช่องกลาง          │ ◀───── │                 │
└─────────────────┘        └─────────────────┘
   ทีม A                       ทีม B
```

สองแอปไม่รู้จักกันเลย คำถามคือจะเอา `Reports` ไปใส่ในช่องกลางของ portal ยังไง
