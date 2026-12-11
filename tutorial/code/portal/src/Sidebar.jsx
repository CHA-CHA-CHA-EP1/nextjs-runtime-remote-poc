const menus = [
  { id: 'home', label: 'หน้าแรก' },
  { id: 'reports', label: 'รายงาน' },
  { id: 'settings', label: 'ตั้งค่า' },
]

function Sidebar({ page, onSelect }) {
  return (
    <nav style={{ width: 160, padding: 16, borderRight: '1px solid #ddd' }}>
      {menus.map((menu) => (
        <button
          key={menu.id}
          onClick={() => onSelect(menu.id)}
          style={{
            display: 'block',
            width: '100%',
            marginBottom: 8,
            fontWeight: page === menu.id ? 'bold' : 'normal',
          }}
        >
          {menu.label}
        </button>
      ))}
    </nav>
  )
}

export default Sidebar
