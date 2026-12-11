# สัญญา mount ที่สองทีมต้องตกลงกัน

ท่า Mount เบาตรงที่ host แก้น้อย แต่ความรับผิดชอบไม่ได้หายไป มัน **ย้ายไปอยู่ที่สัญญาระหว่างสองทีม** บทนี้รวมเรื่องที่ต้องตกลงกัน และมีแม่แบบหน้าเดียวให้ใช้

เรื่องหลักที่ต้องเข้าใจก่อนมีสามเรื่อง คือ โค้ด remote รันที่ origin ไหน, ส่งอะไรเข้า `mount`, และ error ใครรับ

## 1. API ออกจาก origin ไหน

โค้ดของ remote ถูกโหลดมารันในหน้าของ portal ดังนั้นเมื่อมันเรียก `fetch` จาก browser คำขอนั้นออกจากหน้าที่ **origin ของ portal** ไม่ใช่ origin ที่เสิร์ฟไฟล์ของ remote (เรื่อง origin ดูบท [URL, origin และ Network tab](p1-origin.md))

| remote เขียน | ไปที่ไหน | ต้องทำอะไร |
|---|---|---|
| `fetch('/api/reports')` (path สั้น) | **ไปที่ portal** ไม่ใช่ backend ของเรา | portal ต้องมี route นั้น หรือตั้ง reverse proxy ชี้ `/api/reports` ไป backend ของเรา |
| `fetch('https://reports-api.company.com/data')` (URL เต็ม) | ไป backend ของเราตรงๆ แต่เป็นการข้าม origin | backend ต้องส่ง header CORS อนุญาต origin ของ portal |

ผลที่ตามมา

- **Cookie และล็อกอิน:** path สั้นส่ง cookie ของ portal ไปให้อัตโนมัติ ส่วน URL เต็มต้องตั้ง `credentials: 'include'` ฝั่ง backend ต้องอนุญาตแบบระบุ origin ชัดเจน (ใช้ `*` ไม่ได้) และ cookie ต้องตั้ง `SameSite` ให้เหมาะ ถ้าไม่อยากยุ่ง ให้ portal ส่ง token ผ่านทาง `mount` (หัวข้อถัดไป)
- **บนเครื่องตัวเอง vs ในหน้า portal:** path สั้นตอนรัน remote เดี่ยวๆ ชี้ไปที่ server ของเรา แต่พอไปอยู่ใน portal ชี้ไปที่ portal เกิดอาการ "บนเครื่องเรียบร้อย พอรวมแล้วพัง" จึงไม่ควรเขียน base URL ตายตัวใน remote ให้ host ส่งเข้ามา
- **ทางที่สะอาดที่สุด:** ให้ทุกคำขอไปทาง origin ของ portal แล้วให้ gateway หรือ reverse proxy กระจายไป backend ของแต่ละทีม ไม่ต้องมี CORS และ cookie ใช้ได้ปกติ แต่ต้องคุยกับทีมที่ดูแล portal

อย่าสับสนกับอีกเรื่อง การโหลดไฟล์ของ remote (`reports.js` หรือ manifest) ก็เป็นคำขอข้าม origin ที่ต้องมี CORS เหมือนกัน แต่เป็นคนละเรื่องกับ API ที่โค้ดเรียกตอนรัน

## 2. ส่งอะไรเข้า `mount`

หลักคือ **host ส่งของที่ remote ต้องพึ่งเข้ามาตอน mount** (dependency injection) remote ไม่ต้องรู้ว่าตัวเองถูกเอาไปวางที่ไหน

```jsx
mod.mount(box.current, {
  api: (path, init) => portalFetch('/api/reports' + path, init), // เรียก API
  getToken: () => auth.getToken(),        // ขอ token ล่าสุดเมื่อไรก็ได้
  user: { id: 'u1', name: 'สมชาย' },      // ใครล็อกอินอยู่
  locale: 'th',                           // ภาษา
  basePath: '/reports',                   // remote อยู่ใต้ URL ไหนของ portal
  onNavigate: (path) => router.push(path),// ให้ remote สั่ง portal เปลี่ยนหน้า
  onError: (err) => report(err),          // remote แจ้งกลับเมื่อมีปัญหา
})
```

ข้อควรระวัง

