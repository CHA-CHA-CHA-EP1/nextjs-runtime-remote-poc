# เบื้องหลัง: เกิดอะไรตอนเปิดเว็บ

ไม่ต้องจำ แต่ถ้าเข้าใจจะ debug ได้ และตอบคำถามคนอื่นได้

## ลำดับเหตุการณ์

```text
ตอนเปิด portal
 1. browser โหลด index.html และ JS ของ portal
 2. Module Federation runtime เริ่มทำงาน
 3. โหลด http://localhost:5174/remoteEntry.js     ← สารบัญของ reports
 4. สองฝั่งตกลงกันเรื่อง shared: "React ใช้ตัวไหน"
 5. portal วาดหน้าแรก

ตอนกดเมนู "รายงาน"
 6. เจอ import('reports/Reports')
 7. ถามสารบัญว่า ./Reports อยู่ไฟล์ไหน
 8. โหลดไฟล์โค้ดนั้นจาก :5174
 9. ได้ฟังก์ชัน Reports กลับมา
10. React ของ portal วาดมันลงช่องกลาง
```

สารบัญมาตั้งแต่เปิดเว็บ ส่วน **โค้ดของ component มาตอนที่ต้องใช้จริง**

## จุดสำคัญ

ข้อ 9 คือหัวใจ สิ่งที่ได้ข้ามมา **เป็นฟังก์ชัน JavaScript ธรรมดา** จำได้ไหมว่า component คือฟังก์ชัน portal จึงเรียกใช้ได้เหมือนเป็นของตัวเอง ส่ง props ได้ ส่งฟังก์ชันเข้าไปก็ได้

## ถ้าไม่มี Module Federation จะเขียนเองยังไง

เวอร์ชันของเล่น เพื่อให้เห็นว่าไม่ใช่เวทมนตร์

```js
// browser โหลด module จาก URL ได้อยู่แล้ว
const remote = await import('http://localhost:5174/some-file.js')
const Reports = remote.default
```

ที่ขาดคือ: รู้ได้ยังไงว่าไฟล์ชื่ออะไร (มี hash) และทำยังไงให้ใช้ React ตัวเดียวกัน สองข้อนี้คือสิ่งที่ `remoteEntry.js` กับ `shared` แก้ให้
