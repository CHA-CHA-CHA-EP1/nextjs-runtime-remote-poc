# ซ้อมตอบ: คำถามที่โดนถามจริง

บทนี้รวมคำถามที่มักโดนถามเมื่อเสนอหรืออธิบาย Module Federation เรียงจากพื้นฐานไปยาก แต่ละข้อมีคำตอบแบบกระชับ (พูดได้ใน 30 วินาที) และบทที่อ่านต่อ

วิธีใช้: ปิดคำตอบ ตอบออกเสียงก่อน แล้วค่อยเปิดเทียบ

## หมวดพื้นฐาน

<details>
<summary>1. Module Federation คืออะไร พูดให้คนไม่ใช่สายเทคนิคเข้าใจ</summary>

เว็บหลักสามารถ "หยิบ" ชิ้นส่วนจากเว็บอื่นมาแสดงได้ตอนที่ผู้ใช้กำลังเปิดอยู่ ทำให้แต่ละทีมปล่อยงานของตัวเองได้เลย โดยไม่ต้องรอทีมเว็บหลักสร้างและปล่อยใหม่ทั้งก้อน (อุปมาศูนย์อาหารกับร้านค้า: [Part 5](p5-what.md))

</details>

<details>
<summary>2. ต่างจาก iframe ยังไง</summary>

iframe เป็นหน้าต่างอีกบานซ้อนอยู่ในหน้า แยกสนิท คุยกันได้แค่ส่งข้อความ ส่วน Module Federation ดึงโค้ดมารันในหน้าเดียวกัน ส่ง props และฟังก์ชันได้ แต่ไม่มีการกั้นแยก (ดู [Part 4](p4-options.md), [ความเข้าใจผิดข้อ 1](p9-myths.md))

</details>

<details>
<summary>3. ต่างจาก npm package ยังไง</summary>

npm รวมโค้ดตอน build ฝั่งเราจึงต้อง build และ deploy ใหม่ทุกครั้งที่ของเขาเปลี่ยน Module Federation โหลดตอนผู้ใช้เปิดเว็บ ฝั่งเราไม่ต้องแตะ แลกกับปัญหาจะโผล่ตอนใช้งานจริงแทนที่จะเป็นตอน build

</details>

<details>
<summary>4. แล้ว "micro-frontend" ต่างจาก Module Federation ไหม</summary>

Micro-frontend เป็นแนวคิด (แบ่งหน้าบ้านให้หลายทีมดูแลแยก) Module Federation เป็นเครื่องมือหนึ่งที่ทำให้แนวคิดนั้นเป็นจริงได้ ยังมีเครื่องมืออื่น เช่น single-spa หรือ iframe ([Part 5 ประวัติ](p5-history.md))

</details>

<details>
<summary>5. ต้องใช้ webpack ไหม</summary>

ไม่ ตั้งแต่เวอร์ชัน 2.0 ใช้กับ Rspack และ Vite ได้ ในเล่มนี้เราใช้ Vite เป็นหลัก และ POC ใช้ Rspack

</details>

## หมวดเทคนิค

<details>
<summary>6. <code>remoteEntry.js</code> คืออะไร ทำไมชื่อต้องคงที่</summary>

เป็นไฟล์สารบัญที่ remote สร้างตอน build บอกว่ามีอะไรให้ใช้และอยู่ไฟล์ไหน ชื่อคงที่เพราะ host ต้องรู้ล่วงหน้าว่าจะขอไฟล์ชื่ออะไร ส่วนไฟล์โค้ดจริงที่สารบัญชี้ไปมี hash ตามปกติ จึงเปลี่ยนเนื้อหาได้โดย host ไม่ต้องรู้ ([Part 5](p5-what.md), [Cache](p1-cache.md))

</details>

<details>
<summary>7. <code>shared</code> ทำอะไร ถ้าไม่ใส่จะเกิดอะไร</summary>

ให้สองแอปใช้ library ตัวเดียวกัน (เช่น React) แทนที่จะโหลดคนละชุด ถ้าไม่ใส่และท่าที่ใช้คือ Component จะมี React สองชุด hook ไปคุยกับ React ผิดตัวและ error (`Invalid hook call` หรือ `Cannot read properties of null (reading 'useState')`) ([State](p2-state.md))

</details>

<details>
<summary>8. ถ้า host ใช้ React 19 แต่ remote ใช้ React 18 ทำยังไง</summary>

ถ้าท่า Component (ใช้ React ชุดเดียว) จะมีปัญหา ต้องตกลงเวอร์ชันหลักให้ตรงกัน หรือเปลี่ยนไปท่า Mount ที่ไม่แชร์ React ให้ remote วาดเองด้วย React ของตัวเอง แลกกับต้องโหลด React อีกชุด ([ท่า 3](p7-component.md), [ท่า 4](p7-mount.md))

</details>

<details>
<summary>9. Static กับ Runtime ต่างกันยังไง และเลือกยังไง</summary>

