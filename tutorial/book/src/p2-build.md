# Build แล้วได้อะไร

`bun run dev` ใช้ตอนเขียนโค้ด ตอนจะเอาขึ้นใช้จริงต้อง **build**

```bash
bun run build
```

จะได้โฟลเดอร์ `dist/`

```text
dist/
├── index.html
├── favicon.svg
└── assets/
    └── index-BSzr3fLa.js     ← โค้ดเรา + React รวมเป็นไฟล์เดียว
```

เปิด `dist/index.html` จะเห็นว่า Vite แก้ให้

```html
<head>
  ...
  <script type="module" crossorigin src="/assets/index-BSzr3fLa.js"></script>
</head>
<body>
  <div id="root"></div>
</body>
```

จาก `/src/main.jsx` กลายเป็นไฟล์ที่ build แล้ว ส่วนกล่อง `root` ยังอยู่เหมือนเดิม

## ตัวอักษรแปลกๆ ในชื่อไฟล์

`BSzr3fLa` คือ **hash** คำนวณจากเนื้อหาไฟล์ แก้โค้ดแล้ว build ใหม่ ชื่อจะเปลี่ยน browser จึงรู้ว่าต้องโหลดใหม่ ไม่ใช้ของเก่าที่เก็บไว้

## dist คือของที่เอาขึ้น server

โฟลเดอร์นี้มีแค่ HTML กับ JS เอาไปวางที่ไหนที่ส่งไฟล์ได้ก็ใช้งานได้ เช่น S3 ไม่ต้องมี `node_modules` หรือโค้ดใน `src` ตามไป

ลองเปิดผลที่ build แล้วในเครื่อง

```bash
bun run preview
```

## dev กับ build ต่างกันยังไง

| | `bun run dev` | `bun run build` |
|---|---|---|
| ใช้เมื่อ | กำลังเขียนโค้ด | จะเอาขึ้นใช้จริง |
| ได้อะไร | server ที่อัปเดตทันทีเมื่อบันทึก | โฟลเดอร์ `dist/` |
| ขนาดไฟล์ | ไม่สนใจ | บีบให้เล็กที่สุด |

## เช็กความเข้าใจ

<details>
<summary>แก้โค้ดใน src แล้ว เว็บจริงบน server เปลี่ยนตามไหม</summary>

ไม่ ต้อง build ใหม่ แล้วเอา `dist/` ชุดใหม่ขึ้นไปแทน จำข้อนี้ไว้ เพราะเป็นต้นเหตุของปัญหาที่ Module Federation มาแก้

</details>
