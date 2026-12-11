# กดเมนูแล้วเปลี่ยนหน้า

## คิดก่อน

ต้องมีใครสักคนจำว่า "ตอนนี้เลือกเมนูไหน" ค่านี้มีสองคนต้องใช้

- **Sidebar** ใช้เพื่อเปลี่ยนค่า (ตอนกดปุ่ม) และทำปุ่มที่เลือกให้เด่น
- **พื้นที่กลาง** ใช้เพื่อเลือกว่าจะแสดงหน้าไหน

กฎของ React: **เก็บ state ไว้ที่ตัวแม่ที่ใกล้ที่สุดของทุกคนที่ต้องใช้** ในที่นี้คือ `App`

```text
            App  (state: page)
             │
   ส่งค่าลงไป │  ▲ เรียกฟังก์ชันเพื่อแจ้งกลับ
             ▼  │
          Layout ──▶ Sidebar
```

ข้อมูลไหล **ลง** ทาง props ส่วนลูกจะบอกแม่ ต้องเรียกฟังก์ชันที่แม่ส่งมาให้

## หน้าที่เหลือ

`src/pages/Home.jsx`

```jsx
function Home() {
  return <h2>ยินดีต้อนรับ</h2>
}

export default Home
```

`src/pages/Settings.jsx`

```jsx
function Settings() {
  return <h2>ตั้งค่า</h2>
}

export default Settings
```

## App: เก็บ state

```jsx
import { useState } from 'react'
import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'

const pages = {
  home: Home,
  reports: Reports,
  settings: Settings,
}

function App() {
  const [page, setPage] = useState('home')
  const Page = pages[page]

  return (
    <Layout page={page} onSelect={setPage}>
      <Page />
    </Layout>
  )
}

export default App
```

- `page` เก็บ id ของเมนูที่เลือก เริ่มที่ `'home'`
- `pages[page]` หยิบ component ที่ตรงกับ id
- ต้องตั้งชื่อ `Page` ตัวใหญ่ เพราะเป็น component

## Layout: ส่งต่อ

แก้สองจุดใน `src/Layout.jsx`

```jsx
function Layout({ page, onSelect, children }) {
```

```jsx
        <Sidebar page={page} onSelect={onSelect} />
```

## Sidebar: แจ้งกลับ

แก้ฟังก์ชัน `Sidebar` (array `menus` เหมือนเดิม)

```jsx
function Sidebar({ page, onSelect }) {
  return (
    <nav style={{ width: 160, padding: 16, borderRight: '1px solid #ddd' }}>
      {menus.map((menu) => (
        <button
          key={menu.id}
          onClick={() => onSelect(menu.id)}
          style={{
            display: 'block',
            width: '100%',
            marginBottom: 8,
            fontWeight: page === menu.id ? 'bold' : 'normal',
          }}
        >
          {menu.label}
        </button>
      ))}
    </nav>
  )
}
```

## เกิดอะไรตอนกด "รายงาน"

```text
1. กดปุ่ม           → Sidebar เรียก onSelect('reports')
2. onSelect คือ setPage → state ใน App เปลี่ยน
3. React เรียก App() ใหม่ → Page กลายเป็น Reports
4. React แก้ DOM    → ตรงกลางเปลี่ยน, ปุ่ม "รายงาน" ตัวหนา
```

หน้าเว็บ **ไม่ได้โหลดใหม่** เปลี่ยนแค่ DOM บางส่วน เว็บแบบนี้เรียกว่า **SPA** (Single Page Application)

> ข้อจำกัด: URL ไม่เปลี่ยน กดรีเฟรชจะกลับไปหน้าแรก โปรเจกต์จริงใช้ router เช่น React Router มาจัดการ เล่มนี้ไม่ใช้เพื่อให้เห็นกลไกชัดๆ

## สรุปภาค 1-3

ตอนนี้คุณรู้แล้วว่า

- Browser อ่านแค่ HTML, CSS, JavaScript และเราจึงต้อง build
- React วาดลงกล่อง `#root` ผ่าน `createRoot`
- Component คือฟังก์ชัน, props คือค่าที่ส่งเข้า, state คือค่าที่จำไว้
- Portal คือ Layout ที่เว้นช่องกลางไว้สลับหน้า

และมีปัญหาที่ยังไม่ได้แก้: ทุกหน้าอยู่ในโปรเจกต์เดียว ทีมไหนแก้หน้าตัวเอง ต้อง build และ deploy ทั้ง portal ใหม่

## เช็กความเข้าใจ

<details>
<summary>ทำไมไม่เก็บ state ไว้ใน Sidebar</summary>

เพราะพื้นที่กลางก็ต้องรู้ว่าเลือกเมนูไหน ถ้าเก็บใน Sidebar คนอื่นจะเอาไปใช้ไม่ได้ จึงยกขึ้นไปไว้ที่ `App` ซึ่งเป็นแม่ของทั้งคู่

</details>
