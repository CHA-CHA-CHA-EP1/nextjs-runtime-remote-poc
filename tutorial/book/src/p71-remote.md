# ฝั่ง remote: เขียน mount แล้ว build เป็นไฟล์เดียว

บทนี้ทำในโปรเจกต์ `reports-remote` ได้ผลลัพธ์เป็นไฟล์เดียวชื่อ `reports.js` ที่ host เอาไปใช้ได้

## ขั้นที่ 1: component ที่รับของจากข้างนอก

สร้าง `src/Reports.jsx` เป็น component ธรรมดา แต่รับของที่ host ส่งเข้ามาทาง props

```jsx
import { useEffect, useState } from 'react'

function Reports({ title, api, onError }) {
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    api('/summary')
      .then((data) => setState({ status: 'ok', data }))
      .catch((err) => {
        setState({ status: 'error' })
        onError?.(err)
      })
  }, [])

  return (
    <div style={{ border: '2px dashed #f59e0b', padding: 16 }}>
      <h2>รายงาน ({title})</h2>
      {state.status === 'loading' && <p>กำลังโหลด...</p>}
      {state.status === 'error' && <p>โหลดรายงานไม่สำเร็จ</p>}
      {state.status === 'ok' && <p>ยอดขายวันนี้: {state.data.total} บาท</p>}
    </div>
  )
}

export default Reports
```

สังเกตสามอย่าง

- component **ไม่รู้ว่า API อยู่ไหน** host ส่ง `api` เข้ามาให้ (เหตุผลอยู่ในบท [สัญญา mount](p71-contract.md))
- มีครบสามสถานะ คือ กำลังโหลด, ผิดพลาด, สำเร็จ ไม่ใช่แค่ตอนสำเร็จ
- เมื่อ API ล้ม มัน **แสดงข้อความเองในกล่องของมัน** และแจ้ง host ด้วย `onError` เพราะ `ErrorBoundary` ไม่รับ error จาก `fetch` (ตามบท [ให้หน้าหนึ่งพัง](p3-crash.md) ที่บอกว่ามันรับเฉพาะ error ตอนวาด)

## ขั้นที่ 2: "ประตู" ที่ host จะเรียก

สร้าง `src/entry.jsx`

```jsx
import { createRoot } from 'react-dom/client'
import Reports from './Reports.jsx'

export function mount(el, props) {
  const root = createRoot(el)
  root.render(<Reports {...props} />)
  return () => root.unmount()
}
```

นี่คือหัวใจของท่านี้ จำได้ไหมจากบท [createRoot](p2-root.md) ว่า `createRoot` รับกล่องใบไหนก็ได้ ตรงนี้คือการใช้ข้อเท็จจริงนั้นตรงๆ `mount` รับกล่องจากข้างนอก สร้าง root ของ React ของเราลงกล่องนั้น แล้ว **คืนฟังก์ชันสำหรับถอด** กลับไป

เก็บ `root` ไว้ในตัวแปรภายใน `mount` (ไม่ใช้ตัวแปรกลางโมดูล) เพื่อให้ mount หลายกล่องได้ และถอดได้ถูกกล่อง

## ขั้นที่ 3: ไฟล์สำหรับรันเดี่ยว

ตอนพัฒนา เราอยากเปิดหน้าของเราเองโดยไม่ต้องมี portal แก้ `src/main.jsx` (ไฟล์ที่ `index.html` เรียก) ให้เรียก `mount` เหมือน host โดยส่งของจำลองเข้าไป

```jsx
// ใช้ตอนรัน remote เดี่ยวๆ (bun run dev) เท่านั้น ไม่เข้าไปอยู่ในไฟล์ที่ build ให้ host
import { mount } from './entry.jsx'

mount(document.getElementById('root'), {
  title: 'รันเดี่ยว',
  api: async () => ({ total: '12,500' }),
  onError: (err) => console.error(err),
})
```

