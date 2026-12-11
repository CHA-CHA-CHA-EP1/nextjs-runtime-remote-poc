# Error ที่เจอบ่อย

| อาการ | สาเหตุที่พบบ่อย | แก้ |
|---|---|---|
| `Target container is not a DOM element` | `getElementById` หากล่องไม่เจอ | เช็ก `id` ใน `index.html` |
| `Failed to load script resources. #RUNTIME-008` | remote ไม่ได้เปิด หรือ URL ผิด | เปิด URL ของ `remoteEntry.js` ใน browser ดูตรงๆ |
| `blocked by CORS policy` | remote ไม่อนุญาตโดเมนของ host | ตั้ง CORS ฝั่ง remote |
| `Invalid hook call` | มี React สองชุด | ใส่ `shared` + `singleton: true` ทั้งสองฝั่ง |
| `Port 5173 is already in use` | มี server เก่าเปิดค้าง | ปิดตัวเก่า (`Ctrl+C`) |
| แก้ remote แล้ว host ยังเห็นของเก่า | cache | รีเฟรชแบบล้าง cache และเช็ก `Cache-Control` |
| จอขาวทั้งหน้าเมื่อ remote ล่ม | ไม่มี ErrorBoundary | ครอบจุดที่โหลด remote |

## วิธีไล่ปัญหา

1. เปิด Console (F12) อ่าน error บรรทัดแรก
2. เปิดแท็บ Network ดูว่า `remoteEntry.js` โหลดได้ไหม (สถานะ 200)
3. เปิด remote เดี่ยวๆ ว่าทำงานเองได้ไหม
4. เช็กว่าชื่อตรงกันสามที่: `name` ฝั่ง remote, `remotes` ฝั่ง host, และใน `import()`
