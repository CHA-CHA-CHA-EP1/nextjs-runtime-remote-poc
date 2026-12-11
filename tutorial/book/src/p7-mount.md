# ท่า 4: Mount / Unmount

## คืออะไร

remote ไม่ส่ง component แต่ส่ง **ฟังก์ชันที่รับกล่องเปล่า** ไปวาดเอง host แค่เตรียมกล่อง (`<div>`) และเรียกฟังก์ชันนั้น

จำได้ไหมจาก Part 2: `createRoot` รับกล่องใบไหนก็ได้ ท่านี้คือการใช้ข้อเท็จจริงนั้นตรงๆ

## ทำงานยังไง

```text
host                                      remote
 React ของ host                            React ของ remote (อีกชุด)
   │ วาดกล่อง <div ref={box}>                  │
   │                                          │
   │ loadRemote('app2/Reports')  ───────────▶ │
   │ mod.mount(box, props)       ───────────▶ │ createRoot(box).render(<Reports/>)
   │                                          │
   │ (ผู้ใช้เปลี่ยนหน้า)                          │
   │ mod.unmount()               ───────────▶ │ root.unmount()
```

สอง React คนละชุด คนละต้นไม้ ใช้กล่องเดียวกันเป็นจุดนัดพบ

## โค้ด: จาก POC ของเรา

ฝั่ง remote `secondary/src/exposes.jsx` (ทดสอบ build แล้ว)

```jsx
import { createRoot } from "react-dom/client";
import Reports from "./Reports";
let root;
export function mount(el, props) {
  root = createRoot(el);
  root.render(<Reports {...props} />);
}
export function unmount() {
  root?.unmount();
}
```

ตั้งค่า rspack ให้ expose ออกมา และ **ไม่ใส่ `shared`**

```js
new ModuleFederationPlugin({
  name: 'app2',
  filename: 'remoteEntry.js',
  exposes: { './Reports': './src/exposes.jsx' },
  manifest: true,
})
```

ฝั่ง host `portal/app/menu1/page.jsx` (ย่อ)

```jsx
useEffect(() => {
  let cancelled = false
  let remote = null

  loadRemote("app2/Reports")
    .then((mod) => {
      if (cancelled) return
      mod.mount(box.current, { title: "from portal" })
      remote = mod
    })
    .catch(() => !cancelled && setOffline(true))

  return () => {
    cancelled = true
    remote?.unmount()
  }
}, [])

return <div ref={box} />
```

ตัวแปร `cancelled` กันกรณีผู้ใช้เปลี่ยนหน้าก่อนที่ remote จะโหลดเสร็จ ถ้าไม่มี จะ mount ลงกล่องที่ถูกถอดไปแล้ว

## ข้อสังเกตจากโค้ด POC ที่ควรรู้

โค้ด `exposes.jsx` ข้างบนเก็บ `root` ไว้ตัวแปรเดียวระดับโมดูล ซึ่งใช้ได้ถ้าในหน้ามี Reports **ชิ้นเดียว** แต่ถ้า mount สองกล่อง ตัวที่สองจะเขียนทับ `root` ของตัวแรก แล้ว `unmount()` จะเก็บกวาดได้แค่ตัวสุดท้าย

วิธีที่แข็งแรงกว่าคือให้ `mount` คืนฟังก์ชัน unmount ของตัวเอง

```jsx
export function mount(el, props) {
  const root = createRoot(el)
  root.render(<Reports {...props} />)
  return () => root.unmount()
}
```

อีกเรื่องคือ POC ยังไม่มีทางส่ง props ใหม่หลัง mount ถ้า host ต้องการเปลี่ยนค่า (เช่นผู้ใช้เปลี่ยนภาษา) ต้องเพิ่มฟังก์ชัน `update(props)` หรือ unmount แล้ว mount ใหม่

## ลดราคาของ React ชุดที่สอง

