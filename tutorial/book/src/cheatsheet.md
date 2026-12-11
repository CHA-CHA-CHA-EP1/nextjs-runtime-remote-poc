# สรุปหน้าเดียว (cheat sheet)

ไว้ทบทวนก่อนไปคุยกับทีม ทุกบรรทัดมีบทที่อธิบายเต็มอยู่ในเล่ม

## ประโยคเดียว

Module Federation คือการ `import` โค้ดจากอีกแอปตอนเว็บกำลังทำงาน ไม่ใช่ตอน build ทำให้แต่ละทีม deploy แยกกันได้

## ห้าคำที่ต้องรู้ ([Part 5](p5-what.md))

| คำ | แปลว่า |
|---|---|
| Host | แอปที่ไปเอาของคนอื่นมาใช้ |
| Remote | แอปที่แบ่งของให้คนอื่นใช้ |
| exposes | remote ประกาศว่าแบ่งอะไร |
| remotes | host จดว่า remote อยู่ที่ไหน |
| shared | ของที่ใช้ร่วมกัน ไม่โหลดซ้ำ (เช่น React) |

## สี่คำถามจัดประเภท ([Part 7](p7-overview.md))

1. host รู้ที่อยู่ remote ตอนไหน: **Static** หรือ **Runtime**
2. remote ส่งอะไรมา: **Component**, **Mount/Unmount**, **Bridge**, หรือ **ฟังก์ชัน/store**
3. ไฟล์สารบัญ: **remoteEntry.js** หรือ **mf-manifest.json**
4. แชร์ React ไหม: **แชร์** หรือ **แยกชุด**

## ท่าสำคัญสองท่า

| | Component | Mount/Unmount |
|---|---|---|
| ใครวาด | React ของ host | React ของ remote |
| React | ชุดเดียว (shared) | สองชุด |
| เวอร์ชัน React | ต้องตรงกัน | อิสระ |
| Context ข้ามได้ | ได้ (ต้องเป็นตัวเดียวกัน) | ไม่ได้ |
| ขนาดไฟล์ | เล็ก | + React อีกชุด (~69 KB gzip ใน POC) |
| ถ้า remote วาดพัง | ลามถึง host | ไม่ลาม (ต้องมี boundary ใน remote) |

## ข้อกังวล 10 ข้อ ([Part 7](p7-concerns.md))

1. Coupling ผูกกันที่สัญญา
2. Performance คำขอเพิ่ม, library ซ้ำ
3. Security โค้ดสิทธิ์เท่ากัน, คุมที่อยู่ remote
4. Version เวอร์ชัน React หลักต้องตกลงกัน
5. Style CSS ปนกัน
6. State ส่งผ่าน props และ event
7. Routing ใครเป็นเจ้าของ URL
8. Failure ErrorBoundary ทุกจุด
9. Deploy สารบัญต้อง `no-cache`, อัปไฟล์ข้างในก่อน
10. DX ทดสอบรอยต่อ ตั้งค่า type

## กฎทอง

- ทุกที่ที่โหลดของจาก remote ต้องมี ErrorBoundary
- **เพิ่มได้ ห้ามลบหรือเปลี่ยนชื่อ** จนกว่าอีกฝั่งเลิกใช้
- ไฟล์สารบัญ `no-cache` ไฟล์ที่มี hash cache ยาว
- อัปโหลดไฟล์ข้างในก่อน ไฟล์สารบัญทีหลังสุด
- ไม่ลบไฟล์เก่าทันทีหลัง deploy
- host เป็นเจ้าของ login ธีม ภาษา remote เป็นผู้ใช้ ส่งเป็นฟังก์ชัน ไม่ใช่ค่าตายตัวสำหรับ token
- โค้ดจาก remote มีสิทธิ์เท่า host คุมใครอัปไฟล์ได้
- ย้ายระบบเดิมทีละหน้า ให้ถอยกลับได้ทุกขั้น

## Error ที่เจอบ่อย ([ตาราง](errors.md))

| ข้อความ | ชี้ไปที่ |
|---|---|
| `#RUNTIME-008` Failed to load script resources | โหลดสารบัญไม่ได้ (remote ปิดหรือ URL ผิด) |
| `blocked by CORS policy` | remote ไม่อนุญาต origin ของ host |
| `Invalid hook call` / `Cannot read properties of null (reading 'useState')` | React สองชุด |
| `Module ./X does not exist in container` | ชื่อที่ขอไม่ตรงกับที่ expose |
| `Failed to resolve module specifier` | ชื่อ remote ไม่อยู่ใน `remotes` |

## ไม่ควรใช้เมื่อ

มีทีมเดียว, ไม่ต้อง deploy แยก, ฝังโค้ดบุคคลภายนอก (ใช้ iframe), ของเปลี่ยนไม่บ่อย (ใช้ npm)

## ก่อนเริ่มจริง

อ่าน [ซ้อมตอบ](qa.md) และ [กติกาของทีม](p9-governance.md) แล้วลองหนึ่งหน้าก่อน ([ย้ายจริงทีละขั้น](p9-migrate.md))
