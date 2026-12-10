// Uploads files one at a time and keeps the progress bar and gallery updated.
import { api } from "../services/api.js";
import { store } from "../state/store.js";
import { progress } from "../ui/progress.js";

export async function uploadFiles(files, categoryId) {
  let uploaded = 0;
  const errors = [];

  for (const [index, file] of files.entries()) {
    const label = `Uploading ${index + 1} of ${files.length}: ${file.name}`;
    progress.show(label, 0);
    try {
      const photo = await api.upload(file, categoryId, (fraction) => progress.show(label, fraction));
      store.addPhoto(photo);
      uploaded++;
    } catch (error) {
      console.error(error);
      errors.push(`${file.name} failed: ${error.message}`);
    }
  }

  progress.hide();
  return { uploaded, errors };
}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  