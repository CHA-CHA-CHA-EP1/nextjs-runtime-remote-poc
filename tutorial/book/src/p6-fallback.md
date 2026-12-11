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

สร้าง `my-portal/src/ErrorBoundary.jsx`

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

## กฎ

> ทุกที่ที่โหลดของจาก remote ต้องมี `ErrorBoundary` ครอบเสมอ

## เช็กความเข้าใจ

<details>
<summary>Suspense กับ ErrorBoundary ต่างกันยังไง</summary>

Suspense จัดการตอน "ยังโหลดไม่เสร็จ" ส่วน ErrorBoundary จัดการตอน "โหลดหรือทำงานล้มเหลว"

</details>
