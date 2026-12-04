// Drive folders and the photo list.
// Folder IDs are remembered, so you can rename or move folders safely.

function getRootFolder() {
  return getOrCreateFolder('folder:root', SETTINGS.ROOT_FOLDER_NAME, null);
}

function getCategoryFolder(categoryId) {
  const category = findCategory(categoryId);
  return getOrCreateFolder('folder:' + category.id, category.label, getRootFolder);
}

function findCategory(categoryId) {
  const category = SETTINGS.CATEGORIES.filter(function (c) { return c.id === categoryId; })[0];
  if (!category) throw new Error('That option is no longer available. Please refresh the page.');
  return category;
}

function getOrCreateFolder(key, name, getParent) {
  const properties = PropertiesService.getScriptProperties();
  const existing = properties.getProperty(key);
  if (existing) return DriveApp.getFolderById(existing);

  const parent = getParent ? getParent() : null;
  const lock = LockService.getScriptLock(); // avoids duplicate folders
  lock.waitLock(20000);
  try {
    const id = properties.getProperty(key);
    if (id) return DriveApp.getFolderById(id);
    const folder = parent ? parent.createFolder(name) : DriveApp.createFolder(name);
    properties.setProperty(key, folder.getId());
    return folder;
  } finally {
    lock.releaseLock();
  }
}

function listPhotos() {
  const found = [];
  SETTINGS.CATEGORIES.forEach(function (category) {
    const files = getCategoryFolder(category.id).getFiles();
    while (files.hasNext()) {
      const file = files.next();
      found.push({ file: file, category: category.id, created: file.getDateCreated().getTime() });
    }
  });

  return found
    .sort(function (a, b) { return b.created - a.created; })
    .slice(0, SETTINGS.MAX_PHOTOS_LISTED)
    .map(function (item) {
      restrictDownloads(item.file);
      return toPhoto(item.file, item.category);
    });
}

function restrictDownloads(file) {
  const permissions = Drive.Files.get(file.getId(), { fields: 'copyRequiresWriterPermission' });
  if (!permissions.copyRequiresWriterPermission) {
    Drive.Files.update({ copyRequiresWriterPermission: true }, file.getId());
  }
}

function toPhoto(file, categoryId) {
  const id = file.getId();
  return {
    id: id,
    name: file.getName(),
    category: categoryId,
    type: file.getMimeType().indexOf('video/') === 0 ? 'video' : 'image',
    thumbUrl: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w600',
    viewUrl: 'https://drive.google.com/file/d/' + id + '/view',
  };
}
