// Some phones send an empty file type (often HEIC), so fall back to the extension.
const EXTENSION_TYPES = {
  heic: "image/heic",
  heif: "image/heif",
  mov: "video/quicktime",
  mp4: "video/mp4",
};

export function getMimeType(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  return file.type || EXTENSION_TYPES[extension] || "";
}

export function validateFiles(files, maxSizeMB) {
  const valid = [];
  const errors = [];

  for (const file of files) {
    if (!/^(image|video)\//.test(getMimeType(file))) errors.push(`${file.name} is not a photo or video.`);
    else if (file.size === 0) errors.push(`${file.name} is empty.`);
    else if (file.size > maxSizeMB * 1024 * 1024) errors.push(`${file.name} is larger than ${maxSizeMB} MB.`);
    else valid.push(file);
  }
  return { valid, errors };
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
