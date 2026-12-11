import { useState } from "react";
export default function Reports({ title = "standalone" }) {
  const [n, setN] = useState(0);
  return (
    <div style={{ border: "2px solid teal", padding: 12 }}>
      <h2>Reports v1 ({title})</h2>
      <button onClick={() => setN(n + 1)}>clicked {n}</button>
    </div>
  );
}
