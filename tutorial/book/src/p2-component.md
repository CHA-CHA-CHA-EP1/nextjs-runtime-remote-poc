# หน้าเปล่า, Hello World, Component

## ล้างของเดิมออก

ลบ `src/App.css`, `src/index.css` และโฟลเดอร์ `src/assets` แล้วลบบรรทัด `import './index.css'` ใน `main.jsx`

## หน้าเปล่า

แทนที่ `src/App.jsx` ทั้งไฟล์ด้วย

```jsx
function App() {
  return <div></div>
}

export default App
```

บันทึก หน้าจอจะว่าง ไม่ต้องรีเฟรช Vite อัปเดตให้เอง

## Hello World

```jsx
function App() {
  return <h1>Hello World</h1>
}

export default App
```

![Hello World](img/02-hello.png)

## Component คืออะไร

ดูโค้ดข้างบนดีๆ `App` คือ **ฟังก์ชัน JavaScript ธรรมดา** ที่ return หน้าตาออกมา แค่นั้นคือ component

## JSX คืออะไร

`<h1>Hello World</h1>` ที่อยู่ใน JavaScript เรียกว่า **JSX** หน้าตาเหมือน HTML แต่ตอน build จะถูกแปลงเป็นการเรียกฟังก์ชัน ประมาณนี้

```js
// ที่เราเขียน
<h1 className="title">Hello World</h1>

// ที่ browser ได้ (โดยประมาณ)
jsx("h1", { className: "title", children: "Hello World" })
```

ผลของมันคือ object ธรรมดาที่บอกว่า "อยากได้ h1 ที่ข้างในเขียนว่า Hello World" แล้ว `react-dom` เอาไปสร้าง DOM จริง

ต่างจาก HTML ตรงที่

| HTML | JSX | เหตุผล |
|---|---|---|
| `class="x"` | `className="x"` | `class` เป็นคำสงวนของ JavaScript |
| `onclick="..."` | `onClick={...}` | ส่งฟังก์ชันเข้าไปตรงๆ |
| ใส่ตัวแปรไม่ได้ | `<h1>{name}</h1>` | `{ }` คือช่องเขียน JavaScript |
| มีหลาย element บนสุดได้ | ต้องครอบด้วยอันเดียว | ฟังก์ชัน return ได้ค่าเดียว |

## สร้าง component ของเราเอง

สร้างไฟล์ใหม่ `src/Hello.jsx`

```jsx
function Hello() {
  return <h2>สวัสดี</h2>
}

export default Hello
```

แล้วเรียกใช้ใน `src/App.jsx`

```jsx
import Hello from './Hello.jsx'

function App() {
  return (
    <div>
      <h1>Hello World</h1>
      <Hello />
      <Hello />
    </div>
  )
}

export default App
```

`<Hello />` เหมือนแท็กที่เราประดิษฐ์เอง เรียกสองครั้งก็ได้สองชิ้น

## props: ส่งค่าเข้า component

อยากให้แต่ละชิ้นพูดไม่เหมือนกัน

```jsx
// src/Hello.jsx
function Hello({ name }) {
  return <h2>สวัสดี {name}</h2>
}

export default Hello
```

```jsx
// ใน App.jsx
<Hello name="สมชาย" />
<Hello name="สมหญิง" />
```

**props** คือพารามิเตอร์ของฟังก์ชันนั่นเอง `<Hello name="สมชาย" />` ก็คือ React เรียก `Hello({ name: "สมชาย" })`

## ลองทำให้พัง

เปลี่ยนชื่อเป็นตัวเล็ก `<hello />` จะไม่มีอะไรแสดง และใน Console มีคำเตือนว่าเป็นแท็กที่ browser ไม่รู้จัก เพราะ React ถือว่าชื่อขึ้นต้นตัวเล็กคือแท็ก HTML **ชื่อ component ต้องขึ้นต้นด้วยตัวใหญ่**

## เช็กความเข้าใจ

<details>
<summary>component คืออะไร ตอบประโยคเดียว</summary>

ฟังก์ชันที่รับ props เข้ามา แล้ว return หน้าตา (JSX) ออกไป

</details>
