# โหลดแบบ Runtime

ท่า static เขียน URL ไว้ใน `vite.config.js` ถ้า dev, staging, production ใช้คนละ URL ก็ต้อง build คนละรอบ

ท่า runtime ย้าย URL ออกมาไว้ในไฟล์ที่อ่านตอนเว็บทำงาน

> โค้ดในบทนี้เป็นตัวอย่างให้เห็นแนวทาง ยังไม่ได้ลองรันเหมือนภาค 6

## ไฟล์บอกที่อยู่

`my-portal/public/remotes.json`

```json
[
  { "name": "reports", "entry": "http://localhost:5174/remoteEntry.js", "type": "module" }
]
```

## ติดตั้ง

```bash
bun add @module-federation/runtime
```

ครั้งนี้ไม่มี `-d` เพราะโค้ดนี้ทำงานจริงใน browser

## ลงทะเบียนตอนเปิดเว็บ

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

## ใช้

```jsx
import { lazy } from 'react'
import { load } from '../remotes.js'

const RemoteReports = lazy(() => load('reports/Reports'))
```

ที่เหลือ (`Suspense`, `ErrorBoundary`) เหมือนเดิม ส่วน `remotes` ใน `vite.config.js` ของ portal ลบออกได้ แต่ยังต้องคง `shared` ไว้

## ได้อะไร

- build ครั้งเดียว ใช้ได้ทุก environment เปลี่ยนแค่ `remotes.json`
- ย้อนเวอร์ชัน remote ได้โดยชี้ URL กลับไปของเก่า
- เพิ่ม remote ใหม่จากข้อมูลใน API ได้

แลกกับโค้ดที่เพิ่มขึ้นเล็กน้อย และ `remotes.json` กลายเป็นไฟล์สำคัญที่ต้องคุมสิทธิ์การแก้
