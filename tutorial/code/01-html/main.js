import { greet } from "./greet.js";

let count = 0;
const title = document.getElementById("title");
const button = document.getElementById("btn");

button.addEventListener("click", () => {
  count = count + 1;
  title.textContent = greet(count);
});
