# ท่า Mount / Unmount

## เมื่อไหร่ต้องใช้

portal ใช้ React 18 แต่ทีม B ใช้ React 19 หรือใช้ Vue แบบนี้ส่ง component ข้ามไปให้วาดไม่ได้

ทางออก: ไม่ส่ง component แต่ส่ง **ฟังก์ชันที่รับกล่อง** แล้ว remote วาดเอง

จำได้ไหมจากภาค 2: `createRoot` รับกล่องใบไหนก็ได้

> โค้ดในบทนี้เป็นตัวอย่างให้เห็นกลไก ยังไม่ได้ลองรัน

## ฝั่ง remote

`reports/src/mount.jsx`

```jsx
import { createRoot } from 'react-dom/client'
import Reports from './Reports.jsx'

export function mount(box) {
  const root = createRoot(box)
  root.render(<Reports />)

  return () => root.unmount()   // คืนฟังก์ชันเก็บกวาด
}
```

ใน `vite.config.js` เพิ่มใน `exposes`

```js
'./mount': './src/mount.jsx',
```

และเอา `shared` ออก ถ้าตั้งใจให้ใช้ React คนละชุด

## ฝั่ง host

```jsx
import { useEffect, useRef } from 'react'

function Reports() {
  const boxRef = useRef(null)

  useEffect(() => {
    const el = document.createElement('div')
    boxRef.current.appendChild(el)

    let unmount
    let cancelled = false

    import('reports/mount')
      .then(({ mount }) => {
        if (!cancelled) unmount = mount(el)
      })
      .catch(() => {
        el.textContent = 'ตอนนี้เปิดหน้ารายงานไม่ได้'
      })

    return () => {
      cancelled = true
      setTimeout(() => unmount?.())   // รอให้ React ฝั่ง host วาดเสร็จก่อน
      el.remove()
    }
  }, [])

  return <div ref={boxRef} />
}

export default Reports
```

| ส่วน | ทำอะไร |
|---|---|
| `useRef` | ถือ reference ของกล่องบนหน้าจอ |
| `useEffect(..., [])` | ทำครั้งเดียวตอนกล่องโผล่ขึ้นมา |
| `createElement('div')` | สร้างกล่องใหม่ทุกครั้ง กันสอง root ใช้กล่องเดียวกัน |
| `return () => ...` | ทำตอนเปลี่ยนไปหน้าอื่น |

## ทำไมต้อง unmount

ถ้าแค่ลบกล่องทิ้ง React ของ remote ไม่รู้ว่าหมดหน้าที่แล้ว timer หรือการเชื่อมต่อที่เปิดไว้จะค้างอยู่ สะสมทุกครั้งที่สลับเมนู

## เป็นท่าที่คนใช้กันไหม

ใช้กัน แนวคิด "mount กับ unmount" คือสัญญามาตรฐานของวงการ micro-frontend single-spa และ qiankun ก็ใช้แบบนี้ และ Module Federation มี library ทำให้สำเร็จรูป จึงไม่ต้องเขียนเอง

## แบบใช้ library: bridge-react

```bash
bun add @module-federation/bridge-react
```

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

แล้วใช้ `<RemoteReports />` ได้เลย ข้างในมันทำ mount/unmount ให้ และช่วยเรื่อง router ของแอปย่อยด้วย

ตรวจ [เอกสารของ Module Federation](https://module-federation.io) ก่อนใช้จริง เพราะ API ส่วนนี้เปลี่ยนตามเวอร์ชัน

## ข้อเสียของท่านี้

- โหลด React สองชุด ถ้าไม่ share
- ส่งข้อมูลหากันยากกว่า เพราะเป็นสองต้นไม้ React แยกกัน (`Context` ข้ามไม่ได้)
