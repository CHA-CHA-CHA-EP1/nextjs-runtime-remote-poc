# ท่า 1: Static remote

## คืออะไร

host เขียน URL ของ remote ไว้ **ในไฟล์ config** แล้ว build จึงเป็น "ค่าที่ฝังมากับตัว build" เปลี่ยน URL ต้อง build host ใหม่

นี่คือท่าที่เราลงมือทำใน Part 6

## ทำงานยังไง

```text
ตอน build host
  vite.config.js: remotes.reports.entry = "http://localhost:5174/remoteEntry.js"
        │
        ▼  (ฝัง URL ลงในไฟล์ที่ build)
ตอนผู้ใช้เปิดเว็บ
  host โหลด URL ที่ฝังไว้ → ได้สารบัญ → โหลดโค้ดตอนต้องใช้
```

## โค้ด

```js
// my-portal/vite.config.js
federation({
  name: 'portal',
  remotes: {
    reports: {
      type: 'module',
      name: 'reports',
      entry: 'http://localhost:5174/remoteEntry.js',
    },
  },
  // ...
})
```

```jsx
const RemoteReports = lazy(() => import('reports/Reports'))
```

เหตุผลที่ `import('reports/Reports')` เขียนได้เหมือน import ปกติ เพราะปลั๊กอินรู้จักชื่อ `reports` จาก config ตอน build

## ข้อกังวล

| ข้อ | ผลของท่านี้ |
|---|---|
| 1. Coupling | URL ผูกเข้ากับตัว build ของ host เปลี่ยนโดเมนของ remote ต้อง build host ใหม่ |
| 2. Performance | จากที่เห็นใน Network ของ Part 6 ไฟล์สารบัญของ remote ถูกขอตั้งแต่เปิดหน้า ผู้ใช้จ่ายค่าคำขอนี้แม้ไม่เคยกดเมนูรายงาน |
| 3. Security | URL อยู่ในโค้ดที่ผ่าน review และ build จึงควบคุมง่าย เปลี่ยนต้องผ่าน pipeline ของ host |
| 4. Version | ขึ้นกับว่าส่งอะไร (ดูท่า 3 หรือ 4) ท่านี้เป็นแค่วิธีหาที่อยู่ |
| 5–6. Style, State | ไม่เกี่ยว ขึ้นกับท่าที่ส่งของ |
| 7. Routing | ไม่เกี่ยว |
| 8. Failure | build ผ่านต่อให้ remote ล่ม และถ้าสะกดชื่อ expose ผิดก็รู้ตอนผู้ใช้กดเท่านั้น จึงต้องมี ErrorBoundary เสมอ |
| 9. Deploy | build host ครั้งเดียวต่อหนึ่ง environment ถ้า dev, staging, production ใช้ URL ต่างกัน ต้อง build สามรอบ (ไฟล์ที่ได้ไม่เหมือนกัน) จึงเสียหลัก "build ครั้งเดียว ใช้ทุกที่" |
| 10. DX | editor ไม่รู้จัก `reports/Reports` ถ้าไม่ตั้งค่า type |

## ข้อควรระวังเฉพาะท่านี้

- **URL ต่างตาม environment:** แก้ได้ด้วยตัวแปรตอน build เช่น `process.env.REPORTS_URL` (ดูบท [ขึ้น S3](p8-deploy.md)) แต่ก็ยังได้ไฟล์ build คนละชุดต่อ environment
- **ชื่อสามที่ต้องตรงกัน:** `name` ฝั่ง remote, `remotes` ฝั่ง host, และข้อความใน `import()` ผิดที่ใดที่หนึ่งจะรู้ตอนรันเท่านั้น
- **เพิ่ม remote ใหม่:** ต้องแก้ config และ build host ใหม่ทุกครั้ง ถ้าเพิ่มบ่อย จะเริ่มเป็นภาระ

## เมื่อไหร่ควรใช้

- มี remote ไม่กี่ตัว ที่อยู่คงที่
- ทุก environment ใช้ domain pattern เดียวกัน build แยกไม่เป็นปัญหา
- ต้องการให้ตั้งค่าตรงไปตรงมา ตรวจสอบได้จากโค้ด

## เมื่อไหร่ไม่ควรใช้

- ต้อง build ครั้งเดียวแล้วเอาไปใช้หลาย environment → ใช้ [Runtime](p7-runtime.md)
- ต้องการเพิ่มหรือย้อน remote โดยไม่แตะ host → ใช้ [Runtime](p7-runtime.md)

## เล่าให้เพื่อนฟังใน 30 วินาที

> ท่า Static คือเราจดที่อยู่ของ remote ไว้ในไฟล์ตั้งค่าของ host แล้ว build ที่อยู่นั้นจึงติดไปกับ build ข้อดีคือเรียบง่าย ตรวจสอบได้ ข้อเสียคือถ้าที่อยู่เปลี่ยนหรือใช้หลาย environment ต้อง build host ใหม่

## เช็กความเข้าใจ

<details>
<summary>ทีม B ย้าย remote ไปโดเมนใหม่ ท่า Static ต้องทำอะไรบ้าง</summary>

ทีม B deploy ที่โดเมนใหม่ แล้วทีม A แก้ `entry` ใน config และ build/deploy portal ใหม่ ทั้งสองฝั่งต้องประสานกันตอนย้าย ถ้าต้องการให้ย้ายได้โดยไม่แตะ host ให้ดูท่า Runtime

</details>
