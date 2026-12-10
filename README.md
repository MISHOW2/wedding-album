# P&P Lobola Luncheon

Vanilla HTML, CSS and JavaScript. Photos and videos are saved to **your** Google Drive.
Guests do not need to sign in.

## Folder structure

```
wedding-album/
├── index.html
├── assets/             floral sprig and fonts
├── css/
│   ├── fonts.css         self-hosted fonts
│   ├── viewer.css        full-screen photo viewer
│   ├── base.css          colours, fonts, resets
│   ├── layout.css        page, header, gallery grid
│   ├── components.css    buttons, upload area, filters, tiles
│   └── modal.css         "Which part of the wedding?" popup
├── js/
│   ├── main.js           entry point, connects everything
│   ├── config.js         front-end settings (API URL goes here)
│   ├── state/store.js    app data
│   ├── services/         api.js, driveService.js, demoService.js
│   ├── features/         uploadFlow.js
│   ├── ui/               one file per part of the screen
│   └── utils/            small helpers
└── backend/              Google Apps Script (runs on Google, not your website)
    ├── Config.gs         CATEGORY OPTIONS and settings
    ├── Code.gs           web app entry points
    ├── Folders.gs        Drive folders and photo list
    ├── Upload.gs         chunked upload
    └── appsscript.json   permissions
```

## 1. Run it locally (demo mode)

The app uses JavaScript modules, so opening `index.html` by double-clicking will not work.
From this folder run one of:

    npx serve
    python -m http.server 8000

In demo mode uploads disappear on refresh.

## 2. Connect Google Drive

1. Go to https://script.google.com with the Google account that should own the photos. Create a new project.
2. In **Project Settings**, tick **Show "appsscript.json" manifest file in editor**.
3. In the editor, create `Config`, `Code`, `Folders` and `Upload` script files and paste in the matching files from `backend/`. Replace the contents of `appsscript.json` too.
4. Check that **Drive API** is listed under **Services** (add it if not).
5. Select the `setup` function and press **Run**. Approve the permissions. This creates the folders. (Google may warn that the app is unverified; it is your own script.)
6. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**.
7. Copy the URL ending in `/exec` into `API_URL` in `js/config.js`.
8. Upload this folder (without `backend/`) to any static host, such as Netlify, GitHub Pages or Cloudflare Pages.

## Changing the options

Edit `CATEGORIES` in `backend/Config.gs`, then **Deploy → Manage deployments → Edit → Version: New version → Deploy**.
The URL stays the same. The popup and filter buttons update automatically.

- Change `ROOT_FOLDER_NAME` in `backend/Config.gs` to set the Drive album folder name. If the folder already exists, rename it in Drive too; its ID is stored in Script Properties.
- Add: add a line with a new `id`. Its folder is created automatically.
- Rename: change `label` only. The existing Drive folder keeps its old name; rename it in Drive if you like.
- Remove: delete the line. Its files stay in Drive but are hidden from the website.

## Privacy and limits

- Without `GUEST_CODE`, anyone who finds the site can view and upload. Setting it is recommended.
  Give guests the link with `?code=yourcode` on the end (for example as a QR code).
- With `PUBLIC_VIEW: true`, anyone holding a file's Drive link can view that file.
- The app restricts Drive downloads, printing, and copying for viewers/commenters on listed and newly uploaded files, and hides the original-file link in the viewer. Deploy the updated Apps Script to apply the restriction to existing files in the album listing when guests next load it.
- This is not DRM: guests can still capture displayed images (for example with screenshots or browser developer tools).
- Files count against the owner's Drive storage. Check there is enough space for videos.
- Apps Script has daily quotas and limits on simultaneous requests. Test with large videos from a few phones before the day.
- Guests should keep the page open until the upload finishes.