Static เขียนที่อยู่ของ remote ไว้ใน config ตอน build Runtime อ่านที่อยู่ตอนเว็บทำงาน เลือก Runtime เมื่อต้อง build ครั้งเดียวใช้หลาย environment หรือเพิ่มและย้อน remote บ่อย ([ท่า 1](p7-static.md), [ท่า 2](p7-runtime.md))

</details>

<details>
<summary>10. ท่า Component กับ Mount ต่างกันที่อะไร</summary>

Component: remote ส่งฟังก์ชัน component ให้ React ของ host วาด ใช้ React ตัวเดียว เบาและส่ง Context ได้ แต่ต้องเวอร์ชัน React หลักตรงกัน Mount: remote ส่งฟังก์ชัน `mount(กล่อง)` ให้ host เรียก remote วาดเองด้วย React ของตัวเอง อิสระเรื่องเวอร์ชันแต่โหลด React ซ้ำและส่ง Context ไม่ได้ ([ตารางเทียบ](p7-matrix.md))

</details>

<details>
<summary>11. Context ข้าม remote ได้ไหม</summary>

ขึ้นกับท่า ท่า Component ได้ แต่ต้องเป็น Context ตัวเดียวกัน (ถ้าต่างฝั่งต่าง `createContext` เองจะเป็นคนละตัว) ท่า Mount ไม่ได้ เพราะเป็นคนละต้นไม้ React ต้องส่งผ่าน props หรือ event ([ท่า 3](p7-component.md), [ท่า 4](p7-mount.md))

</details>

<details>
<summary>12. ประเด็น CSS ชนกันแก้ยังไง</summary>

ทุกท่าที่ไม่ใช่ iframe อยู่ในเอกสารเดียวกัน CSS จึงปนกันได้ วิธีกัน: CSS Modules, ใส่ prefix, ใช้ inline style หรือ Shadow DOM ส่วนธีมที่อยากให้ใช้ร่วมกันใช้ CSS variables ที่ host ตั้ง ([ข้อกังวลข้อ 5](p7-concerns.md), [ธีม](p9-shared-concerns.md))

</details>

<details>
<summary>13. ทำไมเปิด URL ของ remoteEntry.js ใน browser ได้ แต่ในแอปโหลดไม่ได้</summary>

เป็นเรื่อง CORS การเปิด URL ตรงๆ ไม่ติดกฎข้าม origin แต่โค้ดในหน้าของ portal ไปโหลดไฟล์จาก origin อื่น browser จะตรวจ header ที่ server ปลายทางส่งมา ถ้าไม่อนุญาตก็บล็อก ต้องแก้ที่ฝั่ง remote ([origin](p1-origin.md), [ขึ้น S3](p8-deploy.md))

</details>

<details>
<summary>14. ทำไม deploy แล้วผู้ใช้ยังเห็นของเก่า</summary>

มักเป็นเพราะไฟล์สารบัญ (หรือ `index.html`) ถูก cache ไว้ ต้องตั้ง `no-cache` ให้ไฟล์ชื่อคงที่เหล่านี้ และตั้ง cache ยาวให้เฉพาะไฟล์ที่มี hash ในชื่อ ([Cache](p1-cache.md))

</details>

## หมวดความเสี่ยง

<details>
<summary>15. remote ล่มแล้ว portal ล่มไหม</summary>

ถ้ามี ErrorBoundary ไม่ล่ม ผู้ใช้เห็นข้อความสำรองเฉพาะหน้านั้น ถ้าไม่มี ท่าที่ React ของ host วาดจะทำให้จอขาวทั้งหน้า ถ้าไฟล์โหลดได้แล้วโค้ดวนลูปไม่จบ จะค้างทั้งหน้าไม่ว่าท่าไหน (ยกเว้น iframe) ([ถ้า remote ล่ม](p6-fallback.md), [ความล้ม](p7-concerns.md))

</details>

<details>
<summary>16. ปลอดภัยไหม</summary>

โค้ดจาก remote รันในหน้าเดียวกันด้วยสิทธิ์เท่ากัน อ่านข้อมูลบนหน้าและ token ที่ JavaScript เข้าถึงได้ ความเสี่ยงหลักคือ **ใครควบคุมที่อยู่ของ remote ได้** จึงต้องคุมสิทธิ์อัปโหลดและรายการ remote ตั้ง CSP และไม่ให้ remote อ่าน token เอง ถ้าต้องการกั้นแยกจริง ใช้ iframe ข้ามโดเมน ([ข้อกังวลข้อ 3](p7-concerns.md))

</details>

<details>
<summary>17. เว็บช้าลงไหม</summary>

มักไม่เร็วขึ้น มีคำขอเพิ่ม (สารบัญแล้วค่อยโค้ด) และถ้าไม่แชร์ React ก็มีอีกชุด ในตัวอย่าง POC ของเราก้อนที่มี React ราว 69 KB หลังบีบ ควรวัดจากของจริงด้วย Network tab ([ข้อกังวลข้อ 2](p7-concerns.md))

</details>

<details>
<summary>18. ถ้าทีมอื่นเปลี่ยนสิ่งที่ expose โดยไม่บอก จะเกิดอะไร</summary>

