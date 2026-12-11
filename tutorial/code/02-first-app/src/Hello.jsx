import { useState } from 'react'

function Hello({ name }) {
  const [count, setCount] = useState(0)

  return (
    <div>
      <h2>สวัสดี {name}</h2>
      <button onClick={() => setCount(count + 1)}>กดไปแล้ว {count} ครั้ง</button>
    </div>
  )
}

export default Hello
