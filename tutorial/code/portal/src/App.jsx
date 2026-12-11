import { useState } from 'react'
import Layout from './Layout.jsx'
import Home from './pages/Home.jsx'
import Reports from './pages/Reports.jsx'
import Settings from './pages/Settings.jsx'

const pages = {
  home: Home,
  reports: Reports,
  settings: Settings,
}

function App() {
  const [page, setPage] = useState('home')
  const Page = pages[page]

  return (
    <Layout page={page} onSelect={setPage}>
      <Page />
    </Layout>
  )
}

export default App