host ไม่ต้อง build ใหม่ แต่ผู้ใช้จะเจอปัญหาตอนกดเมนูหรือใช้งาน เพราะเชื่อมกันตอนรัน จึงต้องมีสัญญาเป็นเอกสาร กฎ "เพิ่มได้ ห้ามลบหรือเปลี่ยนชื่อ" และการทดสอบสัญญาใน pipeline ([กติกาของทีม](p9-governance.md), [ทดสอบยังไง](p9-testing.md))

</details>

<details>
<summary>19. rollback ทำยังไง</summary>

เอาไฟล์สารบัญของเวอร์ชันก่อนหน้ากลับไป โดย host ไม่ต้องทำอะไร ข้อแม้คือต้องยังเก็บไฟล์เก่าใน `assets/` ไว้ และไม่ลบทันทีหลัง deploy ([ทำงานหลายทีม](p8-team.md))

</details>

## หมวดการตัดสินใจ

<details>
<summary>20. ทำไมถึงเสนอท่านี้ (Mount) ไม่ใช่ Component</summary>

เพราะ portal เป็นของอีกทีมที่ไม่ยอมผูกเวอร์ชัน React ท่า Mount ขอให้เขาแก้น้อยที่สุดในท่าที่ยังอยู่หน้าเดียวกัน ราคาที่จ่ายคือ React อีกชุดและส่ง Context ไม่ได้ ถ้าภายหลังทุกทีมตกลงเวอร์ชันร่วมกัน ค่อยเปลี่ยนไป Component ([สรุปไว้คุยกับทีม](team-summary.md))

</details>

<details>
<summary>21. เมื่อไหร่ไม่ควรใช้ Module Federation</summary>

เมื่อมีทีมเดียว หรือไม่จำเป็นต้อง deploy แยกกัน เมื่อเป็นโค้ดของบุคคลภายนอกที่เราไม่ควบคุม (ใช้ iframe) หรือเมื่อของที่แบ่งปันเปลี่ยนไม่บ่อย (npm package พอ) ([ทางเลือก](p7-others.md), [โจทย์ฝึก](p7-practice.md))

</details>

<details>
<summary>22. เริ่มทำยังไงโดยไม่ทำของเดิมพัง</summary>

ย้ายทีละหน้า เลือกหน้าที่ขอบเขตชัดและไม่สำคัญที่สุดก่อน ใช้ feature flag สลับระหว่างของเดิมกับ remote ปล่อยทีละกลุ่มผู้ใช้ และให้ ErrorBoundary ถอยไปใช้โค้ดเดิมช่วงที่ยังมีอยู่ ([ย้ายจริงทีละขั้น](p9-migrate.md))

</details>

<details>
<summary>23. ใครจะรู้ว่าผู้ใช้เจอปัญหาจาก remote ตัวไหน</summary>

ติดป้ายชื่อ remote ให้ error ทุกตัวที่รายงาน ส่ง source map ของแต่ละ remote ขึ้นระบบ และบันทึกเวอร์ชันที่ผู้ใช้ได้มา แล้วตั้งการตรวจจากภายนอกที่เช็กว่าไฟล์สารบัญและ CORS ปกติ ([หลัง deploy](p9-observe.md))

</details>

<details>
<summary>24. remote รู้ได้ยังไงว่าใคร login อยู่</summary>

host เป็นเจ้าของตัวตนและส่งให้ remote ผ่าน props เช่นฟังก์ชัน `getToken()` (ส่งเป็นฟังก์ชัน ไม่ใช่ค่า เพราะ token ต่ออายุได้) หรือใช้ cookie แบบ httpOnly ที่ตั้งร่วมกันถ้าอยู่โดเมนแม่เดียวกัน ไม่ควรให้ remote ไปอ่าน `localStorage` ของ host ([เรื่องที่ต้องใช้ร่วมกัน](p9-shared-concerns.md))

</details>

<details>
<summary>25. ถ้าให้สรุปข้อเสียที่สำคัญที่สุดข้อเดียว</summary>

ข้อผิดพลาดที่ปรากฏตอนผู้ใช้ใช้งาน แทนที่จะเป็นตอน build เพราะสองฝั่งเชื่อมกันตอนรัน จึงต้องลงทุนกับสัญญาที่ชัด การทดสอบรอยต่อ และการรับมือเมื่อล้ม ซึ่งเป็นต้นทุนที่ต้องจ่ายแลกกับการ deploy แยกกัน ([ความเข้าใจผิดข้อ 14](p9-myths.md))

</details>

## เช็กลิสต์สุดท้าย

- [ ] ตอบข้อ 1–5 โดยไม่เปิดดูคำตอบ
- [ ] ตอบข้อ 6–14 ได้และยกตัวอย่างประกอบได้อย่างน้อยครึ่งหนึ่ง
- [ ] ตอบข้อ 15–19 พร้อมบอกวิธีลดความเสี่ยงได้
- [ ] บอกได้ว่าข้อ 20–22 จะตอบต่างกันยังไงในองค์กรของตัวเอง
