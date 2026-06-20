# File Upload App

A simple Node.js + Express web app for uploading files. It validates each
upload on the server (file type and size), stores it on disk, and shows a
success page with the file's details.

## Features

- Drag-and-drop or click-to-browse upload form
- Server-side validation:
  - **Allowed types:** JPEG, PNG, GIF, WEBP, PDF, DOC/DOCX, TXT, CSV
  - **Max size:** 5 MB (configurable)
- Files are saved to `uploads/` with a sanitized, timestamped filename to
  avoid collisions and path-traversal issues
- Friendly error messages for rejected or oversized files
- Success page showing original name, stored name, MIME type, size, and
  upload time

## Project structure

```
file-upload-app/
├── server.js          # Express app, routes, multer config, validation
├── views/
│   ├── index.ejs       # Upload form (with error banner)
│   └── success.ejs      # Success page with file details
├── public/
│   └── css/style.css   # Styling
├── uploads/             # Where uploaded files are stored (gitkeep included)
└── package.json
```

## Setup

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.

For development with auto-restart on file changes:

```bash
npm run dev
```

## Configuration

Open `server.js` and adjust these constants near the top:

- `ALLOWED_MIME_TYPES` — add or remove accepted file types
- `MAX_FILE_SIZE_BYTES` — change the upload size limit (default 5 MB)
- `PORT` — defaults to `3000`, or set the `PORT` environment variable

## Notes

- Uploaded files are kept in `uploads/`, which is excluded from version
  control via `.gitignore` (only `.gitkeep` is tracked so the folder exists
  after cloning).
- This app stores files directly on the local filesystem. For production use
  behind multiple instances or at scale, consider swapping the `multer`
  disk storage for cloud storage (e.g., S3) and adding authentication.
