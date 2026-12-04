// Full-screen viewer: tap a tile to open, swipe or use the arrows to move.
import { $, el } from "../utils/dom.js";

let items = [];
let index = 0;

function media(photo) {
  if (photo.type === "video") {
    return photo.isLocal
      ? el("video", { src: photo.viewUrl, controls: true, playsInline: true, autoplay: true, draggable: false })
      : el("iframe", { src: photo.viewUrl.replace(/\/view$/, "/preview"), allow: "autoplay; fullscreen", title: photo.name });
  }
  // Ask Drive for a larger copy than the one used in the grid.
  return el("img", { src: photo.thumbUrl.replace("sz=w600", "sz=w1600"), alt: photo.name, draggable: false });
}

function show(next) {
  if (next < 0 || next >= items.length) return;
  index = next;
  const photo = items[index];
  $("#viewerStage").replaceChildren(media(photo));
  $("[data-prev]").disabled = index === 0;
  $("[data-next]").disabled = index === items.length - 1;
}

export function openViewer(list, start) {
  items = list;
  $("#viewer").showModal();
  show(start);
}

export function initViewer() {
  const dialog = $("#viewer");
  const stage = $("#viewerStage");
  let start = null;

  $("[data-close]").addEventListener("click", () => dialog.close());
  $("[data-prev]").addEventListener("click", () => show(index - 1));
  $("[data-next]").addEventListener("click", () => show(index + 1));
  dialog.addEventListener("contextmenu", (event) => event.preventDefault());
  dialog.addEventListener("dragstart", (event) => event.preventDefault());
  dialog.addEventListener("close", () => stage.replaceChildren()); // stops video
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  // Swipe left or right (one finger only, so pinch-zoom is left alone).
  stage.addEventListener("touchstart", (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    start = null;
  });
}
