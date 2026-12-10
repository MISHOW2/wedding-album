// Front-end settings. This is the only JS file you need to edit for setup.
export const CONFIG = {
  // Paste your Apps Script web app URL here (see README).
  // Leave empty to run in DEMO mode: nothing is saved to Google Drive.
  API_URL: "https://script.google.com/macros/s/AKfycbze08SEpNyJCk7zCg2qjHBCv8Z5Gud6QeO427FmfX_EyS5sTXPfOzfBzaYPPCYc7jsr/exec",

  albumTitle: "P&P Lobola Luncheon",

  // Used in DEMO mode only. Once API_URL is set, the options come from
  // backend/Config.gs, so that is the place to change them.
  demoCategories: [
    { id: "ceremony", label: "Ceremony" },
    { id: "reception", label: "Reception" },
    { id: "details", label: "Details" },
  ],

  maxFileSizeMB: 500,

  // Must be a multiple of 256 KB (a Google Drive rule).
  chunkSizeBytes: 10 * 1024 * 1024,

  placeholderTiles: 8,
};