รันด้วยพอร์ต 5174 (พอร์ตที่เราจะใช้ตอนเสิร์ฟจริง)

```bash
bun run dev --port 5174
```

เปิด `http://localhost:5174` จะเห็นกรอบเส้นประของรายงานพร้อมยอดขาย ตรงนี้คือข้อดีของการฉีดของเข้า `mount`: เราจำลอง `api` เองได้ จึงพัฒนาและทดสอบแยกจาก portal ได้เต็มที่ แล้วหยุด dev server (Ctrl+C) ก่อนไปขั้นถัดไป

## ขั้นที่ 4: build เป็นไฟล์เดียว

ปกติ Vite build ทั้งหน้าเว็บ แต่เราอยากได้ **ไฟล์เดียวที่ส่งออกฟังก์ชัน** Vite มีโหมดนี้เรียกว่า library mode แก้ `vite.config.js`

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins: [react()],
  define: command === 'build' ? { 'process.env.NODE_ENV': '"production"' } : {},
  build: {
    lib: {
      entry: 'src/entry.jsx',
      formats: ['es'],
      fileName: () => 'reports.js',
    },
  },
}))
```

| บรรทัด | ทำไมต้องมี |
|---|---|
| `entry` | ชี้ไปที่ "ประตู" ในขั้นที่ 2 (ไม่ใช่ `main.jsx` ซึ่งเป็นของตอนรันเดี่ยว) |
| `formats: ['es']` | ให้ออกมาเป็น ES module เพื่อให้ `import()` ของ browser ใช้ได้ |
| `fileName: () => 'reports.js'` | **ชื่อคงที่ ไม่มี hash** เพราะ host ต้องจดชื่อนี้ไว้ (ผลของมันดูในบท [cache และ deploy](p71-deploy.md)) |
| `define` ของ `process.env.NODE_ENV` | โหมด library **ไม่แทนค่านี้ให้** ถ้าลืม React จะเข้าโหมดพัฒนา ไฟล์ใหญ่ขึ้นเกือบสามเท่า และตอนรันใน browser จะ error ว่า `process is not defined` ใส่เฉพาะตอน build เพื่อไม่กระทบ `bun run dev` |

รัน

```bash
bun run build
```

จะได้ `dist/reports.js` ไฟล์เดียว **React ถูกรวมอยู่ในนั้นด้วย** ขนาดราว 297 KB (77 KB หลัง gzip) นี่คือราคาของท่า Mount ที่เล่าไว้ใน Part 7 remote พก React มาเอง ที่ข้างในมี `createRoot` ของเราอยู่ครบ

## เช็กความเข้าใจ

<details>
<summary>ทำไม <code>mount</code> ต้องคืนฟังก์ชันถอด แทนที่จะมี <code>unmount</code> ฟังก์ชันที่สองให้ host เรียก</summary>

เพราะ `root` ที่ต้องถอดเป็นของ `mount` ครั้งนั้นๆ ถ้าเก็บไว้ในตัวแปรกลางโมดูลเพื่อให้ฟังก์ชันที่สองมองเห็น จะถอดได้แค่กล่องล่าสุดเมื่อ mount หลายกล่อง การคืนฟังก์ชันที่จำ `root` ของตัวเองไว้ (closure) ทำให้แต่ละกล่องถอดได้ถูกตัว

</details>

<details>
<summary>ทำไมต้องมี <code>main.jsx</code> แยกจาก <code>entry.jsx</code></summary>

`entry.jsx` คือสิ่งที่ส่งให้ host ต้องส่งออกแค่ฟังก์ชัน ห้ามมีโค้ดที่รันเองตอนถูกโหลด ส่วน `main.jsx` เป็นของตอนรันเดี่ยวเพื่อพัฒนา มันเรียก `mount` ด้วยของจำลอง และไม่ถูกรวมเข้าไฟล์ที่ build ให้ host

</details>