ท่านี้ผู้ใช้ต้องโหลด React อีกชุด (ราว 69 KB gzip ใน POC) ลดได้หลายทาง เรียงจากเสี่ยงน้อยไปมาก **ทางเหล่านี้ยังไม่ได้ลองรันในเล่มนี้** นอกจากตัวเลขขนาดไฟล์

1. **ยอมรับแล้ววัดก่อน** ก้อนนี้โหลดเมื่อผู้ใช้เปิดหน้าของเราเท่านั้น (เป็น `lazy`) ถ้าไฟล์มี hash และตั้ง cache แบบ `immutable` ผู้ใช้จ่ายครั้งเดียว ครั้งต่อไปมาจาก cache เว็บภายในองค์กรมักพอแล้ว
2. **ให้ remote ใช้ React ของ host ถ้าเข้ากันได้** ตั้ง `shared` ของ React ฝั่ง remote แบบไม่บังคับ singleton พร้อมช่วงเวอร์ชัน (เช่น `^18`) ถ้า host เปิด React ให้และเวอร์ชันอยู่ในช่วง remote จะใช้ของ host ถ้าไม่เข้ากันจะโหลดของตัวเอง ข้อแม้คือ host ต้องประกาศ `shared` ด้วย แปลว่าแก้มากกว่าแค่เพิ่มช่อง และความอิสระเรื่องเวอร์ชันลดลงตามช่วงที่ตั้ง
3. **ให้สองฝั่งโหลด React จาก URL เดียวกัน** (CDN หรือ import map) browser cache ไฟล์เดียว ไม่ต้องพึ่ง MF ข้อแม้คือ host ต้องปรับ และต้องเลือกเวอร์ชันให้ตรงกัน
4. **ใช้ Preact ฝั่ง remote** ผ่านชั้นความเข้ากันได้ `preact/compat` เล็กกว่ามาก แต่ library บางตัวอาจทำงานไม่เหมือนเดิม ต้องทดสอบหนักกว่า

## ทำเองทีละขั้น และสัญญา

- อยากลงมือทำท่านี้ตั้งแต่ศูนย์โดยไม่ใช้ library (สร้างโปรเจกต์สองอัน) → [Part 7.1](p71-start.md)
- ต้องตกลงอะไรกับทีม host (API ออกจาก origin ไหน, ส่งอะไรเข้า `mount`, error ใครรับ) → [สัญญา mount](p71-contract.md)

## ข้อกังวล

| ข้อ | ผลของท่านี้ |
|---|---|
| 1. Coupling | **ต่ำที่สุดในท่าที่ส่ง UI** ผูกกันแค่ ชื่อ expose, รูปแบบ `mount(el, props)` / `unmount()`, และ props |
| 2. Performance | **จ่ายแพงกว่า** ผู้ใช้โหลด React อีกชุด จาก POC: ก้อนที่มี React เป็น 218 KB (69 KB หลัง gzip) |
| 3. Security | สิทธิ์เท่ากับ host เหมือนทุกท่า |
| 4. Version | **อิสระที่สุด** ใช้ React 18 หรือ 19 ก็ได้ ต่างกันได้ และไม่ใช่ React ก็ได้ (Vue, Svelte ที่มี `mount`) |
| 5. Style | ปนกันได้ เหมือนท่า Component เพราะอยู่ในหน้าเดียวกัน |
| 6. State | **ข้ามยาก** ส่งได้แค่ props ตอน mount, callback, และ event บน `window` **Context ข้ามไม่ได้** เพราะเป็นสองต้นไม้ |
| 7. Routing | ต้องจัดการเอง remote ไม่รู้ว่า URL ของ host เป็นยังไง |
| 8. Failure | **error ตอนวาดของ remote ไม่ลามถึง host** (คนละต้นไม้) แต่ host ก็ไม่รู้ด้วย ต้องใส่ ErrorBoundary ไว้ **ภายใน** remote เอง และ host ต้องรับมือกรณีโหลดไม่ได้แยกต่างหาก |
| 9. Deploy | อิสระที่สุด remote อัปเกรด React ได้โดยไม่ถามใคร |
| 10. DX | debug ยากขึ้น เพราะมีสอง React DevTools จะเห็นสองต้นไม้ |

