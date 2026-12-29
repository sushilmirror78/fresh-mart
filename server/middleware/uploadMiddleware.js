const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const { isCloudinaryConfigured, uploadBufferToCloudinary } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME.has(file.mimetype)) {
    const err = new Error('Only JPEG, PNG, WebP, and GIF images are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 6,
  },
  fileFilter,
});

const persistUploadedFile = async (file, folder = 'fresh-mart') => {
  if (!file) return null;

  if (isCloudinaryConfigured()) {
    const result = await uploadBufferToCloudinary(file.buffer, folder);
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  const extMap = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
  };
  const ext = extMap[file.mimetype] || path.extname(file.originalname) || '.jpg';
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, safeName);

  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
  };
};

module.exports = { upload, persistUploadedFile };
