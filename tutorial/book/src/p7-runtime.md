# ท่า 2: Runtime remote

## คืออะไร

host **ไม่รู้ที่อยู่ของ remote ตอน build** แต่ไปอ่านจากไฟล์หรือ API ตอนเว็บทำงาน แล้วค่อยลงทะเบียน remote ในตอนนั้น

เทียบกับท่า Static: ที่อยู่ย้ายจาก "ในไฟล์ build" มาเป็น "ในข้อมูลที่อ่านตอนรัน"

## ทำงานยังไง

```text
ตอน build host
  ไม่มี URL ของ remote ในโค้ด

ตอนผู้ใช้เปิดเว็บ
  1. host โหลดและรัน
  2. อ่านรายการ remote (จากไฟล์ หรือ API หรือค่าในโค้ด)
  3. ลงทะเบียน remote
  4. ตอนต้องใช้ ค่อย loadRemote('ชื่อ/ของที่ต้องการ')
```

## โค้ด: แบบที่ POC ของเราใช้

POC (`portal/app/menu1/page.jsx`) เรียก `init` ในโค้ดของ host แล้วใช้ `loadRemote`

```jsx
import { init, loadRemote } from "@module-federation/enhanced/runtime";

init({
  name: "portal",
  remotes: [{ name: "app2", entry: "http://localhost:4000/mf-manifest.json" }],
});

const mod = await loadRemote("app2/Reports");
```

ฟังก์ชันที่ library ส่งออกมา (ตรวจจากแพ็กเกจเวอร์ชัน 2.9.7 ที่ติดตั้งใน POC)

| ฟังก์ชัน | ทำอะไร |
|---|---|
| `init` | เริ่มระบบและกำหนด remote ตั้งต้น |
| `registerRemotes` | เพิ่ม remote ทีหลังตอนทำงาน |
| `loadRemote` | โหลดของจาก remote ตามชื่อ |
| `preloadRemote` | โหลดล่วงหน้า ก่อนที่ผู้ใช้จะกด |
| `registerShared`, `loadShare` | จัดการของที่แชร์ด้วยมือ |

## โค้ด: แบบอ่าน URL จากไฟล์

> ส่วนนี้เป็นแนวทางที่ประกอบจากฟังก์ชันข้างบน **ยังไม่ได้ลองรัน** กับโปรเจกต์ Vite ของ Part 6

`my-portal/public/remotes.json`

```json
[
  { "name": "reports", "entry": "http://localhost:5174/remoteEntry.js", "type": "module" }
]
```

`my-portal/src/remotes.js`

```js
import { loadRemote, registerRemotes } from '@module-federation/runtime'

const ready = fetch('/remotes.json')
  .then((res) => res.json())
  .then((list) => registerRemotes(list))

export async function load(path) {
  await ready
  return loadRemote(path)
}
```

```jsx
const RemoteReports = lazy(() => load('reports/Reports'))
```

ติดตั้งโดยไม่ใส่ `-d` เพราะโค้ดนี้ทำงานจริงใน browser

```bash
bun add @module-federation/runtime
```

ส่วน `remotes` ใน `vite.config.js` ของ portal ลบออกได้ แต่ยังต้องคง `shared` ไว้ถ้าใช้ท่า Component

## สิ่งที่ได้เพิ่มจากท่า Static

- build host **ครั้งเดียว** เอาไปใช้ได้ทุก environment เปลี่ยนแค่ข้อมูลที่อ่านตอนรัน
- ย้อนเวอร์ชันของ remote โดยชี้ URL กลับ ไม่ต้องแตะ host
- เพิ่ม remote ใหม่จาก API ได้โดยไม่ build host
- ทดลองเปิดให้ผู้ใช้บางกลุ่มเห็นเวอร์ชันใหม่ก่อน (canary) ด้วยการตอบ URL ต่างกันตามผู้ใช้

## ข้อกังวล

