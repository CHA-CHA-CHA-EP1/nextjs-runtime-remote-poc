import { createRoot } from 'react-dom/client'
import Reports from './Reports.jsx'

export function mount(el, props) {
  const root = createRoot(el)
  root.render(<Reports {...props} />)
  return () => root.unmount()
}
