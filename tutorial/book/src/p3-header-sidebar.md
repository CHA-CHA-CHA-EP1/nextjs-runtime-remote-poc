# Header และ Sidebar

## Header

สร้าง `src/Header.jsx`

```jsx
function Header({ title }) {
  return (
    <header style={{ background: '#0f766e', color: 'white', padding: 16 }}>
      <strong>{title}</strong>
    </header>
  )
}

export default Header
```

- `title` เป็น **props** ใครเรียกใช้เป็นคนกำหนดข้อความ
- `style={{ ... }}` มีปีกกาสองชั้น ชั้นนอกแปลว่า "ตรงนี้คือ JavaScript" ชั้นในคือ object ของ CSS
- ชื่อ CSS เขียนแบบ camelCase เช่น `background-color` เป็น `backgroundColor`

ลองดูผลโดยแก้ `src/App.jsx`

```jsx
import Header from './Header.jsx'

function App() {
  return <Header title="My Portal" />
}

export default App
```

รัน `bun run dev` จะเห็นแถบสีเขียวมีคำว่า My Portal

## Sidebar

สร้าง `src/Sidebar.jsx`

```jsx
const menus = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'reports', label: 'รายงาน' },
  { id: 'settings', label: 'ตั้งค่า' },
]

function Sidebar() {
  return (
    <nav style={{ width: 160, padding: 16, borderRight: '1px solid #ddd' }}>
      {menus.map((menu) => (
        <button key={menu.id} style={{ display: 'block', width: '100%', marginBottom: 8 }}>
          {menu.label}
        </button>
      ))}
    </nav>
  )
}

export default Sidebar
```

## .map() และ key

เราไม่ได้เขียน `<button>` สามรอบ แต่เก็บเมนูไว้ใน array แล้วใช้ `.map()` แปลงแต่ละตัวเป็นปุ่ม

```text
[ {home}, {reports}, {settings} ]
        │ .map()
        ▼
[ <button>, <button>, <button> ]
```

อยากเพิ่มเมนู ก็เพิ่มหนึ่งบรรทัดใน array

`key={menu.id}` คือป้ายชื่อให้ React แยกออกว่าปุ่มไหนเป็นปุ่มไหนตอนรายการเปลี่ยน ต้องไม่ซ้ำกัน ถ้าลืมใส่ จะมีคำเตือนใน Console

## เช็กความเข้าใจ

<details>
<summary>อยากเพิ่มเมนู "ช่วยเหลือ" ต้องแก้ตรงไหน</summary>

เพิ่ม `{ id: 'help', label: 'ช่วยเหลือ' }` ใน array `menus` ปุ่มจะโผล่เอง (ส่วนหน้าที่จะแสดง ต้องสร้างเพิ่มในบทถัดๆ ไป)

</details>