- **ส่ง token เป็นฟังก์ชัน ไม่ใช่ค่าตายตัว** token หมดอายุและถูก refresh ได้ ถ้าส่งเป็นสตริงตอน mount ผ่านไปสักพักจะใช้ไม่ได้ `getToken()` ให้ค่าล่าสุดทุกครั้งที่เรียก
- **ถ้าส่ง `api` ที่ host ห่อไว้** (แนบ token, refresh, จัดการ 401 รวมที่เดียว) remote ไม่ต้องรู้เรื่อง token เลย ต้องตกลงให้ชัดว่า `api` โยน error หน้าตาแบบไหน (เช่นมี `status` กับ `message`)
- **ค่าที่เปลี่ยนทีหลังต้องมีทางส่ง** เช่นผู้ใช้เปลี่ยนภาษา ท่านี้ต้องเพิ่มฟังก์ชัน `update(props)` หรือ unmount แล้ว mount ใหม่
- **อย่าส่งมากเกินจำเป็น** ยิ่งส่งมาก สัญญายิ่งใหญ่และแก้ยาก และอย่าส่งของที่ remote ไม่ควรมีสิทธิ์ (เช่นอ็อบเจกต์ auth ทั้งก้อน ส่งแค่ `getToken` ก็พอ)
- **ใส่ค่าเริ่มต้นฝั่ง remote** ให้รันแยกตอนพัฒนาได้ (ถ้าไม่ได้รับ `api` ก็ใช้ตัวจำลอง)

## 3. error ใครรับ

`ErrorBoundary` รับเฉพาะ error ตอน **วาดหน้าจอ** ไม่รับ error ของ `fetch` (เป็นงานที่เกิดทีหลัง) remote จึงต้องจับ error ของ API เอง แล้วเก็บเป็น state เพื่อวาดข้อความ

| error | ใครจัดการ | ตัวอย่าง |
|---|---|---|
| เรื่องของหน้าเรา (โหลดไม่ได้, ข้อมูลว่าง, 500) | **remote** แสดงในกล่องของตัวเอง พร้อมปุ่มลองใหม่ | "โหลดรายงานไม่สำเร็จ [ลองใหม่]" |
| เรื่องของทั้งระบบ (token หมดอายุ 401, ไม่มีสิทธิ์ 403) | **host** เพราะมีแค่ host ที่รู้ว่าต้องพาไปล็อกอินที่ไหน | remote เรียก `onError` แล้ว host ตัดสินใจ |
| remote โหลดไม่ขึ้น (ไฟล์ไม่มา) | **host** ด้วย `try/catch` รอบ `import()` | ข้อความสำรอง |
| remote วาดพัง (bug ในโค้ด) | **remote** ด้วย ErrorBoundary ภายในตัวเอง | host ไม่เห็น เพราะคนละต้นไม้ React |

ที่ต้องมี `onError` ส่งกลับ เพราะ error ของ remote ที่ host มองไม่เห็น ถ้าไม่แจ้ง ทีมที่ดูแล portal จะไม่รู้เลยว่ามีของพัง และสถานะ loading / error / empty ต้องมีครบทั้งสามไม่ใช่แค่ตอนสำเร็จ

## แม่แบบสัญญา (คัดลอกไปใช้ได้)

เขียนเป็นเอกสารหน้าเดียวที่สองทีมเห็นตรงกัน เปลี่ยนเมื่อไรต้องแจ้งกัน

```text
สัญญา mount: <ชื่อแอป เช่น reports>        เวอร์ชันสัญญา: 1

1. ทางเข้า
   URL ของไฟล์            : https://.../reports.js
   วิธีโหลด               : import(url)  (ES module)
   mount(el, props)       : วาดลงกล่อง el  คืนฟังก์ชันถอด
   (ถ้ามี) update(props)  : ส่งค่าใหม่หลัง mount

2. host ส่งอะไรให้ (props)
   ชื่อ        ชนิด      จำเป็น?   ความหมาย
   api         function  ใช่       เรียก API ตัวอย่าง api('/summary')
   getToken    function  ไม่       คืน token ล่าสุด
   user        object    ใช่       { id, name }
   locale      string    ไม่       ค่าเริ่มต้น 'th'
   basePath    string    ใช่       URL ฐานของแอปใน portal
   onError     function  ใช่       remote แจ้ง error ที่ host ควรรู้
   onNavigate  function  ไม่       ขอเปลี่ยนหน้า

3. remote คืนอะไร / ส่งอะไรกลับ
   ฟังก์ชันถอด            : ต้องเก็บกวาดหมด (timer, listener, ของที่ต่อท้าย body)
   เหตุการณ์ที่ส่งกลับ    : onError, onNavigate เท่านั้น

4. error
   401 / 403              : remote เรียก onError  host เป็นคนพาไปล็อกอิน
   อื่นๆ ของ API          : remote แสดงเอง
   import() ล้ม           : host แสดงข้อความสำรอง

5. เรื่องที่ไม่ใช่โค้ด
   CORS ของไฟล์ remote    : อนุญาต origin ของ portal เท่านั้น
   Cache ของ reports.js   : no-cache (หรือไฟล์ hash + ไฟล์ชี้ no-cache)
   React ของ remote       : เวอร์ชัน ...  ขนาดไฟล์ไม่เกิน ... KB gzip
   CSS                    : ใช้คำนำหน้า class ว่า ... ไม่แตะ style ของ portal
   URL ของ API            : ทางเดียวคือผ่าน api ที่ host ส่ง

6. การเปลี่ยนสัญญา
   เพิ่ม prop ที่ไม่จำเป็น : ทำได้เลย แจ้งให้ทราบ
   เปลี่ยน/ลบ prop เดิม   : ขึ้นเลขเวอร์ชันสัญญา แจ้งล่วงหน้า ... วัน
```

