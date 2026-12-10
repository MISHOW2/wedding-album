// ===== EDIT THIS FILE TO CHANGE THE ALBUM =====
const SETTINGS = {
  // The options guests choose from. Add, rename or remove lines as needed.
  // `id` is permanent (do not change it later); `label` is what guests see
  // and can be changed at any time. Each label gets its own Drive folder.
  CATEGORIES: [
    { id: 'ceremony',  label: 'Ceremony' },
    { id: 'reception', label: 'Reception' },
    { id: 'details',   label: 'Details' },
  ],

  ROOT_FOLDER_NAME: 'P&P Lobola Luncheon',

  // Optional secret. If set (e.g. 'rose2026'), share the site as
  // https://yoursite.com/?code=rose2026 and others cannot view or upload.
  GUEST_CODE: '',

  // true: each uploaded file becomes viewable by anyone who has its link.
  // This is needed for guests to see thumbnails in the gallery.
  PUBLIC_VIEW: true,

  MAX_FILE_SIZE_MB: 500,
  MAX_PHOTOS_LISTED: 500,
};
