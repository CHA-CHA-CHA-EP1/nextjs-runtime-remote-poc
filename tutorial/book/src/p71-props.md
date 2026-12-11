# ส่งของเข้า mount: ให้ remote ไม่ต้องเดา

ในบทก่อน host ส่ง `title`, `api` และ `onError` เข้า `mount` ไปแล้ว บทนี้อธิบายว่าทำไมต้องทำแบบนั้น และถ้า host เป็น React ต้องเขียนต่างไปยังไง

## หลัก: host ส่งของที่ remote ต้องพึ่ง

remote ถูกเอาไปวางในหน้าของคนอื่น มันจึงไม่ควรเดาเรื่องรอบตัว เช่น API อยู่ที่ไหน ใครล็อกอินอยู่ ผิดพลาดแล้วแจ้งใคร แต่ให้ **host ส่งเข้ามาตอน mount** (เรียกว่า dependency injection) ข้อดีที่เห็นได้ทันทีคือ ตอนรันเดี่ยว (`main.jsx` ในบท [ฝั่ง remote](p71-remote.md)) เราส่งของจำลองเข้าไป ตอนอยู่ใน portal ส่งของจริง โค้ดของ remote เป็นชุดเดียวกัน

ตัวอย่างของที่ควรส่ง

```jsx
mod.mount(slot, {
  api: (path, init) => portalFetch('/api/reports' + path, init), // เรียก API
  getToken: () => auth.getToken(),         // ขอ token ล่าสุดเมื่อไรก็ได้
  user: { id: 'u1', name: 'สมชาย' },       // ใครล็อกอินอยู่
  locale: 'th',                            // ภาษา
  basePath: '/reports',                    // remote อยู่ใต้ URL ไหนของ portal
  onNavigate: (path) => router.push(path), // ให้ remote สั่ง portal เปลี่ยนหน้า
  onError: (err) => report(err),           // remote แจ้งกลับเมื่อมีปัญหา
})
```

ตัวอย่างที่รันจริงในบทก่อนใช้แค่ `title`, `api` และ `onError` เพื่อให้เรียบง่าย ที่เหลือเป็นรูปแบบที่ใช้ในงานจริง **ยังไม่ได้ลองรัน** แต่ใช้กลไกเดียวกัน (ส่งเป็น props ธรรมดา)

## ข้อควรระวัง

- **ส่ง token เป็นฟังก์ชัน ไม่ใช่ค่าตายตัว** token หมดอายุและถูก refresh ได้ ถ้าส่งสตริงตอน mount ผ่านไปสักพักจะใช้ไม่ได้ `getToken()` ให้ค่าล่าสุดทุกครั้งที่เรียก
- **อย่าส่งมากเกินจำเป็น** ยิ่งส่งมาก สัญญายิ่งใหญ่และแก้ยาก และอย่าส่งของที่ remote ไม่ควรมีสิทธิ์ (เช่นอ็อบเจกต์ auth ทั้งก้อน ส่งแค่ `getToken` ก็พอ)
- **ค่าที่เปลี่ยนทีหลังต้องมีทางส่ง** เช่นผู้ใช้เปลี่ยนภาษา ท่านี้ส่ง props ใหม่หลัง mount ไม่ได้ ต้องเพิ่มฟังก์ชัน `update(props)` ให้ `mount` คืนมาอีกตัว หรือ unmount แล้ว mount ใหม่
- **ใส่ค่าเริ่มต้นฝั่ง remote** เพื่อให้รันแยกได้ถ้าบาง props ไม่ถูกส่งมา

## API ที่ remote เรียกออกจากที่ไหน

เรื่องนี้พลาดบ่อย โค้ดของ remote รันในหน้าของ portal ดังนั้น `fetch('/api/reports')` (path สั้น) จะไปที่ **portal** ไม่ใช่ server ของเรา ถ้าอยากไป backend ของเรา ต้องให้ portal ตั้ง proxy หรือใช้ URL เต็มพร้อม CORS ที่ฝั่ง API รายละเอียดอยู่ในบท [สัญญา mount](p71-contract.md) นี่คืออีกเหตุผลที่ให้ host ส่ง `api` เข้ามา เพราะ remote ไม่ต้องรู้ว่า API อยู่ที่ไหน

## ถ้า host เป็น React

ตัวอย่างที่ผ่านมา host เป็น HTML ธรรมดา ถ้า host เป็น React ต้องใส่ `mount` กับ `unmount` ให้ตรงกับวงจรของ component โดยใช้ `ref` ชี้กล่อง และ `useEffect` (บท [State](p2-state.md)) ให้เรียกตอนขึ้นจอและเก็บกวาดตอนหายไป

```jsx
const box = useRef(null)
const [offline, setOffline] = useState(false)

useEffect(() => {
  let cancelled = false
  let unmount = null

  import(/* @vite-ignore */ REMOTE_URL)
    .then((mod) => {
      if (cancelled) return
      unmount = mod.mount(box.current, { title: 'จาก portal', api, onError })
    })
    .catch(() => !cancelled && setOffline(true))

  return () => {
    cancelled = true
    unmount?.()
  }
}, [])

if (offline) return <p>ตอนนี้เปิดรายงานไม่ได้ ลองใหม่ภายหลัง</p>
return <div ref={box} />
```

ตัวแปร `cancelled` กันกรณีผู้ใช้เปลี่ยนหน้าก่อนที่ remote จะโหลดเสร็จ ถ้าไม่มี จะ mount ลงกล่องที่ถูกถอดไปแล้ว

โค้ดนี้มีโครงเดียวกับโค้ด host ใน POC ของเล่ม (บท [Mount / Unmount](p7-mount.md)) แต่ฝั่ง host แบบ React ใน Part 7.1 **ไม่ได้รันแยกต่างหาก** ตัวอย่างที่รันจริงคือ host แบบ HTML

## เช็กความเข้าใจ

<details>
<summary>ทำไมควรให้ host ส่ง <code>api</code> เข้ามา แทนที่ remote จะเรียก <code>fetch</code> เอง</summary>

เพราะ remote ไม่ควรรู้ว่า API อยู่ที่ไหนหรือแนบ token ยังไง ซึ่งขึ้นกับ portal และตอนรันใน portal path สั้นๆ จะชี้ไปที่ portal ไม่ใช่ server ของเรา การให้ host ส่ง `api` ทำให้เรื่อง URL, token, และการจัดการ 401 อยู่ที่เดียว และรันเดี่ยวตอนพัฒนาได้ด้วยการส่งของจำลอง

</details>

<details>
<summary>ทำไมฝั่ง host แบบ React ต้องมีตัวแปร <code>cancelled</code></summary>

เพราะ `import()` เป็นงานที่รอได้ ถ้าผู้ใช้ออกจากหน้าก่อนโหลดเสร็จ ฟังก์ชันเก็บกวาดของ `useEffect` ทำงานไปแล้วแต่ `then` ยังจะทำงานต่อ และไป mount ลงกล่องที่ไม่มีอยู่แล้ว ตัวแปร `cancelled` ทำให้ `then` เช็กก่อนว่ายังควรทำต่อไหม

</details>
