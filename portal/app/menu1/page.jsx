"use client";
import { useEffect, useRef, useState } from "react";
import { init, loadRemote } from "@module-federation/enhanced/runtime";

// ที่อยู่ของ secondary (ไฟล์ที่ build ด้วย rspack)
const REMOTE_URL = "http://localhost:4000/mf-manifest.json";

let started = false;

export default function Menu1() {
  const box = useRef(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let remote = null;

    if (!started) {
      init({ name: "portal", remotes: [{ name: "app2", entry: REMOTE_URL }] });
      started = true;
    }

    loadRemote("app2/Reports")
      .then((mod) => {
        if (cancelled) return;
        mod.mount(box.current, { title: "from portal" });
        remote = mod;
      })
      .catch(() => {
        if (!cancelled) setOffline(true);
      });

    return () => {
      cancelled = true;
      remote?.unmount();
    };
  }, []);

  if (offline) {
    return (
      <div style={{ border: "2px dashed orange", padding: 12 }}>
        <b>Reports ใช้งานไม่ได้ชั่วคราว (offline)</b>
        <div>ส่วนอื่นของ portal ยังใช้งานได้ปกติ</div>
        <button onClick={() => location.reload()}>ลองใหม่</button>
      </div>
    );
  }

  return <div ref={box} />;
}
