// ใช้ตอนรัน remote เดี่ยวๆ (bun run dev) เท่านั้น ไม่เข้าไปอยู่ในไฟล์ที่ build ให้ host
import { mount } from './entry.jsx'

mount(document.getElementById('root'), {
  title: 'รันเดี่ยว',
  api: async () => ({ total: '12,500' }),
  onError: (err) => console.error(err),
})
