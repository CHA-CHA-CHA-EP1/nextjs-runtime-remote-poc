import { createRoot } from "react-dom/client";
import Reports from "./Reports";
let root;
export function mount(el, props) {
  root = createRoot(el);
  root.render(<Reports {...props} />);
}
export function unmount() {
  root?.unmount();
}
