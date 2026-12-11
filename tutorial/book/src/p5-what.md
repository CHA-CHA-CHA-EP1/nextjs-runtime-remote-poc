# Module Federation คืออะไร

**Module Federation คือการ `import` โค้ดจากอีกแอปหนึ่ง โดยโหลดตอนที่เว็บกำลังทำงานอยู่ ไม่ใช่ตอน build**

เทียบกันสองบรรทัด

```js
import Reports from './pages/Reports.jsx'   // ของในโปรเจกต์ รวมตอน build
import('reports/Reports')                   // ของอีกแอป โหลดตอนผู้ใช้เปิดเว็บ
```

## เส้นเวลา: ตอน build กับตอนผู้ใช้เปิดเว็บ

คำว่า "โหลดตอนทำงาน ไม่ใช่ตอน build" จะเข้าใจง่ายถ้าเห็นว่าชีวิตของเว็บมีสองช่วงที่แยกกัน

<svg viewBox="0 0 660 170" role="img" aria-label="เส้นเวลา ตอน build และตอนผู้ใช้เปิดเว็บ" style="max-width:100%;height:auto;font-family:sans-serif;font-size:14px">
<g fill="none" stroke="currentColor" stroke-width="1.5">
<rect x="8" y="20" width="290" height="130" rx="10"/>
<rect x="362" y="20" width="290" height="130" rx="10"/>
<path d="M302 85 H356"/>
<path d="M348 79 L356 85 L348 91"/>
</g>
<g fill="currentColor">
<text x="22" y="46" font-weight="bold">ตอน build (บนเครื่องทีม / CI)</text>
<text x="22" y="74">แปลง JSX เป็น JavaScript</text>
<text x="22" y="98">รวมไฟล์ แล้วบีบให้เล็ก</text>
<text x="22" y="122">npm package ถูกรวมเข้ามาตรงนี้</text>
<text x="376" y="46" font-weight="bold">ตอนผู้ใช้เปิดเว็บ (ใน browser)</text>
<text x="376" y="74">โหลดไฟล์ รันโค้ด</text>
<text x="376" y="98">Module Federation โหลดตรงนี้</text>
<text x="376" y="122">ของอีกแอปมาถึงตอนนี้เอง</text>
</g>
</svg>

| | วิธีเอามาจากอีกแอป | ของมาถึงเมื่อ | แก้ของอีกแอปแล้ว |
|---|---|---|---|
| npm package | รวมตอน build | ตอน build | ต้อง build ฝั่งเราใหม่ |
| Module Federation | โหลดตอนรัน | ตอนผู้ใช้เปิดเว็บ | ผู้ใช้ได้ของใหม่โดยเราไม่แตะ |

## อุปมา: ศูนย์อาหาร

- **portal (host)** คือศูนย์อาหาร มีโต๊ะ มีป้ายบอกทาง มีระบบจัดที่
- **แต่ละร้าน (remote)** คือร้านค้าที่เป็นอิสระ ทำอาหารเอง เปลี่ยนเมนูเอง ปิดเปิดเอง
- **`remoteEntry.js`** คือป้ายเมนูหน้าร้าน บอกว่าร้านนี้มีอะไรขายและเอาไปรับที่ไหน
- **ลูกค้า (ผู้ใช้)** เดินเข้าศูนย์ ถ้ากดสั่งร้านไหน ศูนย์จึงไปเอาอาหารจากร้านนั้นมาเสิร์ฟตอนนั้น
- **`shared`** คือ "เตาไฟกลาง" ที่ทุกร้านใช้ร่วมกัน ไม่ต้องแต่ละร้านติดตั้งเตาของตัวเองสองเตาซ้อนกันในพื้นที่เดียว

ร้านเปลี่ยนเมนูได้โดยไม่ต้องสร้างศูนย์อาหารใหม่ แต่ร้านกับศูนย์ต้องตกลงรูปแบบการสั่งอาหารตรงกัน (นี่คือ "สัญญา" ที่จะพูดถึงใน Part 7 และ 9) และถ้าร้านปิด ศูนย์ต้องมีป้าย "ร้านนี้ปิดชั่วคราว" แทนที่จะปิดทั้งศูนย์

## คำศัพท์ที่ต้องรู้ มี 5 คำ

| คำ | ความหมาย | ในตัวอย่างเรา |
|---|---|---|
| **Host** | แอปที่ไปเอาของคนอื่นมาใช้ | portal |
| **Remote** | แอปที่แบ่งของให้คนอื่นใช้ | reports |
| **exposes** | remote ประกาศว่าแบ่งไฟล์ไหน | `./Reports` |
| **remotes** | host จดว่า remote อยู่ที่ URL ไหน | `localhost:5174` |
| **shared** | ของที่ใช้ร่วมกัน ไม่โหลดซ้ำ | `react`, `react-dom` |

