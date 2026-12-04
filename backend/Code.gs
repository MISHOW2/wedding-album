// Web app entry points.

// Run this once from the editor to grant permissions and create the folders.
function setup() {
  SETTINGS.CATEGORIES.forEach(function (category) { getCategoryFolder(category.id); });
  Logger.log('Album folder: ' + getRootFolder().getUrl());
}

// GET: returns the category options and the photos.
function doGet(e) {
  return respond(function () {
    checkCode(e.parameter.code);
    return { categories: SETTINGS.CATEGORIES, photos: listPhotos() };
  });
}

// POST: uploads, in two steps ("start", then one "chunk" at a time).
function doPost(e) {
  return respond(function () {
    const request = JSON.parse(e.postData.contents);
    checkCode(request.code);
    if (request.action === 'start') return startUpload(request);
    if (request.action === 'chunk') return uploadChunk(request);
    throw new Error('Unknown action');
  });
}

function checkCode(code) {
  if (SETTINGS.GUEST_CODE && code !== SETTINGS.GUEST_CODE) {
    throw new Error('Please open the album using the link you were sent.');
  }
}

function respond(task) {
  let body;
  try {
    body = Object.assign({ ok: true }, task());
  } catch (error) {
    console.error(error);
    body = { ok: false, error: error.message };
  }
  return ContentService.createTextOutput(JSON.stringify(body))
    .setMimeType(ContentService.MimeType.JSON);
}