## ข้อควรระวังเฉพาะท่านี้

- **เก็บกวาดให้หมด:** `unmount` ต้องหยุด timer, ถอด event listener, และปิดการเชื่อมต่อ ถ้าไม่ทำ สิ่งเหล่านี้สะสมทุกครั้งที่ผู้ใช้สลับเมนู
- **ของที่ไปต่อท้าย `<body>`:** tooltip หรือ modal จาก library บางตัวไม่ได้อยู่ในกล่องของเรา ต้องแน่ใจว่า `unmount` เก็บกวาดมันด้วย
- **ลำดับ unmount:** ถ้า host และ remote ถอดกล่องพร้อมกัน บางครั้งต้องเลื่อนการ unmount ไปรอบถัดไป (เช่น `setTimeout`) เพื่อไม่ให้สอง React แย่งกันแก้ DOM
- **กล่องใหม่ทุกครั้ง:** อย่า `createRoot` ซ้ำบนกล่องเดิมโดยไม่ถอดอันแรก ในโหมดพัฒนา React จะเตือน แต่ในไฟล์ที่ build จะเงียบและ root แรกค้างอยู่ (ลองแล้วในบท [ลองทำให้พัง](p71-break.md)) ให้สร้าง `<div>` ใหม่ หรือ mount เฉพาะตอนกล่องยังไม่มี root
- **ส่งข้อมูลข้ามฝั่ง:** ใช้ props กับ callback เป็นหลัก ถ้าต้องการเหตุการณ์ข้ามแอป ใช้ `CustomEvent` ตกลงชื่อ event ให้ชัด

## เมื่อไหร่ควรใช้

- host กับ remote ใช้ React คนละเวอร์ชันหลัก หรือต่าง framework
- host เป็นของอีกทีมที่ไม่ยอมผูกเวอร์ชัน
- อยากให้ host แก้น้อยที่สุด

## เมื่อไหร่ไม่ควรใช้

- มีหลายหน้าจาก remote หลายตัวในหน้าเดียว (React ซ้ำหลายชุด ขนาดไฟล์บวมเร็ว)
- ต้องส่ง Context หรือ state ที่ซับซ้อนข้ามกันบ่อย → [ท่า Component](p7-component.md)

## เล่าให้เพื่อนฟังใน 30 วินาที

> ท่า Mount คือ host เตรียมกล่องว่าง แล้ว remote ส่งฟังก์ชัน mount กับ unmount มาให้เรียก remote วาดเองด้วย React ของตัวเอง จึงใช้คนละเวอร์ชันหรือคนละ framework ได้ แลกกับต้องโหลด React อีกชุด (ราว 69 KB gzip ใน POC ของเรา) และส่ง Context ข้ามไม่ได้

## เช็กความเข้าใจ

<details>
<summary>ทำไมท่า Mount ถึง "แยก error ได้" แต่ host ก็ยังต้องมีข้อความสำรอง</summary>

เพราะ error ที่เกิดตอนวาดของ remote อยู่คนละต้นไม้ React จึงไม่ลามถึง ErrorBoundary ของ host แต่ถ้า **โหลดไฟล์ไม่ได้** (remote ล่ม) การเรียก `loadRemote` จะล้มเหลวฝั่ง host เอง host จึงต้องจับ error นั้น (ด้วย `.catch`) แล้วแสดงข้อความสำรอง

</details>

<details>
<summary>ทำไม Context ของ host ถึงอ่านใน remote ไม่ได้ในท่านี้</summary>

เพราะ Context ทำงานตามต้นไม้ React ท่านี้ remote สร้างต้นไม้ของตัวเองด้วย `createRoot` แยกจากต้นไม้ของ host Provider ที่ครอบอยู่ฝั่ง host จึงไม่อยู่เหนือ component ของ remote ต้องส่งผ่าน props หรือ event แทน

</details>
