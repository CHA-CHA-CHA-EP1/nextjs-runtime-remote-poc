# ติดตั้งแพ็กเกจ

เราจะทำให้ portal โหลด `Reports` จากแอป reports ได้จริง

## ต้องติดตั้งตัวเดียว

ในโฟลเดอร์ `reports`

```bash
bun add -d @module-federation/vite
```

แล้วในโฟลเดอร์ `my-portal`

```bash
bun add -d @module-federation/vite
```

- `bun add` ติดตั้งแพ็กเกจและจดลง `package.json`
- `-d` จดไว้ใน `devDependencies` เพราะเป็นเครื่องมือตอน build
- `@module-federation/vite` คือ **ปลั๊กอินของ Vite** ที่สอนให้มันสร้าง `remoteEntry.js` และเข้าใจ `import('reports/Reports')`

มันจะติดตั้งตัว runtime (โค้ดที่ทำงานใน browser) พ่วงมาให้เอง

## ชื่อแพ็กเกจที่จะเจอตอนค้น

| แพ็กเกจ | ใช้กับ |
|---|---|
| `@module-federation/vite` | Vite (ที่เราใช้) |
| `@module-federation/enhanced` | webpack และ Rspack |
| `@module-federation/runtime` | เรียกใช้ด้วยโค้ดเอง ไม่ผ่าน config |
| `@module-federation/bridge-react` | โหลด "ทั้งแอป" แบบมี router ของตัวเอง |

เวอร์ชันที่ใช้ตอนเขียนเล่มนี้: `@module-federation/vite` 1.26.0, Vite 8, React 19
