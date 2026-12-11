# อธิบายให้คนอื่นฟัง

## แบบ 30 วินาที

> Module Federation ทำให้เว็บหนึ่ง import component จากอีกเว็บได้ตอนที่ผู้ใช้กำลังใช้งาน แต่ละทีมจึง deploy ของตัวเองได้โดยไม่ต้อง build เว็บหลักใหม่

## แบบ 3 นาที

1. **ปัญหา:** หลายทีมทำเว็บเดียว ทีมเล็กแก้นิดเดียวต้องรอ build และ deploy ทั้งก้อน
2. **วิธี:** แอปย่อย (remote) สร้างไฟล์สารบัญ `remoteEntry.js` เว็บหลัก (host) โหลดสารบัญตอนเปิดเว็บ แล้วโหลดโค้ดจริงตอนจะใช้
3. **ของร่วม:** React ใช้ชุดเดียวกันผ่าน `shared`
4. **ความเสี่ยง:** remote ล่มได้ จึงต้องมี ErrorBoundary และต้องคุมเวอร์ชันกับความปลอดภัย

## คำถามที่มักโดนถาม

<details>
<summary>ต่างจาก iframe ยังไง</summary>

iframe คือสองหน้าเว็บซ้อนกัน คุยกันได้แค่ส่งข้อความ ส่วน Module Federation โค้ดมารันในหน้าเดียวกัน ส่ง props และฟังก์ชันได้

</details>

<details>
<summary>ต่างจาก npm package ยังไง</summary>

npm รวมโค้ดตอน build ส่วน Module Federation โหลดตอนใช้งาน

</details>

<details>
<summary>ต้องใช้ webpack ไหม</summary>

ไม่ ตั้งแต่ 2.0 ใช้กับ Rspack และ Vite ได้

</details>

<details>
<summary>เว็บช้าลงไหม</summary>

มีคำขอเพิ่ม (สารบัญและไฟล์ของ remote) แต่ถ้า share React และโหลด component เฉพาะตอนใช้ ผลกระทบมักเล็ก ควรวัดจากของจริง

</details>

<details>
<summary>มีข้อเสียอะไร</summary>

ระบบซับซ้อนขึ้น error บางอย่างเจอตอน runtime เท่านั้น ต้องคุมเวอร์ชันร่วม และ debug ข้ามแอปยากกว่า

</details>
