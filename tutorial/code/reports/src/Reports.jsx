import { useState } from 'react'

function Reports() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ border: '2px dashed #f59e0b', padding: 16 }}>
      <h2>รายงาน (มาจากแอป reports)</h2>
      <p>ยอดขายวันนี้: 12,500 บาท</p>
      <button onClick={() => setCount(count + 1)}>กดไปแล้ว {count} ครั้ง</button>
    </div>
  )
}

export default Reports
