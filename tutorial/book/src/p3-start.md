# วางแผนหน้าตา และสร้างโปรเจกต์

**Main portal** คือเว็บหลักที่เป็นกรอบให้ทุกอย่าง ผู้ใช้เข้าที่เดียว มีหัวเว็บกับเมนูอยู่ตลอด กดเมนูแล้วเปลี่ยนแค่ตรงกลาง

## หน้าตาที่อยากได้

<svg viewBox="0 0 760 262" role="img" aria-label="หน้าตาของ portal: header ด้านบน เมนูด้านซ้าย พื้นที่ตรงกลาง" style="max-width:100%;height:auto;display:block;margin:16px 0;font-family:&quot;Sukhumvit Set&quot;,&quot;Noto Sans Thai&quot;,-apple-system,sans-serif;font-size:17px">
<defs><clipPath id="c3a"><rect x="10" y="10" width="740" height="242" rx="18"/></clipPath></defs>
<rect x="10" y="10" width="740" height="242" rx="18" fill="#172023"/>
<g clip-path="url(#c3a)"><rect x="10" y="10" width="740" height="58" fill="#1b233a"/><rect x="10" y="68" width="180" height="184" fill="#1b233a"/></g>
<g fill="none" stroke="#8aa8ec" stroke-width="1.6"><rect x="10" y="10" width="740" height="242" rx="18"/><path d="M10 68 H750"/><path d="M190 68 V252"/></g>
<text x="30" y="46" font-weight="bold" fill="#8aa8ec" font-size="19">Header · ชื่อระบบ</text>
<text x="40" y="110" fill="#8aa8ec">หน้าแรก</text>
<rect x="26" y="132" width="148" height="38" rx="9" fill="#8aa8ec"/><text x="40" y="158" font-weight="bold" fill="#0f1730">รายงาน</text>
<text x="40" y="206" fill="#8aa8ec">ตั้งค่า</text>
<rect x="214" y="86" width="520" height="150" rx="14" fill="#2f2615" stroke="#e2b45a" stroke-width="2.2" stroke-dasharray="8 6"/>
<text x="474" y="140" text-anchor="middle" font-weight="bold" fill="#e2b45a" font-size="20">พื้นที่ตรงกลาง</text>
<text x="474" y="178" text-anchor="middle" fill="#cfcfcf" font-size="15">เปลี่ยนตามเมนูที่กด</text>
<text x="474" y="206" text-anchor="middle" fill="#cfcfcf" font-size="15">(Home / Reports / Settings)</text>
</svg>

## แบ่งเป็น component

มองภาพข้างบนเป็นกล่องๆ แต่ละกล่องคือหนึ่ง component

```text
App                 ← จำว่าตอนนี้เลือกเมนูไหน
└── Layout          ← จัดตำแหน่ง
    ├── Header
    ├── Sidebar     ← ปุ่มเมนู
    └── พื้นที่กลาง
        └── Home / Reports / Settings
```

## สร้างโปรเจกต์

```bash
bun create vite@latest my-portal --template react --no-interactive
```

```bash
cd my-portal
```

```bash
bun install
```

ล้างของแม่แบบเหมือน Part 2: ลบ `src/App.css`, `src/index.css`, โฟลเดอร์ `src/assets` และลบบรรทัด `import './index.css'` ใน `src/main.jsx`

> โค้ดสำเร็จรูปของโปรเจกต์นี้อยู่ที่ `code/portal` ในเล่มเรียกว่า `my-portal` เพื่อให้เห็นชัดว่าเป็นเว็บหลัก

## ไฟล์ที่จะสร้าง

```text
src/
├── main.jsx          (มีอยู่แล้ว)
├── App.jsx           (แก้)
├── Layout.jsx        (ใหม่)
├── Header.jsx        (ใหม่)
├── Sidebar.jsx       (ใหม่)
└── pages/
    ├── Home.jsx      (ใหม่)
    ├── Reports.jsx   (ใหม่)
    └── Settings.jsx  (ใหม่)
```

แยกไฟล์ละหนึ่ง component จะได้รู้ว่าอยากแก้อะไรต้องเปิดไฟล์ไหน
