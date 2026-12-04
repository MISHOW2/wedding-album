// Entry point: creates the UI pieces and connects them.
import { CONFIG } from "./config.js";
import { api } from "./services/api.js";
import { store } from "./state/store.js";
import { initDropzone } from "./ui/dropzone.js";
import { renderFilters } from "./ui/filters.js";
import { renderGallery } from "./ui/gallery.js";
import { createUploadModal } from "./ui/uploadModal.js";
import { initViewer } from "./ui/viewer.js";
import { initMobile, keepScreenAwake } from "./ui/mobile.js";
import { showToast } from "./ui/toast.js";
import { uploadFiles } from "./features/uploadFlow.js";
import { validateFiles } from "./utils/files.js";
import { $ } from "./utils/dom.js";

const fileInput = $("#fileInput");
const modal = createUploadModal($("#uploadModal"));

let droppedFiles = [];     // files waiting for a category (drag and drop)
let chosenCategory = null; // category waiting for files (tap to choose)
let isUploading = false;

function render() {
  const { categories, activeFilter, photos } = store.get();
  renderFilters($("#filters"), categories, activeFilter, (id) => store.set({ activeFilter: id }));
  renderGallery(photos, activeFilter);
}

// Step 1: ask which part of the wedding.
function startUpload(files = []) {
  if (isUploading) return showToast("Please wait for the current upload to finish.");
  if (!store.get().categories.length) return showToast("The album is not ready yet. Please refresh.");

  droppedFiles = files;
  const { categories, activeFilter } = store.get();
  modal.open(categories, activeFilter);
}

// Step 2: after "Continue", upload dropped files or open the phone's picker.
modal.onConfirm((categoryId) => {
  chosenCategory = categoryId;
  if (droppedFiles.length) runUpload(droppedFiles);
  else fileInput.click();
});

fileInput.addEventListener("change", () => {
  const files = [...fileInput.files];
  fileInput.value = ""; // allows picking the same file again
  if (files.length) runUpload(files);
});

// Step 3: validate and upload.
async function runUpload(files) {
  droppedFiles = [];
  const { valid, errors } = validateFiles(files, CONFIG.maxFileSizeMB);
  if (!valid.length) return showToast(errors[0]);

  isUploading = true;
  document.body.classList.add("is-uploading");
  const releaseScreen = await keepScreenAwake();
  const result = await uploadFiles(valid, chosenCategory);
  releaseScreen();
  document.body.classList.remove("is-uploading");
  isUploading = false;

  const problems = [...errors, ...result.errors];
  showToast(problems.length
    ? `${result.uploaded} uploaded. ${problems[0]}`
    : `Thank you! ${result.uploaded} uploaded.`);
}

async function init() {
  document.title = CONFIG.albumTitle;
  $("#albumTitle").textContent = CONFIG.albumTitle;

  initDropzone($("#dropzone"), startUpload);
  document.querySelectorAll("[data-upload]").forEach((button) =>
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      startUpload();
    }));
  initViewer();
  initMobile();
  window.addEventListener("beforeunload", (event) => {
    if (isUploading) event.preventDefault();
  });

  store.subscribe(render);
  render();

  try {
    const { categories, photos } = await api.loadAlbum();
    store.set({ categories, photos });
  } catch (error) {
    console.error(error);
    showToast(`Could not load the album: ${error.message}`);
  }
}

init();
