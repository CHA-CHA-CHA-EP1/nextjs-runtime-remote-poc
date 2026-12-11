# Layout และพื้นที่ตรงกลาง

## Layout คือกรอบ

สร้าง `src/Layout.jsx`

```jsx
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'

function Layout({ children }) {
  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <Header title="My Portal" />
      <div style={{ display: 'flex', minHeight: '80vh' }}>
        <Sidebar />
        <main style={{ flex: 1, padding: 24 }}>{children}</main>
      </div>
    </div>
  )
}

export default Layout
```

`display: 'flex'` ทำให้ Sidebar กับพื้นที่กลางวางข้างกัน ส่วน `flex: 1` ให้พื้นที่กลางกินที่ที่เหลือทั้งหมด

## children คืออะไร

`children` เป็น props พิเศษ คือ **ของที่อยู่ระหว่างแท็กเปิดกับแท็กปิด**

```jsx
<Layout>
  <Reports />      {/* ← อันนี้กลายเป็น children */}
</Layout>
```

Layout ไม่ต้องรู้ว่าข้างในคืออะไร มันแค่เว้นช่องไว้ จำภาพ "กรอบที่เว้นช่องกลาง" ไว้ เพราะ Part ถัดไป ช่องนี้จะใส่ของจากอีกเว็บ

## สร้างหน้าแรกที่จะไปอยู่ตรงกลาง: หน้ารายงาน

สร้าง `src/pages/Reports.jsx`

```jsx
function Reports() {
  return (
    <div>
      <h2>รายงาน</h2>
      <p>ยอดขายวันนี้: 12,500 บาท</p>
    </div>
  )
}

export default Reports
```

## ประกอบร่าง

แก้ `src/App.jsx`

```jsx
import Layout from './Layout.jsx'
import Reports from './pages/Reports.jsx'

function App() {
  return (
    <Layout>
      <Reports />
    </Layout>
  )
}

export default App
```

จะเห็นหัวเว็บด้านบน เมนูด้านซ้าย และรายงานตรงกลาง ปุ่มเมนูยังกดไม่ได้ บทหน้าจะทำ

ข้อสังเกตเรื่อง style: ทุกส่วนในบทนี้เขียน style แบบ inline (`style={{ ... }}`) ซึ่งมีผลเฉพาะ element นั้น จึงไม่ไปทับส่วนอื่น ถ้าเปลี่ยนเป็นไฟล์ CSS ที่เขียนตัวเลือกกว้างๆ เช่น `button { ... }` มันจะมีผลกับทั้งหน้า Part ถัดไป จะเห็นว่าเรื่องนี้สำคัญตอนมีสองแอปอยู่หน้าเดียวกัน ([ข้อกังวลเรื่อง Style](p7-concerns.md))

## สังเกตบรรทัด import

```jsx
import Reports from './pages/Reports.jsx'
```

`./` แปลว่าไฟล์ **อยู่ในโปรเจกต์เรา** ตอน build โค้ดของ `Reports` ถูกรวมเข้าไปในไฟล์ของ portal เลย

> **บรรทัดนี้คือตัวเอกของ Part ถัดไป** ถ้า `Reports` เป็นของอีกทีม อยู่อีก repo และ deploy แยกกัน บรรทัดนี้จะเขียนยังไง? Module Federation คือคำตอบหนึ่ง

## เช็กความเข้าใจ

<details>
<summary>ถ้า Layout ลืมเขียน {children} จะเกิดอะไร</summary>

Header กับ Sidebar แสดงปกติ แต่ตรงกลางว่าง ถึง App จะส่ง `<Reports />` มาก็ไม่มีใครเอาไปวาง ไม่มี error ด้วย

</details>
