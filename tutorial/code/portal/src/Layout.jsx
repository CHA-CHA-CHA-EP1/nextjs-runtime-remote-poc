import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'

function Layout({ page, onSelect, children }) {
  return (
    <div style={{ fontFamily: 'sans-serif' }}>
      <Header title="My Portal" />
      <div style={{ display: 'flex', minHeight: '80vh' }}>
        <Sidebar page={page} onSelect={onSelect} />
        <main style={{ flex: 1, padding: 24 }}>{children}</main>
      </div>
    </div>
  )
}

export default Layout
