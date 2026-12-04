// Handles tapping the upload area and dragging files onto it.
export function initDropzone(zone, onUpload) {
  zone.addEventListener("click", () => onUpload([]));

  ["dragenter", "dragover"].forEach((type) =>
    zone.addEventListener(type, (event) => {
      event.preventDefault();
      zone.classList.add("is-dragging");
    }));

  zone.addEventListener("dragleave", (event) => {
    if (!zone.contains(event.relatedTarget)) zone.classList.remove("is-dragging");
  });

  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    zone.classList.remove("is-dragging");
    const files = [...event.dataTransfer.files];
    if (files.length) onUpload(files);
  });

  // Stop the browser opening a file that is dropped outside the zone.
  ["dragover", "drop"].forEach((type) =>
    window.addEventListener(type, (event) => event.preventDefault()));
}
