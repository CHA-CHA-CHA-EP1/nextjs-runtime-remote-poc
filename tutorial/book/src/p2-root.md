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
const box = document.getElementById('root')   // 1. หากล่อง (DOM ธรรมดา จาก Part 1)
const root = createRoot(box)                  // 2. บอก React ว่า "กล่องนี้เป็นของเธอ"
root.render(<App />)                          // 3. "วาด App ลงไป"
```

- **`getElementById`** ไม่ใช่ของ React เป็นคำสั่งของ browser ที่เราใช้ไปแล้วใน Part 1
- **`createRoot`** สร้างตัวจัดการของ React ที่ดูแลกล่องหนึ่งใบ ของข้างในกล่อง React จัดการ ของนอกกล่อง React ไม่ยุ่ง
- **`render`** บอกว่าจะให้แสดงอะไรในกล่องนั้น

คำว่า `root` เป็นแค่ชื่อ จะตั้งว่า `banana` ก็ได้ ขอแค่สองไฟล์ใช้ชื่อตรงกัน

## ข้างใน createRoot หน้าตาเป็นยังไง (ตัวอย่างจำลอง)

หลายคนสงสัยว่า `createRoot(...).render(...)` ข้างในทำอะไร ใช้ `innerHTML` ยัดข้อความลงกล่องหรือเปล่า ลองเขียนตัวจำลองเล็กๆ ดู **นี่ไม่ใช่โค้ดจริงของ React** แต่เก็บหลักคิดเดียวกัน และรันได้จริง

```js
// ตัวจำลอง: เก็บ "กล่อง" ไว้ แล้วมี render กับ unmount
class Root {
  constructor(container) {
    this.container = container            // จำกล่องที่ได้รับมอบหมาย
  }

  render(element) {
    this.container.textContent = ''       // เอาของเดิมในกล่องออก
    this.container.appendChild(build(element))   // สร้างของใหม่ แล้วใส่กล่อง
  }

  unmount() {
    this.container.textContent = ''       // เก็บกวาด: เอาของที่เราสร้างออก
  }
}

function createRoot(container) {
  return new Root(container)
}

// แปลง "คำอธิบายหน้าตา" (object) เป็น DOM จริง
function build(element) {
  if (typeof element === 'string') return document.createTextNode(element)

  if (typeof element.type === 'function') {            // component คือฟังก์ชัน
    return build(element.type(element.props))          // เรียกมัน แล้วสร้างจากสิ่งที่ได้คืน
  }

  const node = document.createElement(element.type)    // 'h1', 'div', ...
  for (const child of [].concat(element.props.children ?? [])) {
    node.appendChild(build(child))
  }
  return node
}
```

ลองใช้ (ใส่ต่อกันในไฟล์ `<script>` เดียวของ HTML ที่มี `<div id="root"></div>`)

```js
// h ทำหน้าที่แทน JSX: สร้าง object อธิบายหน้าตา
const h = (type, props, ...children) => ({ type, props: { ...props, children } })

function Hello() { return h('h2', null, 'สวัสดี') }
function App() { return h('div', null, h('h1', null, 'Hello World'), h(Hello, null)) }

const root = createRoot(document.getElementById('root'))
root.render(h(App, null))   // ในกล่องได้ <div><h1>Hello World</h1><h2>สวัสดี</h2></div>
root.unmount()              // กล่องว่างอีกครั้ง
```

### เห็นอะไรจากตัวจำลองนี้

```text
createRoot(box)
   │
   ▼
Root { container: box }          ← "ตัวจัดการ" หนึ่งตัวต่อหนึ่งกล่อง
   ├── render(element)  → แปลง element เป็น DOM แล้ววางลงใน container
   └── unmount()        → เอาของที่ตัวเองสร้างออกจาก container
```

| ข้อสงสัย | คำตอบ |
|---|---|
| `createRoot` ทำอะไรจริงๆ | แค่ **จำว่ากล่องไหนเป็นของเรา** แล้วคืนตัวจัดการที่มี `render` กับ `unmount` |
| `render` ใช้ `innerHTML` ไหม | ตัวจำลองไม่ใช้ และ React จริงก็ไม่วาดหน้าด้วยการยัดข้อความ HTML แต่ **สร้าง node ทีละตัว** (`createElement`, `appendChild`) แล้วต่อเข้ากล่อง |
| JSX เกี่ยวตรงไหน | JSX ถูกแปลงเป็น object อธิบายหน้าตา (เหมือนที่ `h(...)` ในตัวอย่างสร้าง) `render` รับ object นี้ ไม่ได้รับข้อความ HTML |
| component คือ | ฟังก์ชันที่ถูกเรียกเพื่อให้ได้ object หน้าตา (บรรทัด `element.type(element.props)`) |
| ของเดิมในกล่องล่ะ | ถูกแทนที่ด้วยของที่ React วาด จึงควรให้กล่องว่างไว้ (ตามที่ `index.html` ทำ) |

### ตัวจริงมีอะไรเพิ่มจากตัวจำลอง

ตัวจำลองวาดใหม่ทั้งหมดทุกครั้งที่เรียก `render` ส่วน React จริงทำเพิ่มอีกหลายอย่าง

- **เทียบของเก่ากับของใหม่** แล้วแก้ DOM เฉพาะจุดที่เปลี่ยน (ที่บท [State](p2-state.md) เรียกว่า "แก้ DOM เฉพาะตัวเลขที่เปลี่ยน")
- **จำ state** ของแต่ละ component ไว้ในที่เก็บภายใน
- **จัดการเหตุการณ์** เช่น `onClick` และจัดลำดับว่าจะวาดอะไรก่อนหลัง

แต่ทั้งหมดนี้ยืนอยู่บนแกนเดียวกับตัวจำลอง คือ **รับกล่อง แล้วจัดการสิ่งที่อยู่ในกล่อง**

### ทำไมเรื่องนี้สำคัญกับ Module Federation

เมื่อ `createRoot` แค่ "จำกล่อง" ก็แปลว่า

- **กล่องใบไหนก็ได้**: remote ไม่จำเป็นต้องรู้ว่ากล่องมาจากไหน แค่ได้ `box` ก็ `createRoot(box).render(...)` ได้ ([ท่า 4: Mount / Unmount](p7-mount.md))
- **กี่ตัวก็ได้ แยกกัน**: แต่ละ `Root` จำกล่องของตัวเอง สองตัวบนกล่องคนละใบไม่ยุ่งกัน แต่สอง `Root` บนกล่องใบเดียวกันจะแย่งกันจัดการ จึงต้องสร้างกล่องใหม่ทุกครั้ง
- **`unmount` มีไว้เก็บกวาด**: ถ้าไม่เรียก สิ่งที่ remote สร้างค้างอยู่ในกล่อง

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

## จำข้อนี้ไว้สำหรับ Part ถัดไป

> `createRoot` รับ **กล่องใบไหนก็ได้** และเรียก **กี่ครั้งก็ได้**
>
> Module Federation ท่าหนึ่งก็แค่ให้เว็บหลักเตรียมกล่องว่างไว้ แล้วให้อีกเว็บมาเรียก `createRoot` ใส่กล่องนั้น

## เช็กความเข้าใจ

<details>
<summary>ถ้าเขียน &lt;h1&gt;ร้านของฉัน&lt;/h1&gt; ไว้เหนือ div root ใน index.html จะเกิดอะไร</summary>

หัวข้อนั้นแสดงตามปกติและ React ไม่แตะมัน เพราะอยู่นอกกล่องที่ยกให้ React

</details>
