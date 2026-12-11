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
