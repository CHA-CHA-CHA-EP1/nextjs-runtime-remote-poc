# ท่า 3: Component

## คืออะไร

remote ส่ง **component** (ฟังก์ชัน) มาให้ แล้ว **React ของ host เป็นคนวาด** ใช้ได้เหมือน component ในโปรเจกต์เดียวกัน

นี่คือท่าของ Part 6 และเป็นท่าที่ให้ความรู้สึกเหมือนแอปเดียวมากที่สุด

## ทำงานยังไง

```text
host                                remote
 React (ตัวเดียว) ◀── shared ──▶ ใช้ React ตัวเดียวกัน
   │
   │ import('reports/Reports')
   ▼
 ได้ฟังก์ชัน Reports กลับมา
   │
   ▼
 React ของ host วาด <Reports /> ลงต้นไม้เดียวกับของ host
```

จุดสำคัญคือ **ต้นไม้ React ต้นเดียว** และ **React ตัวเดียว** ทั้งสองข้อมาจาก `shared` + `singleton`

## โค้ด

ฝั่ง remote เปิดของ และแชร์ React

```js
federation({
  name: 'reports',
  filename: 'remoteEntry.js',
  exposes: { './Reports': './src/Reports.jsx' },
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
  },
})
```

ฝั่ง host

```jsx
const RemoteReports = lazy(() => import('reports/Reports'))

<ErrorBoundary fallback={<p>เปิดไม่ได้</p>}>
  <Suspense fallback={<p>กำลังโหลด...</p>}>
    <RemoteReports user="สมชาย" />
  </Suspense>
</ErrorBoundary>
```

## shared ตัดสินยังไงว่าใช้เวอร์ชันไหน

ตอนเริ่ม ทั้งสองฝั่งบอกว่า "ฉันมี React เวอร์ชัน X และต้องการช่วง Y" ระบบเลือก **ตัวเดียว** ให้ทุกคนใช้ ตามเอกสารของ Module Federation

| ตัวเลือก | ความหมาย |
|---|---|
| `singleton: true` | ทั้งหน้ามีได้ตัวเดียว |
| `requiredVersion` | ช่วงเวอร์ชันที่ฝั่งนี้ยอมรับ (ปกติอ่านจาก `package.json`) |
| `strictVersion: true` | ถ้าเวอร์ชันที่ได้ไม่ตรงช่วง ให้ error แทนที่จะแค่เตือน |

ถ้าไม่ได้ตั้ง `strictVersion` เวอร์ชันไม่เข้ากันอาจแค่ขึ้นคำเตือนใน Console แล้วไปพังตอนใช้จริง จึงควรตั้งในระบบที่ขึ้นใช้งานจริง

## Context ข้ามได้ แต่ต้องเป็นตัวเดียวกัน

ท่านี้ remote อ่าน Context ของ host ได้ เพราะอยู่ในต้นไม้เดียวกัน แต่มีข้อแม้ที่คนพลาดบ่อย

```text
host สร้าง ThemeContext      ← ตัวที่ 1
remote สร้าง ThemeContext    ← ตัวที่ 2  (คนละตัว!)
```

ถ้าต่างฝั่งต่าง `createContext` กันเอง แม้ชื่อเหมือนกันก็เป็นคนละ object remote จะอ่านไม่เจอค่าที่ host ใส่ วิธีแก้คือเอา Context ไปไว้ในแพ็กเกจกลางหนึ่งตัว แล้วใส่แพ็กเกจนั้นใน `shared` แบบ `singleton` หรือให้ host expose ออกมาให้ remote ใช้

## ข้อกังวล