> ชื่อ host กับ remote เป็นบทบาท ไม่ใช่ชนิดของแอป แอปเดียวเป็นทั้งสองอย่างก็ได้

## ภาพรวม

```text
   portal (host) :5173                      reports (remote) :5174
 ┌───────────────────────┐                ┌──────────────────────────┐
 │ remotes:              │   1. ขอสารบัญ    │ remoteEntry.js           │
 │   reports → :5174     │ ─────────────▶ │   "ฉันมี ./Reports ให้"     │
 │                       │                │                          │
 │ import('reports/      │   2. ขอโค้ด      │ exposes:                 │
 │         Reports')     │ ─────────────▶ │   ./Reports → Reports.jsx│
 └───────────────────────┘                └──────────────────────────┘
```

## remoteEntry.js คืออะไร

ไฟล์ที่ remote สร้างขึ้นตอน build ทำหน้าที่เป็น **สารบัญ** บอกว่า

- มีอะไรให้ใช้บ้าง (`./Reports`)
- ของแต่ละอย่างอยู่ในไฟล์ไหน
- ต้องใช้ของร่วมอะไร (`react`)

ชื่อไฟล์ **คงที่เสมอ** ไม่มี hash ต่อท้าย เพราะ host ต้องรู้ล่วงหน้าว่าจะไปขอไฟล์ชื่ออะไร ส่วนไฟล์โค้ดจริงที่สารบัญชี้ไปมี hash ตามปกติ

นี่คือเคล็ดลับทั้งหมด: ทีม B deploy ใหม่ → สารบัญชี้ไปไฟล์ใหม่ → portal ได้ของใหม่เองตอนผู้ใช้รีเฟรช **โดย portal ไม่ต้อง build อะไรเลย**

## ทำไมต้องมี shared

ถ้าไม่ share จะมี React สองชุดในหน้าเดียว

- โหลดซ้ำ เว็บช้าลง
- แย่กว่านั้นคือพัง เพราะ hook เช่น `useState` ต้องคุยกับ React **ตัวเดียวกับที่กำลังวาดหน้าจอ** ถ้าเป็นคนละตัวจะ error ตอน dev ขึ้นว่า `Invalid hook call` ส่วนไฟล์ที่ build แล้วมักขึ้นว่า `Cannot read properties of null (reading 'useState')` เป็นข้อความต่างกันแต่สาเหตุเดียวกัน

<svg viewBox="0 0 660 190" role="img" aria-label="React สองชุดเทียบกับชุดเดียว" style="max-width:100%;height:auto;font-family:sans-serif;font-size:14px">
<g fill="none" stroke="currentColor" stroke-width="1.5">
<rect x="8" y="30" width="300" height="140" rx="10"/>
<rect x="352" y="30" width="300" height="140" rx="10"/>
<rect x="24" y="60" width="120" height="44" rx="6"/>
<rect x="172" y="60" width="120" height="44" rx="6"/>
<rect x="24" y="118" width="120" height="36" rx="6" stroke-dasharray="5 4"/>
<rect x="172" y="118" width="120" height="36" rx="6" stroke-dasharray="5 4"/>
<rect x="368" y="60" width="120" height="44" rx="6"/>
<rect x="516" y="60" width="120" height="44" rx="6"/>
<rect x="442" y="118" width="120" height="36" rx="6"/>
<path d="M466 104 V118"/>
<path d="M540 104 V118"/>
</g>
<g fill="currentColor">
<text x="22" y="22" font-weight="bold">ไม่ share: React สองชุด</text>
<text x="366" y="22" font-weight="bold">share: React ชุดเดียว</text>
<text x="52" y="87">portal</text>
<text x="196" y="87">reports</text>
<text x="38" y="141">React A</text>
<text x="186" y="141">React B</text>
<text x="396" y="87">portal</text>
<text x="540" y="87">reports</text>
<text x="472" y="141">React</text>
</g>
</svg>

`singleton: true` แปลว่า "ทั้งหน้าต้องมีตัวเดียว"

ข้อสังเกต: แต่ละแอปยังมีสำเนา React ติดอยู่ในไฟล์ที่ build ของตัวเอง (เผื่อกรณีที่ไม่มีใครให้ยืม) แต่ตอนทำงานจริง ระบบเลือกใช้เพียงชุดเดียวและ **ไม่โหลดอีกชุดมาซ้ำ** นั่นคือสิ่งที่ผู้ใช้ได้ประโยชน์

## เช็กความเข้าใจ

<details>
<summary>ทีม B แก้ข้อความในหน้ารายงานแล้ว deploy ทีม A ต้องทำอะไร</summary>

ไม่ต้องทำอะไร ผู้ใช้รีเฟรช portal ก็เห็นของใหม่

</details>
