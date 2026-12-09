import Sidebar from '../components/Sidebar'
export default function RootLayout({ children }) {
  return (
    <html><body style={{ margin: 0, fontFamily: 'sans-serif' }}>
      <header style={{ background: '#222', color: '#fff', padding: 12 }}>Main Portal</header>
      <div style={{ display: 'flex' }}>
        <Sidebar />
        <main style={{ padding: 16, flex: 1 }}>{children}</main>
      </div>
    </body></html>
  )
}
