# ลองทำให้พังทีละอย่าง

ผ่านมาถึงตรงนี้ ทุกอย่างทำงานแล้ว บทนี้จงใจทำให้พังทีละจุด เพื่อให้รู้จัก **หน้าตาของ error แต่ละแบบ** คนที่เคยเห็นอาการมาก่อน จะไล่ปัญหาจริงได้เร็วกว่ามาก และตอบได้เมื่อมีคนถามว่า "ถ้าผิดตรงนี้จะเป็นยังไง"

ทำทีละข้อ แล้วคืนค่ากลับก่อนข้อถัดไป หน้ารายงานในทุกข้อนี้ครอบด้วย ErrorBoundary แล้ว (บท [ถ้า remote ล่ม](p6-fallback.md)) จึงเห็นข้อความสำรองแทนจอขาว ส่วนรายละเอียดของ error ให้ดูที่ Console (F12)

## ตารางสรุป

| # | ทำให้พังยังไง | อาการที่เห็น | สาเหตุ |
|---|---|---|---|
| 1 | ลบ `shared` ออกจากฝั่งใดฝั่งหนึ่ง | ขึ้นข้อความสำรอง Console: `Cannot read properties of null (reading 'useState')` | React สองชุด hook คุยกับ React ผิดตัว (บท [State](p2-state.md)) |
| 2 | สะกดชื่อที่ expose ผิด เช่น `reports/Reportz` | ขึ้นข้อความสำรอง Console: `Module ./Reportz does not exist in container` | ชื่อที่ขอไม่มีในสารบัญของ remote |
| 3 | สะกดชื่อ remote ผิด เช่น `reportz/Reports` | `build` ค้างรอราวสิบวินาทีพร้อมคำเตือนว่ามีโมดูลที่หาไม่เจอ แต่ยังสร้างไฟล์ได้ ตอนกดเมนู Console: `Failed to resolve module specifier 'reportz/Reports'` | ชื่อไม่อยู่ใน `remotes` ของ host เลยถูกมองเป็นชื่อแพ็กเกจธรรมดา |
| 4 | ปิด server ของ remote | ขึ้นข้อความสำรอง Console: `Failed to load script resources. #RUNTIME-008` | โหลดไฟล์สารบัญไม่ได้ (ระบบอาจลองซ้ำหลายครั้งก่อนยอมแพ้) |
| 5 | ให้ remote เปิดคนละ port กับที่ host จดไว้ | เหมือนข้อ 4 | URL ที่จดไว้ไม่มีใครตอบ |
| 6 | ให้ server ของ remote ไม่ส่ง header CORS | ขึ้นข้อความสำรอง Console: `blocked by CORS policy: No 'Access-Control-Allow-Origin' header` | origin ต่างกัน และฝั่ง remote ไม่อนุญาต (บท [origin](p1-origin.md)) |
| 7 | เอา ErrorBoundary ออก แล้วทำข้อ 4 | จอว่างทั้งหน้า | ไม่มีใครรับ error ([ให้หน้าหนึ่งพัง](p3-crash.md)) |

## วิธีทำแต่ละข้อ

**ข้อ 1:** ใน `vite.config.js` ของ `my-portal` (หรือของ `reports`) ลบบล็อก `shared: { ... }` ออก build ใหม่ทั้งสองฝั่ง (`bun run build`) แล้วรันแบบ preview (`bun run preview`) ลบแล้วเปิดดูที่ Console

**ข้อ 2:** ใน `my-portal/src/pages/Reports.jsx` แก้เป็น `import('reports/Reportz')` แล้ว build ใหม่

**ข้อ 3:** แก้เป็น `import('reportz/Reports')` (ตัว `z` ต่างจาก `reports`) แล้ว build ใหม่ สังเกตว่ากว่าจะ build เสร็จนานกว่าปกติ นั่นคือสัญญาณ

**ข้อ 4–5:** ปิด terminal ของ `reports` (Ctrl+C) หรือเปลี่ยนพอร์ตของมัน แล้วรีเฟรช portal

**ข้อ 6:** ใช้ server เล็กๆ ที่เตรียมไว้ใน `code/tools/static-server.mjs` เสิร์ฟ `dist` ของ reports โดยไม่ส่ง CORS

```bash
cd reports && bun run build
node ../tools/static-server.mjs dist 5174
```

(หยุด `bun run preview` ของ reports ก่อน เพราะใช้พอร์ตเดียวกัน) แล้วเปิด portal ที่ 5173 ถ้าอยากให้หายพัง รันซ้ำโดยเติม `cors http://localhost:5173` ต่อท้าย (`node ../tools/static-server.mjs dist 5174 cors http://localhost:5173`)

**ข้อ 7:** ลบการครอบ `<ErrorBoundary>` ใน `Reports.jsx` ชั่วคราว ปิด reports แล้วรีเฟรช

## ที่ควรสังเกตจากทั้งชุด

- error ส่วนใหญ่ **เจอตอนผู้ใช้กดเมนู ไม่ใช่ตอน build** (ข้อ 2, 4, 5, 6) เป็นสาเหตุที่ Part 9 ย้ำเรื่องทดสอบสัญญา
- ข้อความ error แทบทุกข้อ **บอกตรงๆ** ว่าอะไรผิด ถ้าอ่าน Console บรรทัดแรก
- ข้อ 4 กับ 5 หน้าตาเหมือนกัน แต่ต่างกันที่ต้นเหตุ ต้องเช็กทั้งสถานะของ server และที่อยู่ที่ host จดไว้
- ข้อ 1 อาการ "ข้อความสำรอง" ทำให้อ่านผิดว่า remote ล่ม ทั้งที่จริงเป็นเรื่องเวอร์ชัน ต้องดู Console เสมอ ไม่เดาจากหน้าจอ

## เช็กความเข้าใจ

<details>
<summary>หน้าขึ้นข้อความสำรองเหมือนกัน แต่ Console ต่างกัน ข้อความ <code>RUNTIME-008</code> กับ <code>blocked by CORS policy</code> ชี้ไปที่อะไร</summary>

`RUNTIME-008` บอกว่าโหลดไฟล์สารบัญไม่ได้ ซึ่งมักเพราะ server ปลายทางปิดหรือ URL ผิด ส่วน `blocked by CORS policy` บอกว่า server ปลายทางตอบได้ แต่ไม่ส่ง header อนุญาต origin ของเรา ต้องแก้ที่ฝั่ง remote

</details>

<details>
<summary>ทำไมการสะกดชื่อ remote ผิดถึงไม่ทำให้ build ล้ม</summary>

เพราะ host ไม่รู้ว่าชื่อนั้นควรเป็น remote หรือแพ็กเกจธรรมดา จึงปล่อยผ่านไปรอดูตอนรัน ผลคือเรารู้ตอนผู้ใช้กดเมนู ไม่ใช่ตอน build นี่คือเหตุผลหนึ่งที่ต้องมีการทดสอบสัญญาและทดสอบรวม

</details>