## เช็กลิสต์ก่อนปล่อย

- [ ] เปิด-ปิด-เปิดซ้ำ (mount, unmount, mount) แล้วหน้าถูกต้อง ไม่มี timer หรือ listener ค้าง
- [ ] ปิด server ของ remote แล้ว host แสดงข้อความสำรอง ไม่ใช่จอว่าง
- [ ] ให้ API ตอบ 500 แล้ว remote แสดงข้อความของตัวเอง
- [ ] ให้ API ตอบ 401 แล้ว host เป็นคนจัดการ (พาไปล็อกอิน)
- [ ] รันใน portal จริงแล้ว API ไปถูกที่ (ไม่ใช่ถูก portal ตอบแทน)
- [ ] ไฟล์ remote ตั้ง no-cache และ CORS ถูก ตรวจที่แท็บ Network
- [ ] ขนาดไฟล์ไม่เกินงบที่ตกลง

## ถ้าจะเริ่มแบบไม่ท่วม

ไม่ต้องแก้ครบทุกข้อตั้งแต่วันแรก เริ่มจาก 4 ข้อที่พังง่ายที่สุด คือ **API/CORS, token, error 401, และ cleanup ใน `unmount`** ที่เหลือเพิ่มเมื่อเจอจริง

ทุกข้อในบทนี้เป็นเรื่องที่ต้องรู้ในทุกท่า (ท่า Component ก็มีเรื่อง API, error, routing เหมือนกัน เพียงบางอย่างถูกซ่อนไว้ในกลไกของ React) ท่า Mount ทำให้ทุกอย่างกลายเป็น **สัญญาที่มองเห็นและเขียนลงกระดาษได้** ซึ่งเป็นข้อดีของมันด้วย

## เล่าให้เพื่อนฟังใน 30 วินาที

> ท่า Mount ไม่ได้ทำให้ปัญหาหาย แต่ทำให้ปัญหาเป็นสัญญาที่เขียนได้ host ส่งของที่ remote ต้องใช้เข้า `mount` (API, token เป็นฟังก์ชัน, ผู้ใช้, ภาษา, ตัวรับ error) ส่วน error ของหน้าเรา remote จัดการเอง เรื่องของทั้งระบบอย่าง 401 ให้ host ตัดสิน และต้องจำไว้ว่า API ที่ remote เรียกออกจาก origin ของ portal

## เช็กความเข้าใจ

<details>
<summary>remote เรียก <code>fetch('/api/reports')</code> แล้วไปที่ server ไหน</summary>

ไปที่ origin ของ portal เพราะโค้ดรันในหน้าของ portal path สั้นจึงถูกแปลตามที่อยู่ของหน้าปัจจุบัน ไม่ใช่ที่อยู่ที่เสิร์ฟไฟล์ remote ถ้าอยากไป backend ของเรา ต้องให้ portal ตั้ง proxy หรือใช้ URL เต็มพร้อม CORS

</details>

<details>
<summary>ทำไมควรส่ง <code>getToken</code> เป็นฟังก์ชัน แทนที่จะส่ง token ตรงๆ</summary>

เพราะ token หมดอายุและถูก refresh ได้ ถ้าส่งเป็นค่าตอน mount ค่านั้นจะค้างอยู่ที่ค่าเดิม ฟังก์ชันให้ remote ขอค่าล่าสุดได้ทุกครั้งที่เรียก API

</details>

<details>
<summary>ทำไม <code>ErrorBoundary</code> ไม่ช่วยตอน API ตอบ error</summary>

เพราะมันรับเฉพาะ error ที่เกิดตอนวาดหน้าจอ การเรียก API เป็นงานที่เกิดทีหลัง (async) ถ้าล้มเหลวจะเป็น Promise ที่ถูก reject ต้องจับด้วย `.catch` หรือ `try/catch` แล้วเก็บเป็น state ให้ component วาดข้อความเอง

</details>
