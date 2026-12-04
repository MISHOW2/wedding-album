// Small touches for phones.
import { $ } from "../utils/dom.js";

export function initMobile() {
  // Dragging files is a computer action, so reword the upload area on touch screens.
  if (matchMedia("(pointer: coarse)").matches) {
    $("#dropTitle").textContent = "Share your photos";
    $("#dropSubtitle").textContent = "tap to choose from your phone";
  }

  // Show the floating button once the upload area has scrolled out of view.
  new IntersectionObserver(([entry]) => {
    $("#fab").hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
  }).observe($("#dropzone"));
}

// Stops the screen sleeping during an upload, where the phone supports it.
export async function keepScreenAwake() {
  try {
    const lock = await navigator.wakeLock?.request("screen");
    return () => lock?.release();
  } catch {
    return () => {};
  }
}
