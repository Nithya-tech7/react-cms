import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated } from '@/lib/types'
import type { Media } from './types'

export function useMediaList(page: number, search = '') {
  const params = new URLSearchParams({ page: String(page), pageSize: '24' })
  if (search) params.set('search', search)
  return useQuery({
    queryKey: ['media', page, search],
    queryFn: () => api<Paginated<Media>>(`/media?${params}`),
    placeholderData: keepPreviousData,
  })
}

export function useUploadMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ file, altText }: { file: File; altText?: string }) => {
      const form = new FormData()
      form.append('file', file)
      if (altText) form.append('altText', altText)
      return api<Media>('/media', { method: 'POST', body: form })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['media'] }),
  })
}

export function useUpdateMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, altText }: { id: number; altText: string }) =>
      api<Media>(`/media/${id}`, { method: 'PATCH', body: { altText: altText.trim() || null } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['media'] }),
  })
}

export function useDeleteMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/media/${id}`, { method: 'DELETE' }),
    // Products and posts may have shown this image, so refresh them too
    onSuccess: () => queryClient.invalidateQueries({ predicate: (q) => ['media', 'products', 'posts'].includes(String(q.queryKey[0])) }),
  })
}

// Cloudinary can resize on the fly: insert a transformation after /upload/
export function thumbnailUrl(url: string, width = 300): string {
  return url.includes('/upload/') ? url.replace('/upload/', `/upload/c_fill,w_${width},h_${width},q_auto,f_auto/`) : url
}

// Fits the whole image inside a square and fills the gaps with white, so nothing is cut off
export function productImageUrl(url: string, width = 600): string {
  return url.includes('/upload/') ? url.replace('/upload/', `/upload/c_pad,b_white,w_${width},h_${width},q_auto,f_auto/`) : url
}