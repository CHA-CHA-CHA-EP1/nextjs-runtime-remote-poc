# สร้างโปรเจกต์ และรู้จักทุกไฟล์

## สร้าง

```bash
bun create vite@latest my-first-app --template react --no-interactive
```

| ส่วนของคำสั่ง | แปลว่า |
|---|---|
| `bun create vite@latest` | เรียกตัวสร้างโปรเจกต์ของ Vite รุ่นล่าสุด |
| `my-first-app` | ชื่อโฟลเดอร์ |
| `--template react` | ขอแม่แบบที่ใช้ React |
| `--no-interactive` | ไม่ต้องถามคำถาม ใช้ค่าปกติ |

จากนั้น

```bash
cd my-first-app
```

```bash
bun install
```

```bash
bun run dev
```

- `cd` เข้าไปในโฟลเดอร์
- `bun install` ดาวน์โหลดแพ็กเกจตามรายการใน `package.json`
- `bun run dev` เปิด server สำหรับพัฒนา

เปิด `http://localhost:5173` จะเห็นหน้าต้อนรับ

![หน้าต้อนรับของ Vite](img/02-template.png)

`localhost` คือ "เครื่องของฉันเอง" ส่วน `5173` คือเลข **port** เหมือนเลขห้อง เครื่องเดียวเปิดได้หลาย server ถ้าใช้คนละเลข จำเรื่องนี้ไว้ Part ถัดไป เราจะเปิดสองเว็บพร้อมกัน

## ได้ไฟล์อะไรมาบ้าง

```text
my-first-app/
├── index.html          ← หน้า HTML หน้าเดียวของทั้งแอป
├── package.json        ← ชื่อโปรเจกต์ คำสั่ง และแพ็กเกจที่ใช้
├── vite.config.js      ← ตั้งค่า Vite
├── bun.lock            ← จดเวอร์ชันจริงที่ติดตั้ง (ไม่ต้องแก้เอง)
├── node_modules/       ← แพ็กเกจที่ดาวน์โหลดมา (ไม่ต้องแตะ)
├── public/             ← ไฟล์ที่ส่งให้ browser ตรงๆ เช่น ไอคอน
└── src/                ← โค้ดของเรา
    ├── main.jsx        ← จุดเริ่มทำงาน
    ├── App.jsx         ← component หลัก
    ├── App.css, index.css
    └── assets/         ← รูปภาพ
```

## package.json

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.3.0",
    "vite": "^8.4.0"
  }
}
```

(ตัดบางบรรทัดออกให้อ่านง่าย)

- `scripts` คือชื่อย่อของคำสั่ง พิมพ์ `bun run dev` เท่ากับรัน `vite`
- `dependencies` ของที่ต้องใช้ตอนเว็บทำงานจริง
- `devDependencies` ของที่ใช้เฉพาะตอนพัฒนาและ build

### ทำไมมีทั้ง react และ react-dom

| แพ็กเกจ | หน้าที่ |
|---|---|
| `react` | แกนกลาง: component, state คิดว่าหน้าจอควรเป็นแบบไหน |
| `react-dom` | เอาผลนั้นไปเขียนลง DOM ของ browser |

แยกกันเพราะ React เอาไปใช้ที่อื่นที่ไม่ใช่เว็บได้ด้วย เช่น แอปมือถือ

## vite.config.js

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

Vite เองไม่รู้จัก React บรรทัด `plugins: [react()]` คือการเสริมความสามารถให้มันแปลง JSX ได้ ตอนทำ Module Federation เราจะเพิ่มของอีกตัวในรายการนี้

## เช็กความเข้าใจ

<details>
<summary>ลบโฟลเดอร์ node_modules ทิ้ง จะกู้คืนยังไง</summary>

รัน `bun install` อีกครั้ง มันอ่านรายการจาก `package.json` แล้วดาวน์โหลดใหม่

</details>
