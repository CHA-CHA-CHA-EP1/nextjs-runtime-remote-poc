# id="root" กับ createRoot

สองอย่างนี้มีมาให้ทุกโปรเจกต์ คนส่วนใหญ่ไม่เคยแตะ แต่เป็นเรื่องที่สำคัญที่สุดสำหรับเข้าใจ Module Federation

## index.html: มีกล่องเปล่ากล่องเดียว

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>my-first-app</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

ใน `<body>` ไม่มีเนื้อหาเลย มีแค่

1. `<div id="root"></div>` กล่องว่าง
2. `<script>` ที่สั่งให้รัน `main.jsx`

**ทุกอย่างที่เห็นบนจอ JavaScript เป็นคนสร้างแล้วใส่ลงในกล่องนี้**

## main.jsx: ยกกล่องให้ React

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

บรรทัดยาวนั้นคือสามขั้น เขียนแยกจะเป็นแบบนี้

```jsx
const box = document.getElementById('root')   // 1. หากล่อง (DOM ธรรมดา จากภาค 1)
const root = createRoot(box)                  // 2. บอก React ว่า "กล่องนี้เป็นของเธอ"
root.render(<App />)                          // 3. "วาด App ลงไป"
```

- **`getElementById`** ไม่ใช่ของ React เป็นคำสั่งของ browser ที่เราใช้ไปแล้วในภาค 1
- **`createRoot`** สร้างตัวจัดการของ React ที่ดูแลกล่องหนึ่งใบ ของข้างในกล่อง React จัดการ ของนอกกล่อง React ไม่ยุ่ง
- **`render`** บอกว่าจะให้แสดงอะไรในกล่องนั้น

คำว่า `root` เป็นแค่ชื่อ จะตั้งว่า `banana` ก็ได้ ขอแค่สองไฟล์ใช้ชื่อตรงกัน

## ภาพรวมตั้งแต่เปิดเว็บ

```text
1. Browser โหลด index.html      →  เห็นหน้าขาว (กล่องว่าง)
2. Browser โหลดและรัน main.jsx
3. createRoot ยึดกล่อง #root
4. render(<App />)              →  React สร้าง DOM ใส่ในกล่อง
5. หน้าจอแสดงเนื้อหา
```

## StrictMode คืออะไร

ตัวช่วยจับบั๊ก ทำงานเฉพาะตอนพัฒนา โดยตั้งใจรันบางอย่างซ้ำสองรอบเพื่อให้ปัญหาโผล่ ถ้าเห็น `console.log` ออกสองครั้ง สาเหตุมักเป็นอันนี้

## ลองทำให้พัง

แก้ `index.html` จาก `id="root"` เป็น `id="app"` โดยไม่แก้ `main.jsx` หน้าจะขาว และใน Console (กด F12) ขึ้น

```text
Uncaught Error: Target container is not a DOM element.
```

แปลว่า "กล่องที่ส่งมาไม่มีอยู่จริง" เพราะ `getElementById('root')` หาไม่เจอ แก้กลับแล้วหน้าจะมาเหมือนเดิม

## จำข้อนี้ไว้สำหรับภาคหลัง

> `createRoot` รับ **กล่องใบไหนก็ได้** และเรียก **กี่ครั้งก็ได้**
>
> Module Federation ท่าหนึ่งก็แค่ให้เว็บหลักเตรียมกล่องว่างไว้ แล้วให้อีกเว็บมาเรียก `createRoot` ใส่กล่องนั้น

## เช็กความเข้าใจ

<details>
<summary>ถ้าเขียน &lt;h1&gt;ร้านของฉัน&lt;/h1&gt; ไว้เหนือ div root ใน index.html จะเกิดอะไร</summary>

หัวข้อนั้นแสดงตามปกติและ React ไม่แตะมัน เพราะอยู่นอกกล่องที่ยกให้ React

</details>
