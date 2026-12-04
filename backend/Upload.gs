// Chunked ("resumable") upload to Google Drive.
// The Drive upload address stays on the server and is never sent to guests.

const SESSION_SECONDS = 6 * 60 * 60;

function startUpload(request) {
  const size = Number(request.size);
  const mimeType = String(request.mimeType || '');
  if (!/^(image|video)\//.test(mimeType)) throw new Error('Only photos and videos are allowed.');
  if (!(size > 0 && size <= SETTINGS.MAX_FILE_SIZE_MB * 1024 * 1024)) throw new Error('File is too large.');

  const folder = getCategoryFolder(request.category);
  const name = String(request.name || 'upload').replace(/[\\\/]/g, '_').slice(0, 150);

  const response = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(size),
    },
    payload: JSON.stringify({ name: name, mimeType: mimeType, parents: [folder.getId()] }),
    muteHttpExceptions: true,
  });
  const url = header(response, 'location');
  if (response.getResponseCode() !== 200 || !url) {
    console.error(response.getContentText());
    throw new Error('Google Drive refused the upload.');
  }

  const uploadId = Utilities.getUuid();
  saveSession(uploadId, { url: url, size: size, mimeType: mimeType, category: request.category });
  return { uploadId: uploadId };
}

function uploadChunk(request) {
  const cached = CacheService.getScriptCache().get(request.uploadId);
  if (!cached) throw new Error('Upload expired. Please try again.');
  const session = JSON.parse(cached);
  if (session.photo) return { photo: session.photo }; // retry of a finished upload

  const bytes = Utilities.base64Decode(request.data);
  const start = Number(request.offset);
  const end = start + bytes.length - 1;

  const response = UrlFetchApp.fetch(session.url, {
    method: 'put',
    contentType: session.mimeType,
    headers: { 'Content-Range': 'bytes ' + start + '-' + end + '/' + session.size },
    payload: bytes,
    followRedirects: false,
    muteHttpExceptions: true,
  });
  const status = response.getResponseCode();

  if (status === 308) { // Drive wants the next chunk
    const range = header(response, 'range'); // e.g. "bytes=0-5242879"
    return { nextOffset: range ? Number(range.split('-')[1]) + 1 : 0 };
  }

  if (status === 200 || status === 201) { // finished
    const file = DriveApp.getFileById(JSON.parse(response.getContentText()).id);
    if (SETTINGS.PUBLIC_VIEW) makeViewable(file);
    restrictDownloads(file);
    session.photo = toPhoto(file, session.category);
    saveSession(request.uploadId, session);
    return { photo: session.photo };
  }

  console.error(response.getContentText());
  throw new Error('Google Drive error ' + status);
}

function makeViewable(file) {
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (error) {
    // Some work or school accounts block link sharing. The file is still saved.
    console.warn(error);
  }
}

function saveSession(uploadId, session) {
  CacheService.getScriptCache().put(uploadId, JSON.stringify(session), SESSION_SECONDS);
}

function header(response, name) {
  const headers = response.getHeaders();
  const key = Object.keys(headers).filter(function (k) { return k.toLowerCase() === name; })[0];
  return key ? headers[key] : null;
}