| ข้อ | ผลของท่านี้ |
|---|---|
| 1. Coupling | **สูงสุดในบรรดาท่าที่ส่ง UI** ผูกกันที่ชื่อ expose, props, และเวอร์ชัน React |
| 2. Performance | **ดีที่สุด** ไม่มี React ซ้ำ ไฟล์ของ remote เล็ก (ในตัวอย่างของเราหน้า Reports แทบไม่มีน้ำหนัก) |
| 3. Security | รันในหน้าเดียวกัน สิทธิ์เท่ากัน |
| 4. Version | **ต้องตรงกันที่เวอร์ชันหลักของ React** อัปเกรดต้องนัดกัน หรือ remote ต้องรองรับหลายช่วง |
| 5. Style | CSS ปนกันในหน้าเดียวกัน |
| 6. State | **ทำได้ดีที่สุด** props, callback และ Context (ตัวเดียวกัน) ส่งข้ามกันได้เป็นธรรมชาติ |
| 7. Routing | ใช้ router ของ host ได้ถ้าแชร์ `react-router` แบบ singleton ด้วย |
| 8. Failure | **error ตอนวาดของ remote ลามถึง host** (ต้นไม้เดียวกัน) ต้องมี ErrorBoundary คอยรับ มิฉะนั้นจอขาวทั้งหน้า |
| 9. Deploy | remote deploy แยกได้ แต่ถ้า remote อัปเกรด React ไปเวอร์ชันหลักใหม่ ต้องรอ host ตาม |
| 10. DX | สะดวกที่สุด เขียนเหมือน component ปกติ ตั้งค่า type ได้ |

## ข้อควรระวังเฉพาะท่านี้

- **`Invalid hook call` (หรือ `Cannot read properties of null (reading 'useState')` ในไฟล์ที่ build แล้ว):** เกิดเมื่อมี React สองชุด มักมาจากลืม `shared` ฝั่งใดฝั่งหนึ่ง
- **ต้อง share ทั้ง `react` และ `react-dom`:** แชร์แค่ตัวเดียวไม่พอ
- **ไลบรารีอื่นที่ผูกกับ React:** เช่น router, state manager, UI kit ถ้าแต่ละฝั่งมีของตัวเองแล้ว Context ของมันจะไม่ตรงกัน ต้องตัดสินใจเป็นรายตัวว่าจะ share ไหม
- **Next.js ฝั่ง host:** ตั้งค่ายุ่งกว่า Vite เพราะต้องทำงานร่วมกับ bundler ของ Next ตามที่สรุปในบท [สรุปไว้คุยกับทีม](team-summary.md)

## เมื่อไหร่ควรใช้

- ทุกทีมใช้ React และยอมประสานเรื่องเวอร์ชันหลัก
- อยากให้ส่ง props และ Context ได้เป็นธรรมชาติ
- ต้องการไฟล์เล็กที่สุด

## เมื่อไหร่ไม่ควรใช้

- ทีมใช้ React คนละเวอร์ชันหลัก หรือต่าง framework → [ท่า Mount](p7-mount.md)
- ทีมของ host ไม่ยอมผูกเวอร์ชันกับใคร

## เล่าให้เพื่อนฟังใน 30 วินาที

> ท่า Component คือ remote ส่งฟังก์ชัน component ให้ host แล้ว React ของ host วาดเอง ใช้ React ตัวเดียวกันผ่าน shared จึงเบาและส่ง props กับ Context ได้เหมือนแอปเดียว แลกกับต้องตกลงเวอร์ชัน React ร่วมกัน และถ้า remote วาดพัง host พังตาม

## เช็กความเข้าใจ

<details>
<summary>ถ้า host ใช้ React 19 แต่ remote ใช้ React 18 และตั้ง singleton ทั้งคู่ จะเกิดอะไรขึ้น</summary>

ระบบเลือกเวอร์ชันเดียวมาให้ทุกคนใช้ ฝั่งที่ถูกบังคับให้ใช้เวอร์ชันที่ไม่ตรงกับที่ตัวเองต้องการอาจแค่เตือน (หรือ error ถ้าตั้ง `strictVersion`) และอาจพังตอนใช้จริง ทางที่ปลอดภัยคือตกลงเวอร์ชันหลักให้ตรงกัน หรือเปลี่ยนไปท่า Mount

</details>
