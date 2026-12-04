import { $ } from "../utils/dom.js";

let timer;

export function showToast(message, duration = 5000) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), duration);
}
