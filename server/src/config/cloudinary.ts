import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'
import { env } from './env.js'
import { HttpError } from '../utils/HttpError.js'

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true, // always return https:// URLs
})

// Multer keeps the file in memory, so we stream the bytes straight to Cloudinary
export function uploadImage(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: env.CLOUDINARY_FOLDER, resource_type: 'image' },
      (error, result) => {
        if (error || !result) {
          reject(new HttpError(502, `Cloudinary: ${error?.message ?? 'upload failed'}`))
        } else {
          resolve(result)
        }
      },
    )
    stream.end(buffer)
  })
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
}