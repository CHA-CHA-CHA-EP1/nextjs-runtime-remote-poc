# สรุปไว้คุยกับทีม Main Portal

บทนี้อ่านจบในตัว ใช้เปิดคุยกับทีมที่ดูแล portal ได้เลย

## ข้อเสนอ ในสามบรรทัด

> เราอยากให้หน้าของทีมเราแสดงอยู่ใน portal โดย **deploy แยกกันได้**
> เสนอใช้ **Module Federation แบบ mount/unmount โหลดตอน runtime**
> ฝั่ง portal เพิ่ม package 1 ตัวและหน้า 1 หน้า ไม่ต้องเปลี่ยนวิธี build

## มีกี่ท่า

มี 4 ท่าที่ควรเอาขึ้นโต๊ะ เรียงจากแยกกันมากไปน้อย

| ท่า | ทำงานยังไง | ฝั่ง portal ต้องทำ |
|---|---|---|
| **A. ลิงก์** | กดแล้วไปอีกเว็บ | เพิ่มลิงก์ |
| **B. iframe** | เปิดเว็บเราในกรอบบน portal | เพิ่มแท็ก `<iframe>` |
| **C. MF mount/unmount** ⭐ | portal เตรียมกล่องว่าง เราวาดเอง | เพิ่ม package และโค้ดโหลด |
| **D. MF component** | portal import component เราไปวาดเอง | เพิ่มโค้ดโหลด ตั้งค่า build และคุม React ให้ตรงกัน |

ส่วน npm package ไม่นับ เพราะ portal ต้อง build ใหม่ทุกครั้งที่เราแก้

## Pros และ Cons

| ท่า | Pros | Cons |
|---|---|---|
| **A. ลิงก์** | ง่ายสุด แยกกันสนิท | ผู้ใช้หลุดออกจาก portal ไม่มี header และเมนูเดิม |
| **B. iframe** | แยกเกือบสนิท CSS และ JS ไม่ชนกัน | ปรับความสูงยาก modal ล้นกรอบไม่ได้ URL ไม่ตาม คุยกันผ่านข้อความเท่านั้น ต้องจัดการ login ในกรอบ |
| **C. mount/unmount** ⭐ | อยู่หน้าเดียวกัน deploy แยก ใช้ React คนละเวอร์ชันได้ portal แก้น้อย | โหลด React เพิ่มอีกชุด CSS อาจชนกัน `Context` ข้ามไม่ได้ |
| **D. component** | ใช้ React ชุดเดียว ไฟล์เล็ก ส่ง props และ Context ได้เป็นธรรมชาติ | สองทีมต้องใช้ React เวอร์ชันเข้ากันได้ อัปเกรดต้องนัดกัน ตั้งค่ากับ Next.js ยุ่งกว่า |

## ทำไมแนะนำ C

- portal เป็นของอีกทีม ท่านี้ **ขอให้เขาแก้น้อยที่สุด** ในบรรดาท่าที่ยังอยู่หน้าเดียวกัน
- ทีมเขาอัปเกรด React หรือ Next ได้โดยไม่ต้องถามเรา
- โหลดตอน runtime จึงวางเป็นไฟล์ static บน S3 ได้ทั้งสองฝั่ง
- ราคาที่จ่ายคือผู้ใช้โหลด React เพิ่มหนึ่งชุด (ราว 60-70 KB หลังบีบอัด)

**เปลี่ยนไปใช้ D เมื่อ** มีหลายหน้าจากหลายทีมจนขนาดไฟล์เป็นปัญหา และทุกทีมยอมตกลงเวอร์ชัน React ร่วมกัน

**ใช้ B แทน เมื่อ** ต้องกั้นแยกด้านความปลอดภัย เช่น ทีม portal ไม่ยอมให้โค้ดเราเข้าถึงข้อมูลในหน้าของเขา

## Coupling หรือ isolate 100%

**ท่า C ไม่ได้ isolate 100%** สิ่งที่แยกคือการ build การ deploy และ React แต่ตอนทำงาน โค้ดทั้งสองฝั่ง **อยู่ในหน้าเว็บเดียวกัน**

| เรื่อง | B. iframe (คนละโดเมน) | C. mount/unmount | D. component |
|---|---|---|---|
| Repo และ pipeline | แยก | แยก | แยก |
| เวอร์ชัน React | แยก | แยก | **ผูกกัน** |
| CSS | แยก | **ปนกันได้** | **ปนกันได้** |
| ตัวแปรบน `window` | แยก | **ใช้ร่วม** | **ใช้ร่วม** |
| `localStorage`, cookie ที่ JS อ่านได้ | แยก | **ใช้ร่วม** | **ใช้ร่วม** |
| URL และ router | แยก | **ใช้ร่วม** | **ใช้ร่วม** |
| โค้ดเราค้าง (เช่น ลูปไม่จบ) | ส่วนใหญ่กระทบแค่กรอบ แต่ไม่รับประกัน | **หน้าค้างทั้งหน้า** | **หน้าค้างทั้งหน้า** |
| ไฟล์เราโหลดไม่ได้ | กรอบว่าง | แสดงข้อความสำรอง | แสดงข้อความสำรอง |

