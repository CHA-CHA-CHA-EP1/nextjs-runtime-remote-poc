# ท่า 5: Bridge

> บทนี้อธิบายจากเอกสารและ README ของแพ็กเกจ **ยังไม่ได้ลองรัน** และแพ็กเกจนี้เปลี่ยนตามเวอร์ชันบ่อย ตรวจเอกสารล่าสุดของ [Module Federation](https://module-federation.io) ก่อนใช้จริง

## คืออะไร

Bridge คือท่า Mount/Unmount ที่ **มี library ทำให้สำเร็จรูป** ชื่อแพ็กเกจ `@module-federation/bridge-react` เขียน `mount`, `unmount` ให้เอง และช่วยเรื่อง **router** ของแอปย่อย ทำให้ remote ที่เป็น "ทั้งแอป" (มีหลายหน้า มี router ในตัว) ถูกวางลงใน host ได้

เทียบกับท่า [Mount](p7-mount.md) ที่เขียนเอง ท่านี้ลดโค้ดที่ต้องเขียน แลกกับพึ่ง library เพิ่ม

## ทำงานยังไง

```text
remote                                  host
 createBridgeComponent({                 createRemoteAppComponent({
   rootComponent: App                      loader: () => import('reports/export-app'),
 })                                        loading: <p>กำลังโหลด...</p>,
   │ (expose เป็น './export-app')           fallback: () => <p>เปิดไม่ได้</p>,
   │                                      })
   └──── ข้างในทำ mount/unmount ให้ ────▶  ใช้ <RemoteApp /> ได้เหมือน component
```

## โค้ด

ฝั่ง remote `reports/src/export-app.jsx` แล้วใส่ใน `exposes`

```jsx
import { createBridgeComponent } from '@module-federation/bridge-react/v19'
import App from './App.jsx'

export default createBridgeComponent({ rootComponent: App })
```

ฝั่ง host

```jsx
import { createRemoteAppComponent } from '@module-federation/bridge-react'

const RemoteReports = createRemoteAppComponent({
  loader: () => import('reports/export-app'),
  loading: <p>กำลังโหลด...</p>,
  fallback: () => <p>ตอนนี้เปิดหน้ารายงานไม่ได้</p>,
})
```

สังเกตคำว่า `/v19` ในบรรทัด import ของ remote: ตัว library แยกเส้นทางตามเวอร์ชัน React ที่ remote ใช้ ต้องเลือกให้ตรง

## เรื่อง router

จุดขายของ Bridge คือจัดการ router ของแอปย่อย ตามเอกสารในแพ็กเกจ host ต้องตั้งให้ `react-router-dom` ชี้ไปที่ฉบับของ bridge ผ่าน alias ของ bundler เพื่อให้สองฝั่งคุยเรื่องเส้นทางกันได้ ซึ่งแปลว่า **host ต้องแก้ config ของ build** ไม่ใช่แค่เพิ่มโค้ด

มีรายงานปัญหาในโปรเจกต์ของ Module Federation ว่า `createRemoteAppComponent` ผูกกับ `react-router-dom` ทำให้ใช้ในแอปที่ไม่มี router ไม่ได้ตรงๆ ([issue #4191](https://github.com/module-federation/core/issues/4191)) ควรเช็กสถานะล่าสุดก่อนเลือกใช้

## ข้อกังวล

| ข้อ | ผลของท่านี้ |
|---|---|
| 1. Coupling | **เพิ่ม** ผูกกับ library ตัวเดียวกันทั้งสองฝั่ง และกับ router ของมัน |
| 2. Performance | เหมือนท่า Mount (React ซ้ำถ้าไม่แชร์) บวกขนาดของ bridge เอง |
| 3. Security | เหมือนท่าอื่น |
| 4. Version | แยกตามเวอร์ชัน React ด้วย subpath (`/v19`) และต้องคุมเวอร์ชันของ bridge ให้เข้ากันสองฝั่ง |
| 5. Style | ปนกันได้ |
| 6. State | เหมือนท่า Mount (สองต้นไม้) |
| 7. Routing | **เป็นจุดเด่น** ช่วยให้แอปย่อยมี router ของตัวเองใต้พาธที่ host กำหนด แต่ต้องทดสอบเรื่อง Back และ deep link เอง |
| 8. Failure | มี `fallback` ให้ในตัว ลดโค้ดที่ต้องเขียน |
| 9. Deploy | เหมือนท่า Mount |
| 10. DX | **เสี่ยงที่สุดข้อเดียว** API เปลี่ยนตามเวอร์ชัน เอกสารตามไม่ทัน ต้องล็อกเวอร์ชันและอ่าน changelog |

## เมื่อไหร่ควรใช้

- remote เป็นแอปเต็มที่มีหลายหน้าและ router ของตัวเอง
- ทีมยอมพึ่ง library เพิ่มเพื่อไม่ต้องเขียน mount/unmount และจัด router เอง

## เมื่อไหร่ไม่ควรใช้

- remote เป็นหน้าเดียว ไม่มี router ท่า [Mount](p7-mount.md) ที่เขียนเอง 20 บรรทัดง่ายกว่าและพึ่งน้อยกว่า
- host ไม่ยอมแก้ config ของ build (ต้องตั้ง alias)

## เล่าให้เพื่อนฟังใน 30 วินาที

> Bridge คือท่า Mount ที่มี library เขียนให้ เด่นที่จัดการ router ของแอปย่อย ใช้เมื่อ remote เป็นแอปเต็มหลายหน้า ข้อเสียคือผูกกับ library ตัวเดียวกันทั้งสองฝั่ง และ API ยังเปลี่ยนบ่อย ต้องล็อกเวอร์ชัน

## เช็กความเข้าใจ

<details>
<summary>remote หน้าเดียวไม่มี router ควรใช้ Bridge ไหม</summary>

ไม่จำเป็น Bridge คุ้มเมื่อมี router ให้ช่วยจัด ถ้าไม่มี การเขียน `mount` กับ `unmount` เองสั้นกว่าและไม่ต้องพึ่ง library เพิ่ม

</details>
