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
