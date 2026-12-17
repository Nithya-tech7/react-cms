import multer from 'multer'
import { HttpError } from '../utils/HttpError.js'

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

// Accepts one file in the form field "file", up to 5 MB, images only
export const uploadSingleImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (allowedTypes.includes(file.mimetype)) {
      callback(null, true)
    } else {
      callback(new HttpError(400, 'Only JPG, PNG, WebP, GIF or AVIF images can be uploaded'))
    }
  },
}).single('file')