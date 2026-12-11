# สร้างโปรเจกต์สองอัน

Part 7 เล่าท่า Mount ในเชิงแนวคิดแล้ว Part 7.1 ลงมือทำท่านี้ **ตั้งแต่ศูนย์ ไม่ใช้ library ของ Module Federation** เพื่อให้เห็นว่าแก่นของมันคืออะไร และ library ช่วยอะไรเราบ้าง (ตอนท้ายมีตารางเทียบ)

สถานการณ์คือโจทย์ที่เจอบ่อย: องค์กรมี **portal เก่า** อยู่แล้ว เราเป็นอีกทีมที่อยากทำหน้ารายงานเป็นของตัวเอง แยก repo แยก pipeline แยก deploy และขอให้เจ้าของ portal แก้เพียง **เพิ่มช่องว่างให้หนึ่งช่อง**

> **ข้อควรรู้:** สิ่งที่ทำใน Part 7.1 ไม่ใช่ Module Federation ตามนิยามของ library แต่เป็น **หลักการเดียวกัน** (โหลดโค้ดจากอีกเว็บมารันตอนต้องใช้) โค้ดทั้งหมดลองรันแล้ว อยู่ที่ `code/mount-no-lib`

## แก่นของเรื่อง

เราใช้ความสามารถที่ browser มีให้อยู่แล้ว คือ `import()` ที่เรียกตอนไหนก็ได้ (บท [แยกไฟล์ด้วย lazy](p2-split.md)) และมันรับ **URL เต็มของเว็บอื่น** ได้ ถ้าเว็บนั้นอนุญาต (CORS ตามบท [origin](p1-origin.md)) ไฟล์ JavaScript แบบ module ส่งออกฟังก์ชันได้ ดังนั้น

```text
remote (reports-remote)                      host (my-old-portal)
  ไฟล์ reports.js                             หน้าเว็บเก่า (HTML ธรรมดาก็ได้)
  export function mount(el, props)  ◀──────  import('http://.../reports.js')
                                             mod.mount(กล่อง, ของที่ส่งเข้าไป)
```

แค่นี้คือทั้งหมดของท่า Mount ที่เหลือคือรายละเอียด ซึ่งจะไล่ไปทีละบท

## โปรเจกต์ที่ 1: reports-remote

โปรเจกต์ของทีมเรา เป็น React + Vite เหมือน Part 2 สร้างในโฟลเดอร์ใหม่ชื่อ `mount-no-lib`

```bash
mkdir mount-no-lib && cd mount-no-lib
bun create vite@latest reports-remote --template react --no-interactive
cd reports-remote
bun install
```

(คำสั่งนี้เหมือนบท [สร้างโปรเจกต์](p2-create.md) ทุกอย่าง) แล้วเตรียมที่ว่าง ลบไฟล์ตัวอย่างที่ Vite สร้างให้ซึ่งเราไม่ใช้

```bash
rm -r src/App.jsx src/App.css src/index.css src/assets public
```

และลบบรรทัด `<link rel="icon" ... />` ใน `index.html` ออกด้วย (ไฟล์ที่มันชี้ถูกลบไปแล้ว) ตอนนี้ `src/` ว่างเกือบหมด เราจะเขียนใหม่ในบทถัดไป

## โปรเจกต์ที่ 2: my-old-portal

นี่คือ "portal เก่า" ไม่มี React ไม่มี build เป็นแค่หน้า HTML ธรรมดา กลับขึ้นไปที่โฟลเดอร์ `mount-no-lib` แล้วสร้าง

```bash
cd ..
mkdir my-old-portal
```

สร้างไฟล์ `my-old-portal/index.html`

```html
<!doctype html>
<html lang="th">
  <head>
    <meta charset="UTF-8" />
    <title>My Old Portal</title>
  </head>
  <body>
    <h1>My Old Portal</h1>
    <p>หน้าเว็บเก่า เขียนด้วย HTML ธรรมดา ไม่มี React ไม่มี build</p>

    <button id="open">เปิดรายงาน</button>
    <button id="close">ปิดรายงาน</button>

    <div id="slot"></div>
  </body>
</html>
```

`<div id="slot">` คือ **ช่องว่างหนึ่งช่อง** ที่ขอให้เจ้าของ portal เพิ่ม ส่วนปุ่มสองปุ่มเป็นตัวแทนของ "ผู้ใช้เข้าหน้ารายงาน" และ "ผู้ใช้ออกจากหน้ารายงาน" ในระบบจริง (ที่ปกติคือการกดเมนู) ตอนนี้ปุ่มยังไม่ทำอะไร

## รันดูทีละอัน

โฟลเดอร์ตอนนี้เป็นแบบนี้

```text
mount-no-lib/
├── reports-remote/     ← โปรเจกต์ของเรา (React + Vite)
└── my-old-portal/      ← portal เก่า (HTML ธรรมดา)
```

เสิร์ฟ portal ด้วย server เล็กๆ ที่เตรียมไว้ในเล่ม (`code/tools/static-server.mjs` ตัวอย่างนี้สมมติว่า `mount-no-lib` อยู่ในโฟลเดอร์ `code/` ของเล่ม จึงอ้าง `../tools/...` ได้ ถ้าวางที่อื่น ให้คัดลอกไฟล์ server ไปไว้ใกล้ๆ แล้วแก้ path)

```bash
node ../tools/static-server.mjs my-old-portal 5173
```

เปิด `http://localhost:5173` จะเห็นหน้า portal ที่มีปุ่มสองปุ่มและช่องว่าง กดแล้วไม่เกิดอะไร ซึ่งถูกต้องแล้ว เพราะ portal กับ remote ยังไม่รู้จักกัน

สองโปรเจกต์ **ต่าง repo ต่างเครื่องมือ รันแยกกัน** (portal ใช้พอร์ต 5173 ส่วน remote เราจะให้ใช้ 5174) นี่คือเป้าหมายของโจทย์ ต่อไปจะทำให้ portal เรียกใช้ของเราได้ โดยแก้ portal เพียงเล็กน้อย

## เช็กความเข้าใจ

<details>
<summary>ทำไม portal เก่าถึงเป็น HTML ธรรมดาได้ ทั้งที่ remote เป็น React</summary>

เพราะท่า Mount ให้ remote พก React มาเอง และวาดลงกล่องที่ host เตรียมให้ host ไม่ต้องรู้ว่าข้างในเป็น React หรืออะไร ขอแค่มีกล่องว่าง (`<div>`) และเรียกฟังก์ชัน `mount` เป็น

</details>

<details>
<summary>"ช่องว่างหนึ่งช่อง" ที่ขอจากเจ้าของ portal คืออะไร และจริงๆ แล้ว portal ต้องแก้อะไรอีก</summary>

ช่องว่างคือ `<div>` ที่จะให้ remote วาดลง นอกจากนั้น portal ต้องเพิ่มโค้ดสั้นๆ ที่เรียก `import(url)` แล้ว `mount` (ขั้นถัดไป) และต้องจัดการเรื่อง CORS ของไฟล์เรา แต่ไม่ต้องแก้ build หรือ framework ของ portal

</details>
