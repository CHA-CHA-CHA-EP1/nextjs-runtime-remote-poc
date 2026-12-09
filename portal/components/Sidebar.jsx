import Link from "next/link";

export default function Sidebar() {
  return (
    <div style={{ width: 180, background: "#eee", padding: 12, minHeight: "90vh" }}>
      <div><Link href="/">Home</Link></div>
      <div><Link href="/menu1/">Menu1</Link></div>
      <div><Link href="/menu2/">Menu2</Link></div>
    </div>
  );
}
