# แยกไฟล์ และทำไมต้อง build

## แยกไฟล์ด้วย export / import

โค้ดยาวขึ้นก็ต้องแยกไฟล์ ไฟล์หนึ่ง **ส่งออก** (`export`) อีกไฟล์ **นำเข้า** (`import`)

`greet.js`

```js
export function greet(count) {
  return "กดไปแล้ว " + count + " ครั้ง";
}
```

แล้วแก้ `main.js` จากบทที่แล้วให้ใช้มัน (เขียนทับทั้งไฟล์)

```js
import { greet } from "./greet.js";

let count = 0;
const title = document.getElementById("title");
const button = document.getElementById("btn");

button.addEventListener("click", () => {
  count = count + 1;
  title.textContent = greet(count);
});
```

หน้าตาและการทำงานเหมือนเดิมทุกอย่าง ต่างแค่ข้อความมาจากอีกไฟล์ ส่วน `index.html` ไม่ต้องแก้ เพราะ browser เห็นแค่ `main.js` แล้วค่อยตามไปขอ `greet.js` เองตามบรรทัด `import`

มี export สองแบบ ซึ่งจะเจอตลอดทั้งเล่ม

| ส่งออก | นำเข้า | ใช้เมื่อ |
|---|---|---|
| `export function greet` | `import { greet } from "./greet.js"` | ไฟล์มีหลายอย่าง ต้องเรียกชื่อให้ตรง (มีปีกกา) |
| `export default App` | `import App from "./App.jsx"` | ไฟล์มีของหลักอย่างเดียว (ไม่มีปีกกา) |

> `import` / `export` คือหัวใจของ Module Federation ด้วย ปกติเรา import จากไฟล์ในโปรเจกต์เดียวกัน Part ถัดไป เราจะ import จาก **อีกเว็บหนึ่ง**

## import แบบ "รอได้"

`import` ที่เห็นข้างบนอยู่ **บนสุดของไฟล์** browser จะโหลด `greet.js` ให้เสร็จก่อนรันโค้ดอื่นของไฟล์ ซึ่งเหมาะกับของที่ต้องใช้แน่ๆ

แต่มี `import` อีกแบบที่เขียนเป็น **ฟังก์ชัน** เรียกตอนไหนก็ได้

```js
button.addEventListener("click", async () => {
  const { greet } = await import("./greet.js");   // ขอไฟล์ตอนนี้ ไม่ใช่ตอนเปิดหน้า
  title.textContent = greet(1);
});
```

| | `import ... from` บนสุดของไฟล์ | `import(...)` เรียกตอนไหนก็ได้ |
|---|---|---|
| ขอไฟล์เมื่อ | ก่อนไฟล์นี้เริ่มรัน | บรรทัดนี้ถูกรัน |
| ได้ผลเมื่อ | พร้อมใช้ทันที | **ต้องรอ** (ใช้ `await`) |
| ถ้าไฟล์โหลดไม่ได้ | หน้าไม่ทำงานเลย | จับ error ตรงนั้นได้ (`try/catch`) |

คำว่า "ต้องรอ" มีเหตุผล: ไฟล์ต้องวิ่งผ่านเครือข่าย ซึ่งใช้เวลาและอาจล้มเหลว จึงได้ผลลัพธ์กลับมา "ทีหลัง" (ในภาษา JavaScript เรียกสิ่งนี้ว่า Promise และ `await` คือการบอกว่า "รอตรงนี้ก่อน") ไม่ต้องรู้ลึกกว่านี้ จำแค่ว่า **`import()` ได้ของกลับมาทีหลัง และอาจพัง**

> จำบรรทัดนี้ไว้ เพราะตัวเอกของเล่มหน้าตาแบบนี้ `import('reports/Reports')` ต่างกันแค่ว่าไฟล์ที่ขอมาจากเว็บอื่น

## แพ็กเกจ และ node_modules

โค้ดที่คนอื่นเขียนไว้ให้ใช้เรียกว่า **แพ็กเกจ** เช่น `react`

- `bun add react` ดาวน์โหลดแพ็กเกจมาไว้ในโฟลเดอร์ `node_modules`
- `package.json` จดว่าโปรเจกต์ใช้แพ็กเกจอะไรบ้าง
- `import ... from "react"` (ไม่มี `./`) แปลว่าเอาจาก `node_modules`

## ทำไมต้อง build

เราอยากเขียนแบบนี้

```jsx
import { useState } from "react";

function App() {
  return <h1>สวัสดี</h1>;
}
```

แต่ browser ติดสองเรื่อง

1. `<h1>` ที่อยู่กลาง JavaScript **ไม่ใช่ JavaScript** (มันคือ JSX) browser อ่านแล้ว error
2. `from "react"` browser **ไม่รู้ว่าไฟล์นี้อยู่ไหน**

จึงต้องมีโปรแกรมแปลก่อนส่งให้ browser ขั้นนี้เรียกว่า **build**

```text
โค้ดที่เราเขียน          build           สิ่งที่ browser ได้
JSX หลายสิบไฟล์   ──▶  แปล + รวม  ──▶   HTML + JS ธรรมดา
+ node_modules          + บีบให้เล็ก       ไม่กี่ไฟล์
```

ในเล่มนี้ใช้ **Vite** เป็นตัว build

## ใครทำอะไร

สามชื่อนี้คนสับสนบ่อย

| ชื่อ | หน้าที่ |
|---|---|
| **Bun** | ติดตั้งแพ็กเกจ และสั่งรันคำสั่ง |
| **Vite** | build และเปิด server ตอนเราพัฒนา |
| **React** | โค้ดที่รันใน browser คอยวาดหน้าจอ |

## เช็กความเข้าใจ

<details>
<summary>ทำไมเปิดไฟล์ .jsx ใน browser ตรงๆ ไม่ได้</summary>

เพราะ JSX ไม่ใช่ JavaScript มาตรฐาน ต้อง build แปลงเป็น JavaScript ธรรมดาก่อน

</details>
