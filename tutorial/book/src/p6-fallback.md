# ถ้า remote ล่ม

## ลองทำให้พัง

ปิด server ของ reports (กด `Ctrl+C`) แล้วรีเฟรช portal กดเมนู "รายงาน"

**จอขาวทั้งหน้า** header กับเมนูหายหมด

เพราะการโหลดล้มเหลว แล้ว error นั้นไม่มีใครรับ React จึงถอดทั้งหน้าออก ใน Console จะเห็น

```text
[ Federation Runtime ]: Failed to load script resources. #RUNTIME-008
Failed to fetch dynamically imported module: http://localhost:5174/remoteEntry.js
```

แอปเล็กของอีกทีมล่ม ทำให้ portal ทั้งระบบล่มตาม แบบนี้ยอมไม่ได้

## แก้ด้วย Error Boundary

**Error Boundary** คือ component ที่คอยรับ error จากลูกๆ ของมัน แล้วแสดงของสำรองแทน

ไฟล์ `my-portal/src/ErrorBoundary.jsx` สร้างไว้แล้วใน Part 3 (บท [ให้หน้าหนึ่งพัง](p3-crash.md)) ถ้ายังไม่มี ให้สร้างตามนี้

```jsx
import { Component } from 'react'

class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

export default ErrorBoundary
```

เป็น `class` เพราะ React ยังไม่มี hook สำหรับงานนี้ เขียนครั้งเดียวใช้ได้ตลอด

## ครอบไว้

`my-portal/src/pages/Reports.jsx`

```jsx
import { lazy, Suspense } from 'react'
import ErrorBoundary from '../ErrorBoundary.jsx'

const RemoteReports = lazy(() => import('reports/Reports'))

function Reports() {
  return (
    <ErrorBoundary fallback={<p>ตอนนี้เปิดหน้ารายงานไม่ได้ ลองใหม่ภายหลัง</p>}>
      <Suspense fallback={<p>กำลังโหลด...</p>}>
        <RemoteReports />
      </Suspense>
    </ErrorBoundary>
  )
}

export default Reports
```

ลองอีกครั้งโดยยังปิด reports ไว้ คราวนี้ header กับเมนูยังอยู่ ตรงกลางขึ้นข้อความสำรอง เมนูอื่นใช้ได้ปกติ

เปิด reports กลับมาแล้ว **รีเฟรชหน้า** ก็ใช้ได้เหมือนเดิม

## ทำไมต้องรีเฟรช และสิ่งที่ ErrorBoundary ไม่จับ

เหตุผลที่เปิด reports กลับมาแล้วต้องรีเฟรช: `lazy` จำผลของการโหลดไว้ ถ้าครั้งแรกล้ม มันจะจำว่า "ล้ม" และไม่ลองใหม่ให้เอง การสลับเมนูไปมาจึงไม่ช่วย ถ้าอยากให้มีปุ่ม "ลองใหม่" ที่ไม่ต้องรีเฟรชทั้งหน้า ต้องออกแบบเพิ่ม (ใน POC ใช้การสั่งโหลดหน้าใหม่)

อีกเรื่องคือ ErrorBoundary จับ error ที่เกิดตอน **วาดหน้าจอ** (รวมถึงตอนโหลด `lazy` ล้ม) แต่ **ไม่จับ** error ที่เกิดใน event handler เช่นตอนกดปุ่ม หรือในโค้ดที่ทำงานทีหลัง (เช่น `setTimeout`) ส่วนนั้นต้องจัดการด้วย `try/catch` เอง

และเมื่อ remote ล่มจริง ระบบ federation อาจลองโหลดซ้ำหลายครั้งก่อนยอมแพ้ ทำให้ผู้ใช้เห็น "กำลังโหลด..." ครู่หนึ่งก่อนถึงข้อความสำรอง

## กฎ

> ทุกที่ที่โหลดของจาก remote ต้องมี `ErrorBoundary` ครอบเสมอ

## เช็กความเข้าใจ

<details>
<summary>Suspense กับ ErrorBoundary ต่างกันยังไง</summary>

Suspense จัดการตอน "ยังโหลดไม่เสร็จ" ส่วน ErrorBoundary จัดการตอน "โหลดหรือทำงานล้มเหลว"

</details>
