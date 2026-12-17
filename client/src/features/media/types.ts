export type Media = {
  id: number
  url: string
  publicId: string
  altText: string | null
  width: number | null
  height: number | null
  createdAt: string
  uploadedBy?: { id: number; name: string }
}