| ข้อ | ผลของท่านี้ |
|---|---|
| 1. Coupling | host ไม่ผูกกับ URL ตอน build แต่ผูกกับ **รูปแบบของรายการ remote** และบริการที่ให้รายการนั้น |
| 2. Performance | มีคำขอเพิ่มอีกหนึ่งต่อ (อ่านรายการก่อน แล้วค่อยขอสารบัญ) ต่อกันเป็นลำดับ ถ้ารายการมาช้า ทุกอย่างช้าตาม แก้ด้วยการใส่รายการลงใน HTML หรือ preload |
| 3. Security | **รายการ remote กลายเป็นจุดอ่อนใหม่** ใครแก้ไฟล์หรือ API นี้ได้ ก็สั่งให้ portal รันโค้ดจากที่ไหนก็ได้ ต้องคุมสิทธิ์เหมือนคุมโค้ด |
| 8. Failure | ต้องรับมือกรณีโหลดรายการไม่ได้ด้วย ไม่ใช่แค่โหลด remote ไม่ได้ และต้องเริ่ม `loadRemote` หลังรายการพร้อมเท่านั้น (เห็นในโค้ดข้างบนที่ `await ready`) |
| 9. Deploy | เปลี่ยน/ย้อน remote ได้ทันทีโดยแก้รายการ แต่ cache ของรายการนั้นต้องตั้งให้ถูก (`no-cache`) |
| 10. DX | debug ยากขึ้น เพราะ URL ที่ใช้จริงไม่ได้อยู่ในโค้ด ต้องดูจาก Network หรือบันทึกลง log |

## ข้อควรระวังเฉพาะท่านี้

- **ลำดับ:** เรียก `loadRemote` ก่อนลงทะเบียนเสร็จ จะหา remote ไม่เจอ
- **ลงทะเบียนซ้ำ:** ใน React ที่ทำงานสองรอบตอน dev (StrictMode) ถ้าเรียก `init` ในคอมโพเนนต์ จะถูกเรียกซ้ำ POC กันด้วยตัวแปร `started`
- **แหล่งข้อมูลเดียว:** ถ้าไฟล์รายการล่ม ทุก remote ใช้ไม่ได้พร้อมกัน ควรมีค่าสำรองในโค้ด
- **ตรวจสอบรายการ:** ก่อนใช้ ควรเช็กว่าโดเมนอยู่ใน allowlist ที่เรายอมรับ ไม่ไว้ใจข้อมูลจาก API ทั้งหมด

## เมื่อไหร่ควรใช้

- ต้อง build ครั้งเดียวใช้หลาย environment
- เพิ่ม ย้อน หรือสลับเวอร์ชันของ remote บ่อย
- host เป็นของอีกทีม และอยากให้เขาแก้น้อยที่สุด (เขาแค่เพิ่ม package กับโค้ดโหลด)

## เมื่อไหร่ไม่ควรใช้

- มี remote ตัวเดียว ที่อยู่ไม่เปลี่ยน ท่า Static ง่ายกว่าและตรวจสอบได้จากโค้ด

## เล่าให้เพื่อนฟังใน 30 วินาที

> ท่า Runtime คือ host ไม่จำที่อยู่ของ remote ตอน build แต่ไปอ่านจากรายการตอนเปิดเว็บ ได้ build ครั้งเดียวใช้ทุก environment และสลับหรือย้อนเวอร์ชันได้ทันที แลกกับรายการนั้นกลายเป็นจุดที่ต้องดูแลเรื่องความปลอดภัยและความพร้อมใช้งาน

## เช็กความเข้าใจ

<details>
<summary>ทำไมไฟล์ <code>remotes.json</code> ถึงต้องคุมสิทธิ์เหมือนโค้ด</summary>

เพราะค่าในไฟล์นี้บอกว่า portal จะโหลดและรันโค้ดจากที่ไหน ถ้าใครแก้เป็น URL ของตัวเอง ก็รันโค้ดของเขาในหน้า portal ได้เลยด้วยสิทธิ์เต็ม ซึ่งเท่ากับการแก้โค้ดของ portal

</details>
