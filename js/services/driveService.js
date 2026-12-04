// Talks to the Google Apps Script backend, which saves files to Google Drive.
// Files are sent in chunks so that large videos work.
import { CONFIG } from "../config.js";
import { blobToBase64, getMimeType } from "../utils/files.js";

const guestCode = new URLSearchParams(location.search).get("code") || "";

async function parse(response) {
  if (!response.ok) throw new Error(`Server error (${response.status})`);
  const data = await response.json();
  if (!data.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

// A text/plain body avoids a CORS preflight, which Apps Script cannot answer.
function post(payload) {
  return fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...payload, code: guestCode }),
  }).then(parse);
}

async function withRetry(task, attempts = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
}

export const driveService = {
  async loadAlbum() {
    const url = new URL(CONFIG.API_URL);
    url.searchParams.set("code", guestCode);
    const { categories, photos } = await fetch(url).then(parse);
    return { categories, photos };
  },

  async upload(file, categoryId, onProgress) {
    const { uploadId } = await post({
      action: "start",
      category: categoryId,
      name: file.name,
      mimeType: getMimeType(file),
      size: file.size,
    });

    let offset = 0;
    while (offset < file.size) {
      const chunk = file.slice(offset, offset + CONFIG.chunkSizeBytes);
      const data = await blobToBase64(chunk);
      const result = await withRetry(() => post({ action: "chunk", uploadId, offset, data }));

      if (result.photo) {
        onProgress(1);
        return result.photo;
      }
      if (result.nextOffset <= offset) throw new Error("Upload stalled. Please try again.");
      offset = result.nextOffset;
      onProgress(offset / file.size);
    }
    throw new Error("Upload did not finish. Please try again.");
  },
};
