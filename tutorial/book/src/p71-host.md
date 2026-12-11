# ฝั่ง host: เสิร์ฟด้วย CORS แล้วเรียก mount

มีไฟล์ `reports.js` แล้ว บทนี้เสิร์ฟมัน แล้วให้ portal เรียกใช้

## ขั้นที่ 1: เสิร์ฟ remote พร้อม CORS

host กับ remote อยู่คนละ origin (คนละพอร์ตก็ถือว่าคนละ origin ตามบท [origin](p1-origin.md)) server ของ remote จึงต้องส่ง header อนุญาต origin ของ portal เปิด terminal ใหม่ที่โฟลเดอร์ `mount-no-lib`

```bash
node ../tools/static-server.mjs reports-remote/dist 5174 cors http://localhost:5173
```

คำสั่งนี้เสิร์ฟโฟลเดอร์ `dist` ที่พอร์ต 5174 และอนุญาตเฉพาะ `http://localhost:5173` ซึ่งเป็นที่อยู่ของ portal

## ขั้นที่ 2: portal เรียกใช้

เพิ่มสคริปต์นี้ใน `my-old-portal/index.html` ต่อจาก `<div id="slot"></div>`

```html
<script type="module">
  const REMOTE_URL = 'http://localhost:5174/reports.js'
  const slot = document.getElementById('slot')
  let unmount = null

  document.getElementById('open').onclick = async () => {
    if (unmount) return
    try {
      const mod = await import(REMOTE_URL)
      unmount = mod.mount(slot, {
        title: 'จาก portal',
        api: async (path) => ({ total: '12,500' }),
        onError: (err) => console.error('remote แจ้งว่ามี error', err),
      })
    } catch (err) {
      slot.textContent = 'ตอนนี้เปิดรายงานไม่ได้ ลองใหม่ภายหลัง'
      console.error(err)
    }
  }

  document.getElementById('close').onclick = () => {
    unmount?.()
    unmount = null
  }
</script>
```

อ่านทีละส่วน

1. `import(REMOTE_URL)` ขอไฟล์จากอีกเว็บ ได้ module กลับมา
2. `mod.mount(slot, props)` เรียกฟังก์ชันที่ remote ส่งออก ส่งกล่องเปล่ากับของที่ remote ต้องใช้ (บทถัดไปลงรายละเอียด)
3. ค่าที่คืนมาคือฟังก์ชันถอด เก็บไว้ใน `unmount`
4. `if (unmount) return` กันการกดเปิดซ้ำจนสร้าง root ซ้อนบนกล่องเดิม
5. ปุ่มปิดเรียก `unmount()` แล้วกล่องจะว่าง กดเปิดใหม่ได้อีก
6. `try/catch` รับกรณีโหลดไฟล์ไม่ได้ (remote ล่ม, CORS ผิด) แล้วแสดงข้อความสำรอง ห้ามปล่อยให้พังเงียบ (เรื่องเดียวกับบท [ถ้า remote ล่ม](p6-fallback.md))

## ลองดู

รีเฟรช `http://localhost:5173` กด "เปิดรายงาน" จะเห็นกรอบเส้นประของ remote ขึ้นในช่อง กด "ปิดรายงาน" แล้วหายไป กดเปิดอีกก็กลับมา ซึ่งหมายความว่า `unmount` ถอดของได้สะอาดจริง

เปิดแท็บ Network (บท [origin](p1-origin.md)) ตอนกดเปิด จะเห็นคำขอ `reports.js` ไปที่พอร์ต 5174 ครั้งเดียว ก่อนกดเปิดไม่มีคำขอนั้น นี่คือ "โหลดตอนจะใช้" เหมือนที่ `lazy` ทำใน Part 2 เพียงแต่ไฟล์อยู่อีกเว็บ

ถึงตรงนี้ **ท่า Mount ทำงานครบ โดยไม่มี library ของ Module Federation** portal เก่าแก้แค่เพิ่มช่องกับสคริปต์ชุดเดียว ส่วนเรา build และ deploy `reports.js` ได้เองโดยไม่ต้องรอใคร

## ถ้า portal ใช้ bundler

ถ้า portal ไม่ใช่ HTML ธรรมดา แต่ build ด้วย Vite หรือ webpack มันจะพยายามอ่าน `import(...)` ตอน build ซึ่งเราไม่อยากให้ทำกับ URL ของคนอื่น ให้บอกมันปล่อยผ่าน เช่นใน Vite เขียน `import(/* @vite-ignore */ REMOTE_URL)`

## เช็กความเข้าใจ

<details>
<summary>ทำไมกดปุ่ม "เปิดรายงาน" ถึงเห็นคำขอ <code>reports.js</code> ที่พอร์ต 5174 เฉพาะตอนกด</summary>

เพราะ `import()` ที่เขียนข้างในฟังก์ชัน `onclick` ถูกเรียกเมื่อผู้ใช้กดเท่านั้น (import แบบรอได้ ตามบท [แยกไฟล์ด้วย lazy](p2-split.md)) หน้าเว็บตอนเปิดครั้งแรกจึงไม่ได้ขอไฟล์นี้เลย

</details>

<details>
<summary>เปลี่ยนเลขพอร์ตของ portal เป็น 5175 โดยไม่แก้คำสั่งเสิร์ฟ remote จะเกิดอะไรขึ้น</summary>

กดเปิดแล้วจะขึ้นข้อความสำรอง และ Console บอกว่าถูก CORS บล็อก เพราะ server ของ remote อนุญาตเฉพาะ `http://localhost:5173` เท่านั้น origin ใหม่ (`:5175`) ไม่อยู่ในรายการ ต้องเปลี่ยนค่าที่ส่งท้ายคำสั่งให้ตรง

</details>
