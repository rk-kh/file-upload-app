const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;


// Make sure the uploads directory exists before multer tries to write to it.
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------

// Only these MIME types are accepted. Add/remove as needed for your use case.
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// ---------------------------------------------------------------------------
// Multer configuration
// ---------------------------------------------------------------------------

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Sanitize the original filename and append a timestamp so concurrent
    // uploads with the same name never collide.
    const ext = path.extname(file.originalname);
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 80); // keep names from getting absurdly long
    const uniqueName = `${base}-${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    // Passing an Error here causes multer to abort the upload; we catch it
    // in the route handler below and show a friendly message.
    cb(new Error(`"${file.mimetype}" files are not allowed.`));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.get('/', (req, res) => {
  res.render('index', {
    error: null,
    maxSizeMB: MAX_FILE_SIZE_BYTES / (1024 * 1024),
    allowedTypes: ALLOWED_MIME_TYPES,
  });
});

app.post('/upload', (req, res) => {
  // Using upload.single manually (instead of as middleware) lets us catch
  // multer's errors and re-render the form with a clear message instead of
  // crashing the request.
  upload.single('file')(req, res, (err) => {
    const viewData = {
      maxSizeMB: MAX_FILE_SIZE_BYTES / (1024 * 1024),
      allowedTypes: ALLOWED_MIME_TYPES,
    };

    if (err instanceof multer.MulterError) {
      let message = err.message;
      if (err.code === 'LIMIT_FILE_SIZE') {
        message = `File is too large. Maximum allowed size is ${viewData.maxSizeMB} MB.`;
      }
      return res.render('index', { ...viewData, error: message });
    }

    if (err) {
      // Errors thrown from fileFilter land here.
      return res.render('index', { ...viewData, error: err.message });
    }

    if (!req.file) {
      return res.render('index', { ...viewData, error: 'Please choose a file before submitting.' });
    }

    const fileDetails = {
      originalName: req.file.originalname,
      storedName: req.file.filename,
      sizeKB: (req.file.size / 1024).toFixed(2),
      mimeType: req.file.mimetype,
      uploadedAt: new Date().toLocaleString(),
    };

    res.render('success', { file: fileDetails });
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).send('Page not found.');
});

// Generic error handler (safety net for anything unexpected)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong on the server.');
});

app.listen(PORT, () => {
  console.log(`File upload app running at http://localhost:${PORT}`);
});
