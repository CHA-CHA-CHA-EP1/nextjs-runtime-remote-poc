# ขึ้น S3

> บทนี้อธิบายจากหลักการ คำสั่ง `aws s3` และตัวอย่างตั้งค่า CORS ของ bucket **ยังไม่ได้รันกับ bucket จริง** ส่วนที่ว่าไฟล์สารบัญต้องไม่ถูก cache และ browser บล็อกเมื่อไม่มี header CORS นั้นเป็นพฤติกรรมของ browser และ server ที่ตรวจได้ในเครื่อง (ดูท้ายบท)

หลัง build แต่ละแอปคือไฟล์ static ล้วนๆ จึงวางบน S3 (มี CloudFront ข้างหน้า) ได้เลย ไม่ต้องมี server รัน Node

```text
S3 / CloudFront
├── portal.example.com     ← dist/ ของ portal   (pipeline ทีม A)
└── reports.example.com    ← dist/ ของ reports  (pipeline ทีม B)
```

## สิ่งที่ต้องแก้จากตอน dev

URL `localhost` ใช้ไม่ได้แล้ว

`reports/vite.config.js` เพิ่ม `base` บอกว่าไฟล์ของตัวเองจะอยู่ที่ไหน

```js
export default defineConfig({
  base: process.env.PUBLIC_URL ?? '/',
  // ...ที่เหลือเหมือนเดิม
})
```

`my-portal/vite.config.js` อ่านที่อยู่ remote จากตัวแปร

```js
entry: process.env.REPORTS_URL ?? 'http://localhost:5174/remoteEntry.js',
```

ตอน build

```bash
PUBLIC_URL=https://reports.example.com/ bun run build
```

```bash
REPORTS_URL=https://reports.example.com/remoteEntry.js bun run build
```

คำสั่งแรกรันใน `reports` คำสั่งที่สองรันใน `my-portal`

## CORS: ลืมแล้วพังแน่

portal อยู่คนละโดเมนกับ reports browser จะ **บล็อก** การโหลด เว้นแต่ฝั่ง reports อนุญาต

ตั้งที่ bucket ของ reports

```json
[
  {
    "AllowedOrigins": ["https://portal.example.com"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"]
  }
]
```

ถ้ามี CloudFront ต้องตั้งให้ส่ง header CORS ออกมาด้วย (ใช้ response headers policy)

## Cache: สารบัญห้ามเก่า

| ไฟล์ | ชื่อ | ตั้ง `Cache-Control` |
|---|---|---|
| `remoteEntry.js`, `index.html` | คงที่ | `no-cache` (ถามทุกครั้งว่ามีใหม่ไหม) |
| ไฟล์ใน `assets/` | มี hash | `public, max-age=31536000, immutable` |

ถ้า `remoteEntry.js` ถูก cache ไว้นาน ผู้ใช้จะไม่ได้ของใหม่ หรือแย่กว่านั้นคือได้สารบัญเก่าที่ชี้ไปไฟล์ที่ถูกลบแล้ว

## ลำดับการอัปโหลด

1. อัป `assets/` ก่อน
2. อัป `remoteEntry.js` ทีหลังสุด
3. **อย่าเพิ่งลบ** ไฟล์เก่าใน `assets/` คนที่เปิดเว็บค้างไว้ยังใช้อยู่

ตัวอย่างใน pipeline ของ reports

```bash
aws s3 cp dist/assets s3://my-reports-bucket/assets --recursive --cache-control "public,max-age=31536000,immutable"
```

```bash
aws s3 cp dist/remoteEntry.js s3://my-reports-bucket/remoteEntry.js --cache-control "no-cache"
```

## ลองจำลองในเครื่องก่อนขึ้นจริง

ไม่ต้องมี S3 ก็ตรวจพฤติกรรมสองเรื่องสำคัญได้ ใช้ server เล็กๆ ที่เตรียมไว้ใน `code/tools/static-server.mjs` ซึ่งเสิร์ฟโฟลเดอร์ `dist` ได้ และเลือกได้ว่าจะส่ง header CORS และ `no-cache` หรือไม่

```bash
cd reports && bun run build
node ../tools/static-server.mjs dist 5174
```

คำสั่งข้างบนเสิร์ฟโดย **ไม่ส่ง CORS** เปิด portal (ที่พอร์ต 5173) แล้วดู Console จะเห็นว่า browser บล็อก ซึ่งคืออาการที่จะเจอตอนลืมตั้ง bucket จากนั้นลองเติมตัวเลือก

```bash
node ../tools/static-server.mjs dist 5174 cors http://localhost:5173 nocache
```

คราวนี้ portal โหลดได้ และไฟล์ทุกไฟล์ถูกตอบด้วย `Cache-Control: no-cache` ใน Network tab คลิกที่ไฟล์เพื่อดู Headers ตรวจได้เลย

สิ่งที่การจำลองนี้ **ไม่ได้ทดสอบ** คือรูปแบบการตั้งค่าของ S3 และ CloudFront จริงๆ ต้องลองกับสภาพแวดล้อมของจริง
