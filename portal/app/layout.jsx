import Sidebar from "../components/Sidebar";

export default function RootLayout({ children }) {
  return (
    <html>
      <body style={{ margin: 0, fontFamily: "sans-serif" }}>
        <div style={{ background: "#222", color: "#fff", padding: 12 }}>
          Main Portal
        </div>
        <div style={{ display: "flex" }}>
          <Sidebar />
          <div style={{ padding: 16 }}>{children}</div>
        </div>
      </body>
    </html>
  );
}
