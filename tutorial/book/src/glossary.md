# คำศัพท์รวม

| คำ | ความหมาย |
|---|---|
| Server | โปรแกรมที่รอรับคำขอแล้วส่งไฟล์หรือข้อมูลกลับ |
| Port | เลขแยก server หลายตัวในเครื่องเดียว |
| DOM | โครงสร้างหน้าเว็บในหน่วยความจำ ที่ JavaScript แก้ได้ |
| Package | โค้ดสำเร็จรูปที่ติดตั้งมาใช้ |
| Build | แปลงโค้ดที่เราเขียนเป็นไฟล์ที่ browser อ่านออก |
| Component | ฟังก์ชันที่ return หน้าตา |
| JSX | ไวยากรณ์คล้าย HTML ที่เขียนใน JavaScript |
| Props | ค่าที่ส่งเข้า component |
| children | ของที่อยู่ระหว่างแท็กเปิดและปิดของ component |
| State | ค่าที่ component จำไว้ เปลี่ยนแล้ววาดใหม่ |
| Hook | ฟังก์ชันของ React ที่ขึ้นต้นด้วย `use` |
| createRoot | ยกกล่อง DOM หนึ่งใบให้ React ดูแล |
| SPA | เว็บที่เปลี่ยนหน้าโดยไม่โหลดใหม่ |
| Portal | เว็บหลักที่เป็นกรอบให้หน้าอื่นๆ |
| Micro-frontend | แบ่ง frontend เป็นหลายแอปให้แต่ละทีมดูแลแยกกัน |
| Host | แอปที่โหลดของจากแอปอื่นมาใช้ |
| Remote | แอปที่เปิดของให้แอปอื่นใช้ |
| exposes | รายการที่ remote เปิดให้ใช้ |
| shared / singleton | library ที่ใช้ร่วมกัน และต้องมีตัวเดียว |
| remoteEntry.js | ไฟล์สารบัญของ remote |
| Error Boundary | component ที่รับ error จากลูก แล้วแสดงของสำรอง |
| Mount / Unmount | วาดลงกล่อง / เก็บกวาดออกจากกล่อง |
| CORS | กฎของ browser เรื่องการโหลดของข้ามโดเมน |
| Origin | โปรโตคอล + โดเมน + port ของหน้าเว็บ `:5173` กับ `:5174` เป็นคนละ origin |
| Static / Runtime | host รู้ที่อยู่ remote ตอน build / ตอนเว็บทำงาน |
| Component sharing | remote ส่ง component ให้ React ของ host วาด |
| Bridge | library ที่ทำ mount/unmount และช่วยเรื่อง router ให้ |
| mf-manifest.json | ไฟล์ JSON บอกข้อมูลของ remote และชี้ไปที่ `remoteEntry.js` |
| Waterfall | คำขอที่ต้องรอกันเป็นลำดับ (ขอสารบัญ แล้วค่อยขอโค้ด) |
| Contract (สัญญา) | สิ่งที่สองทีมตกลงกัน เช่น ชื่อที่ expose และรูปแบบ props |
| CSP | Content Security Policy กฎของ browser ว่าโหลด script จากที่ไหนได้ |
| Cache | การที่ browser เก็บสำเนาไฟล์ไว้ใช้ซ้ำ ควบคุมด้วยหัว `Cache-Control` |
| Hash (ในชื่อไฟล์) | ตัวอักษรที่คำนวณจากเนื้อหาไฟล์ เนื้อหาเปลี่ยนชื่อก็เปลี่ยน |
| Chunk / Code splitting | ไฟล์ที่ถูกแยกออกจากไฟล์หลักตอน build เพื่อโหลดทีหลัง |
| Lazy / Suspense | ของ React ที่โหลด component ทีหลังและแสดงของสำรองระหว่างรอ |
| Strangler fig | วิธีย้ายระบบทีละส่วน สร้างของใหม่คู่ของเก่า แล้วย้ายผู้ใช้ไป |
| Contract test | การทดสอบว่าสิ่งที่ฝั่งหนึ่งให้ ตรงกับที่อีกฝั่งพึ่งอยู่ |

