# State: ให้หน้าจอจำค่าได้

## ลองแบบตัวแปรธรรมดาก่อน (จะไม่ทำงาน)

```jsx
function Hello({ name }) {
  let count = 0

  return (
    <button onClick={() => { count = count + 1 }}>
      {name} กดไปแล้ว {count} ครั้ง
    </button>
  )
}
```

กดกี่ครั้งก็เป็น 0 เพราะ

1. `count` เปลี่ยนจริง แต่ **ไม่มีใครบอก React** ให้วาดใหม่
2. ถึงวาดใหม่ ฟังก์ชันก็ถูกเรียกใหม่ แล้ว `let count = 0` ก็เริ่มที่ 0 อีก

## ใช้ useState

```jsx
import { useState } from 'react'

function Hello({ name }) {
  const [count, setCount] = useState(0)

  return (
    <div>
      <h2>สวัสดี {name}</h2>
      <button onClick={() => setCount(count + 1)}>กดไปแล้ว {count} ครั้ง</button>
    </div>
  )
}

export default Hello
```

![Component สองชิ้น](img/02-component.png)

| ส่วน | คืออะไร |
|---|---|
| `useState(0)` | ขอให้ React จำค่าไว้หนึ่งค่า เริ่มที่ 0 |
| `count` | ค่าปัจจุบัน |
| `setCount` | ฟังก์ชันเปลี่ยนค่า **และสั่งให้วาดใหม่** |

## เกิดอะไรตอนกดปุ่ม

```text
กดปุ่ม → setCount(1) → React จำว่าค่าใหม่คือ 1
       → React เรียก Hello() อีกรอบ → useState คืน 1
       → ได้ JSX ใหม่ → เทียบกับของเก่า
       → แก้ DOM เฉพาะตัวเลขที่เปลี่ยน
```

เทียบกับ Part 1 ที่ต้องเขียน `title.textContent = ...` เอง ตอนนี้เราแค่เปลี่ยนค่า React แก้ DOM ให้

## แต่ละชิ้นจำของตัวเอง

กดปุ่มของสมชาย ตัวเลขของสมหญิงไม่ขยับ เพราะ `<Hello />` แต่ละชิ้นมี state แยกกัน

## React จำ state ไว้ที่ไหน

ตัวแปรธรรมดาใน `Hello` หายทุกครั้งที่ฟังก์ชันถูกเรียกใหม่ แล้ว `count` ที่เห็นข้างบนรอดมาได้ยังไง

คำตอบ: **ค่านั้นไม่ได้อยู่ใน `Hello`** แต่อยู่ในที่เก็บภายในของ React เอง เมื่อ React กำลังวาด component ตัวไหน มันจดไว้ว่า "ตอนนี้กำลังวาดตัวนี้" แล้ว `useState(0)` ที่เราเรียกก็แค่ไปถาม React ว่า "ขอค่าช่องถัดไปของตัวที่กำลังวาดอยู่"

```text
React กำลังวาด Hello(สมชาย)
   └── useState(0) ถาม React ──▶ "ช่องที่ 1 ของ Hello(สมชาย) ตอนนี้คือ 3"
```

ผลที่ตามมามีข้อเดียวที่ต้องจำ: **`useState` ต้องคุยกับ React ตัวเดียวกับที่กำลังวาดหน้าจออยู่** ถ้ามี React สองชุดในหน้าเดียว แล้ว `useState` ของชุด B ไปถามชุด B ที่ไม่ได้กำลังวาดอะไรเลย มันก็ไม่มีคำตอบ และ error ใน Console

ข้อความ error มักเป็น `Invalid hook call` (ตอน dev) หรือ `Cannot read properties of null (reading 'useState')` (ไฟล์ที่ build แล้ว) แต่สาเหตุเดียวกัน นี่คือรากของเรื่อง `shared` และ `singleton` ใน Part 5

## คำว่า Hook

ฟังก์ชันที่ขึ้นต้นด้วย `use` เช่น `useState` เรียกว่า **hook** ต้องเรียกที่ชั้นบนสุดของ component เสมอ ห้ามเรียกใน `if` หรือลูป เพราะ React จำ state ตาม **ลำดับ** ที่เรียก

## เช็กความเข้าใจ

<details>
<summary>ทำไมต้องใช้ setCount แทนการเขียน count = count + 1</summary>

เพราะ `setCount` ทำสองอย่าง คือจำค่าใหม่ และบอก React ให้วาดใหม่ ส่วนการแก้ตัวแปรตรงๆ React ไม่รู้เรื่อง

</details>