พูดกับทีม portal ตรงๆ ว่า **"โค้ดของเราจะมีสิทธิ์เท่ากับโค้ดของคุณบนหน้านั้น"** เขาจะถามเรื่องนี้แน่ และควรรู้ก่อนตกลง

## สิ่งที่ยังผูกกัน (สัญญาระหว่างทีม)

ท่า C ผูกกันแค่นี้ เขียนลงเอกสารร่วมกันไว้

| ข้อตกลง | ค่าตัวอย่าง |
|---|---|
| URL ของไฟล์สารบัญ | `https://reports.example.com/mf-manifest.json` |
| ชื่อ remote และชื่อที่เปิดให้ใช้ | `app2/Reports` |
| ฟังก์ชันที่เรามีให้ | `mount(element, props)` และ `unmount()` |
| props ที่ portal ส่งมา | `{ title }` |
| โดเมนที่อนุญาต (CORS) | โดเมนของ portal |

เปลี่ยนข้างในหน้าเรายังไงก็ได้ ตราบใดที่ห้าข้อนี้เหมือนเดิม

## ใครต้องทำอะไร

**ทีม portal**

1. `yarn add @module-federation/enhanced`
2. เพิ่มหนึ่งหน้าที่โหลดและเรียก `mount` พร้อมข้อความสำรองตอนโหลดไม่ได้
3. เพิ่มเมนูไปหน้านั้น
4. ถ้ามี Content Security Policy ต้องอนุญาตโดเมนของเรา

**ทีมเรา**

1. เปิด `mount` และ `unmount` ออกมา
2. build และ deploy ขึ้น S3 ของเราเอง
3. ตั้ง CORS และ cache (ดูบท [ขึ้น S3](p8-deploy.md))
4. ใส่ prefix หรือใช้ CSS Modules กัน CSS ไปทับของ portal

## โค้ดที่ทีม portal ต้องเพิ่ม

ย่อจาก POC ที่ `portal/app/menu1/page.jsx`

```jsx
"use client";
import { useEffect, useRef, useState } from "react";
import { init, loadRemote } from "@module-federation/enhanced/runtime";

init({
  name: "portal",
  remotes: [{ name: "app2", entry: "https://reports.example.com/mf-manifest.json" }],
});

export default function ReportsPage() {
  const box = useRef(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let remote = null;

    loadRemote("app2/Reports")
      .then((mod) => {
        if (cancelled) return;
        mod.mount(box.current, { title: "from portal" });
        remote = mod;
      })
      .catch(() => !cancelled && setOffline(true));

    return () => {
      cancelled = true;
      remote?.unmount();
    };
  }, []);

  if (offline) return <p>หน้ารายงานใช้งานไม่ได้ชั่วคราว</p>;
  return <div ref={box} />;
}
```

## คำถามที่เขาน่าจะถาม

<details>
<summary>ถ้าระบบของคุณล่ม portal เราล่มไหม</summary>

ไฟล์โหลดไม่ได้ จะขึ้นข้อความสำรองเฉพาะหน้านั้น แต่ถ้าโค้ดเราโหลดได้แล้วมีบั๊กหนักจนหน้าค้าง จะกระทบทั้งหน้า

</details>

<details>
<summary>ต้องเปลี่ยนวิธี build หรือ pipeline ของเราไหม</summary>

ไม่ต้อง ยังใช้ `yarn build` เหมือนเดิม แค่มี package เพิ่มหนึ่งตัว

</details>

<details>
<summary>คุณ deploy แล้วเราต้อง deploy ตามไหม</summary>

ไม่ต้อง ผู้ใช้รีเฟรชก็ได้ของใหม่

</details>

<details>
<summary>อยากเลิกใช้ ถอดยากไหม</summary>

ลบหน้านั้น เมนู และ package ออก ส่วนอื่นของ portal ไม่เกี่ยว

</details>

## สถานะตอนนี้ ควรบอกเขาด้วย

- ตัวอย่างใน Part 6 ที่ลองรันแล้ว เป็น **ท่า D บน Vite**
- ท่า C กับ portal ที่เป็น Next.js มีโค้ดใน POC แต่ **ยังไม่ได้ทดสอบครบตั้งแต่ต้นจนจบ**

ขอเสนอเป็นขั้น: ลองบน branch ทดลองของ portal ก่อนหนึ่งหน้า ผ่านแล้วค่อยตกลงขึ้นจริง
