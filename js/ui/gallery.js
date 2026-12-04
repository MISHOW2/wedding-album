import { CONFIG } from "../config.js";
import { $, el } from "../utils/dom.js";
import { openViewer } from "./viewer.js";

const PLACEHOLDER_ICON = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
  <rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="15.5" cy="9" r="1.5"/>
  <path d="M3 17l6-6 5 5 3-3 4 4"/></svg>`;

function placeholderTile() {
  return el("div", { className: "tile tile--placeholder", innerHTML: PLACEHOLDER_ICON });
}

function photoTile(photo, index, list) {
  const tile = el("button", { type: "button", className: "tile" });
  tile.setAttribute("aria-label", `Open ${photo.name}`);
  tile.addEventListener("click", () => openViewer(list, index));
  tile.addEventListener("contextmenu", (event) => event.preventDefault());
  tile.addEventListener("dragstart", (event) => event.preventDefault());

  // Demo videos are local files, so they need a <video> element for a preview.
  const media = photo.isLocal && photo.type === "video"
    ? el("video", { src: `${photo.thumbUrl}#t=0.1`, muted: true, playsInline: true, preload: "metadata", draggable: false })
    : el("img", { src: photo.thumbUrl, alt: photo.name, loading: "lazy", draggable: false });

  // Drive may need a moment to create a thumbnail: show the icon meanwhile.
  media.addEventListener("error", () => media.replaceWith(placeholderTile().firstElementChild));

  tile.append(media);
  if (photo.type === "video") tile.append(el("span", { className: "tile__badge", textContent: "▶ Video" }));
  return tile;
}

export function renderGallery(photos, activeFilter) {
  const visible = activeFilter === "all" ? photos : photos.filter((p) => p.category === activeFilter);
  const isEmpty = visible.length === 0;

  $("#gallery").replaceChildren(...(isEmpty
    ? Array.from({ length: CONFIG.placeholderTiles }, placeholderTile)
    : visible.map(photoTile)));

  $("#emptyState").hidden = !isEmpty;
}
