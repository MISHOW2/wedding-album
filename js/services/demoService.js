// Stand-in used until API_URL is set. Files stay in the browser only.
import { CONFIG } from "../config.js";
import { getMimeType } from "../utils/files.js";

export const demoService = {
  async loadAlbum() {
    return { categories: CONFIG.demoCategories, photos: [] };
  },

  async upload(file, categoryId, onProgress) {
    const url = URL.createObjectURL(file);
    onProgress(1);
    return {
      id: crypto.randomUUID?.() ?? String(Math.random()),
      name: file.name,
      category: categoryId,
      type: getMimeType(file).startsWith("video/") ? "video" : "image",
      thumbUrl: url,
      viewUrl: url,
      isLocal: true,
    };
  },
};
