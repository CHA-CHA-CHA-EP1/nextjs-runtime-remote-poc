'use client'
import { useEffect, useRef, useState } from 'react'
import { init, loadRemote } from '@module-federation/enhanced/runtime'

export default function Apps() {
  const slot = useRef(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    let unmount
    const id = new URLSearchParams(location.search).get('id')
    ;(async () => {
      try {
        const { apps } = await (await fetch('/registry.json', { cache: 'no-store' })).json()
        const app = apps.find(a => a.id === id)
        if (!app) throw new Error('unknown app: ' + id)
        const name = app.module.split('/')[0]
        init({ name: 'portal', remotes: [{ name, entry: app.entry }] })
        const mod = await loadRemote(app.module)
        mod.mount(slot.current, { title: 'from portal' })
        unmount = mod.unmount
      } catch (e) { setError(String(e)) }   // remote พัง → portal ยังอยู่
    })()
    return () => unmount?.()
  }, [])
  return error ? <pre style={{ color: 'red' }}>Remote failed: {error}</pre> : <div ref={slot} />
}
