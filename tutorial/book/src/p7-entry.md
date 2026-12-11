# ท่า 7: ไฟล์สารบัญ remoteEntry.js และ manifest

## คืออะไร

host ต้องมีจุดเริ่มต้นไปถามว่า "remote มีอะไรให้ใช้" ไฟล์นั้นคือ **สารบัญ** และมีสองแบบที่เจอบ่อย

| แบบ | เป็นอะไร |
|---|---|
| `remoteEntry.js` | ไฟล์ JavaScript ที่ remote สร้างขึ้น ตัวมันเองรันแล้วบอกรายการของที่มี |
| `mf-manifest.json` | ไฟล์ JSON ที่บอกข้อมูลของ remote (รายการ expose และไฟล์ที่ต้องโหลด) และชี้ไปที่ `remoteEntry.js` อีกที |

## ดูของจริงจาก POC

เปิด `secondary/dist/remote/mf-manifest.json` (ตัดบางส่วน)

```json
{
  "id": "app2",
  "name": "app2",
  "metaData": {
    "remoteEntry": { "name": "remoteEntry.js", "path": "", "type": "global" }
  },
  "shared": [],
  "exposes": [
    {
      "id": "app2:Reports",
      "name": "Reports",
      "assets": {
        "js": { "sync": ["640.js", "__federation_expose_Reports.js"], "async": [] }
      },
      "path": "./Reports"
    }
  ]
}
```

อ่านได้ว่า
- `exposes` มี `Reports` และถ้าจะใช้ ต้องโหลดไฟล์ `640.js` กับ `__federation_expose_Reports.js`
- `shared` ว่าง แปลว่า remote นี้ไม่แชร์อะไร (ท่า Mount ที่ไม่แชร์ React ตรงกับที่เห็น)
- `remoteEntry.type` เป็น `global` (ดูหัวข้อถัดไป)

## `type`: module หรือ global

| `type` | วิธีโหลด | เจอใน |
|---|---|---|
| `module` | โหลดเป็น ES module ด้วย `import` | ตัวอย่าง Part 6 (Vite) เขียน `type: 'module'` ใน `remotes` |
| `global` | โหลดเป็น script ธรรมดา ได้ตัวแปรบน `window` (ไฟล์ `remoteEntry.js` ของ POC ขึ้นต้นด้วย `var app2;`) | POC (rspack) |

**ต้องตรงกับที่ remote สร้างจริง** ถ้า host เขียน `type: 'module'` แต่ remote สร้างแบบ `global` การโหลดจะล้มเหลว นี่คือสาเหตุของ error ที่งงบ่อยเมื่อต่อ host กับ remote ที่ใช้ bundler ต่างชนิดกัน

เมื่อใช้ manifest host ไม่ต้องเดา เพราะ manifest ระบุ `type` ไว้ให้แล้ว

## ทำไมถึงมี manifest ด้วย

| | `remoteEntry.js` ตรงๆ | `mf-manifest.json` |
|---|---|---|
| คำขอ | 1 ไฟล์ก่อนถึงโค้ดจริง | 2 ไฟล์ (manifest แล้วค่อย remoteEntry) |
| รู้รายการไฟล์ล่วงหน้า | ไม่ เห็นเมื่อรัน | ได้ ข้อมูลอยู่ใน manifest จึงเริ่มโหลดล่วงหน้า (preload) ได้ |
| เครื่องมือ (devtools, type) | ได้ข้อมูลน้อยกว่า | เครื่องมือของ Module Federation ใช้ข้อมูลจาก manifest (ตามที่เอกสารอธิบาย) |
| ขนาดที่ขอ | ใหญ่ (มี runtime ติดมาด้วย ใน POC ราว 35 KB gzip) | JSON เล็ก |

## ข้อกังวล

| ข้อ | ผลของเรื่องนี้ |
|---|---|
| 2. Performance | manifest เพิ่มคำขอหนึ่งต่อ แต่แลกกับ preload ได้ วัดดูว่าคุ้มไหม |
| 8. Failure | ถ้า manifest โหลดได้แต่ `remoteEntry.js` ที่มันชี้ไปหาย (เพราะ deploy ไม่ครบ) จะพัง ต้องอัปโหลดให้ถูกลำดับ |
| 9. Deploy | **ทั้งสองไฟล์ต้อง no-cache** และอัปโหลดตามลำดับ: ไฟล์ข้างใน (assets) ก่อน, `remoteEntry.js` ต่อมา, **manifest ทีหลังสุด** เพราะเป็นตัวที่ชี้ไปหาทุกอย่าง |
| 1. Coupling | host ผูกกับ URL ของ **manifest** (ตัวเดียว) ชื่อไฟล์ข้างในเปลี่ยนได้อิสระ |
| 10. DX | ใช้ manifest ได้ดีกับเครื่องมือของ Module Federation เช่น ตัวสร้างไฟล์ type |

## เลือกยังไง

- ใช้ปลั๊กอิน Vite แบบ Part 6 → ใช้ค่าที่ปลั๊กอินสร้างและตั้ง `type: 'module'` ให้ตรง
- ใช้ rspack หรือ webpack กับ `@module-federation/enhanced` → เปิด `manifest: true` แล้วให้ host ชี้ไปที่ manifest
- ต่อข้าม bundler (Vite กับ rspack) ต้องทดสอบเรื่อง `type` เป็นพิเศษ เล่มนี้ **ยังไม่ได้ลอง** ต่อข้ามชนิด

## เล่าให้เพื่อนฟังใน 30 วินาที

> ไฟล์สารบัญคือจุดเริ่มต้นที่ host ถามว่า remote มีอะไร มีสองแบบ คือ remoteEntry.js ที่เป็นโค้ด กับ manifest ที่เป็น JSON ชี้ไปหามัน ข้อควรระวังคือ type ต้องตรงกัน และทั้งสองไฟล์ต้องไม่ถูก cache และต้องอัปโหลด manifest เป็นไฟล์สุดท้าย

## เช็กความเข้าใจ

<details>
<summary>ทำไมต้องอัปโหลด <code>mf-manifest.json</code> ทีหลังสุด</summary>

เพราะ manifest เป็นตัวที่ชี้ไปหาไฟล์อื่นทั้งหมด ถ้าอัปโหลดก่อน ผู้ใช้ที่เข้ามาช่วงนั้นจะได้ manifest ใหม่ที่ชี้ไปไฟล์ที่ยังไม่ขึ้น ทำให้โหลดไม่ได้ การอัปไฟล์ข้างในก่อนแล้วค่อยเปลี่ยนตัวชี้ ทำให้ผู้ใช้เห็นของเก่าหรือของใหม่ที่ครบเท่านั้น

</details>
