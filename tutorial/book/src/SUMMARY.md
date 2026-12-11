# สารบัญ

[เริ่มอ่านตรงนี้](intro.md)

# Part 1: เว็บทำงานยังไง

- [Browser ได้อะไรไป](p1-browser.md)
- [URL, origin และ Network tab](p1-origin.md)
- [DOM: หน้าเว็บที่ JavaScript แก้ได้](p1-dom.md)
- [แยกไฟล์ และทำไมต้อง build](p1-module-build.md)
- [Cache และชื่อไฟล์ที่มี hash](p1-cache.md)

# Part 2: React โปรเจกต์แรก

- [สร้างโปรเจกต์ และรู้จักทุกไฟล์](p2-create.md)
- [id="root" กับ createRoot](p2-root.md)
- [หน้าเปล่า, Hello World, Component](p2-component.md)
- [State: ให้หน้าจอจำค่าได้](p2-state.md)
- [Build แล้วได้อะไร](p2-build.md)
- [แยกไฟล์ด้วย lazy: โหลดทีหลังในแอปเดียว](p2-split.md)

# Part 3: สร้าง Main Portal

- [วางแผนหน้าตา และสร้างโปรเจกต์](p3-start.md)
- [Header และ Sidebar](p3-header-sidebar.md)
- [Layout และพื้นที่ตรงกลาง](p3-layout.md)
- [กดเมนูแล้วเปลี่ยนหน้า](p3-menu.md)
- [ให้หน้าหนึ่งพัง และเจอความเจ็บของ deploy](p3-crash.md)

# Part 4: เมื่อมีหลายทีม

- [สร้างแอปที่สอง](p4-second-app.md)
- [วิธีง่ายๆ ก่อน และมันติดอะไร](p4-options.md)

# Part 5: รู้จัก Module Federation

- [Module Federation คืออะไร](p5-what.md)
- [ที่มา: ก่อนจะมี Module Federation](p5-history.md)
- [เบื้องหลัง: เกิดอะไรตอนเปิดเว็บ](p5-behind.md)

# Part 6: ลงมือทำ

- [ติดตั้งแพ็กเกจ](p6-install.md)
- [ฝั่ง remote: เปิดของให้คนอื่นใช้](p6-remote.md)
- [ฝั่ง host: เอาของเขามาใช้](p6-host.md)
- [ถ้า remote ล่ม](p6-fallback.md)
- [ลองทำให้พังทีละอย่าง](p6-break.md)

# Part 7: ประเภทของ Module Federation

- [แผนที่: จัดประเภทด้วย 4 คำถาม](p7-overview.md)
- [ข้อกังวล 10 ข้อที่ต้องถามกับทุกท่า](p7-concerns.md)
- [ท่า 1: Static remote](p7-static.md)
- [ท่า 2: Runtime remote](p7-runtime.md)
- [ท่า 3: Component](p7-component.md)
- [ท่า 4: Mount / Unmount](p7-mount.md)
- [ท่า 5: Bridge](p7-bridge.md)
- [ท่า 6: ฟังก์ชันและ store](p7-function.md)
- [ท่า 7: ไฟล์สารบัญ remoteEntry และ manifest](p7-entry.md)
- [เทียบทุกท่าด้วยข้อกังวล](p7-matrix.md)
- [โจทย์ฝึกเลือกท่า](p7-practice.md)
- [ทางเลือกที่ไม่ใช่ Module Federation](p7-others.md)

# Part 7.1: ลงมือทำท่า Mount ตั้งแต่ศูนย์

- [สร้างโปรเจกต์สองอัน](p71-start.md)
- [ฝั่ง remote: เขียน mount แล้ว build](p71-remote.md)
- [ฝั่ง host: เสิร์ฟด้วย CORS แล้วเรียก mount](p71-host.md)
- [ส่งของเข้า mount](p71-props.md)
- [ลองทำให้พังทีละอย่าง](p71-break.md)
- [cache และเทียบกับการใช้ library](p71-deploy.md)
- [สัญญา mount ของสองทีม](p71-contract.md)

# Part 8: ขึ้น production

- [ขึ้น S3](p8-deploy.md)
- [ทำงานหลายทีม](p8-team.md)

# Part 9: ใช้จริงในองค์กร

- [เรื่องที่ต้องใช้ร่วมกันทุกแอป](p9-shared-concerns.md)
- [หลัง deploy แล้ว ดูแลยังไง](p9-observe.md)
- [ทดสอบยังไง](p9-testing.md)
- [กติกาของทีม](p9-governance.md)
- [ย้ายจริงทีละขั้น](p9-migrate.md)
- [ความเข้าใจผิดที่พบบ่อย](p9-myths.md)

---

# ภาคผนวก

- [สรุปไว้คุยกับทีม Main Portal](team-summary.md)
- [ซ้อมตอบ: คำถามที่โดนถามจริง](qa.md)
- [สรุปหน้าเดียว (cheat sheet)](cheatsheet.md)
- [Error ที่เจอบ่อย](errors.md)
- [อธิบายให้คนอื่นฟัง](explain.md)
- [สถานะ: อะไรลองรันแล้ว](status.md)
- [คำศัพท์รวม](glossary.md)
