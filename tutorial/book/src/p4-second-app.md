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

<svg viewBox="0 0 760 270" role="img" aria-label="portal กับ reports ยังไม่เชื่อมกัน" style="max-width:100%;height:auto;display:block;margin:16px 0;font-family:&quot;Sukhumvit Set&quot;,&quot;Noto Sans Thai&quot;,-apple-system,sans-serif;font-size:16px">
<rect x="10" y="10" width="760" height="250" rx="16" fill="#172023" transform="scale(0.987 1)"/>
<g fill="none" stroke="#8aa8ec" stroke-width="1.6"><rect x="24" y="28" width="330" height="214" rx="14"/><rect x="424" y="28" width="320" height="214" rx="14"/></g>
<text x="40" y="58" font-weight="bold" fill="#8aa8ec" font-size="18">portal :5173</text>
<text x="440" y="58" font-weight="bold" fill="#8aa8ec" font-size="18">reports :5174</text>
<rect x="40" y="72" width="298" height="36" rx="8" fill="#1b233a" stroke="#8aa8ec"/><text x="54" y="96" fill="#8aa8ec">Header</text>
<rect x="40" y="118" width="86" height="110" rx="8" fill="#1b233a" stroke="#8aa8ec"/><text x="54" y="146" fill="#8aa8ec">Sidebar</text>
<rect x="138" y="118" width="200" height="110" rx="10" fill="#2f2615" stroke="#e2b45a" stroke-width="2" stroke-dasharray="7 5"/><text x="238" y="170" text-anchor="middle" fill="#e2b45a" font-weight="bold">ช่องกลาง</text><text x="238" y="194" text-anchor="middle" fill="#cfcfcf" font-size="14">ว่างอยู่</text>
<rect x="440" y="92" width="288" height="110" rx="10" fill="#2f2615" stroke="#e2b45a" stroke-width="2"/><text x="584" y="140" text-anchor="middle" fill="#e2b45a" font-weight="bold">Reports</text><text x="584" y="166" text-anchor="middle" fill="#cfcfcf" font-size="14">หน้ารายงานของทีม B</text>
<g fill="none" stroke="#e2b45a" stroke-width="2" stroke-dasharray="3 5"><path d="M432 147 H348"/></g>
<path d="M348 147 L358 141 V153 Z" fill="#e2b45a"/>
<text x="390" y="132" text-anchor="middle" fill="#e2b45a" font-weight="bold" font-size="22">?</text>
<text x="40" y="262" fill="#8a91a5" font-size="14">ทีม A</text><text x="440" y="262" fill="#8a91a5" font-size="14">ทีม B</text>
</svg>

สองแอปไม่รู้จักกันเลย คำถามคือจะเอา `Reports` ไปใส่ในช่องกลางของ portal ยังไง
