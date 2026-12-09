'use client'
import { useEffect, useState } from 'react'
export default function Sidebar() {
  const [apps, setApps] = useState([])
  useEffect(() => { fetch('/registry.json', { cache: 'no-store' }).then(r => r.json()).then(d => setApps(d.apps)) }, [])
  return (
    <nav style={{ width: 180, background: '#eee', padding: 12, minHeight: '90vh' }}>
      <div><a href="/">Home</a></div>
      {apps.map(a => <div key={a.id}><a href={`/apps/?id=${a.id}`}>{a.title}</a></div>)}
    </nav>
  )
}
