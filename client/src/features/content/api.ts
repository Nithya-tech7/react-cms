import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated, Status } from '@/lib/types'
import type { ContentItem, ContentKind, ContentListItem, ContentPayload } from './types'

export type ContentFilters = {
  page: number
  search: string
  status: Status | ''
}

export function useContentList(kind: ContentKind, filters: ContentFilters) {
  const params = new URLSearchParams({ page: String(filters.page), pageSize: '10' })
  if (filters.search) params.set('search', filters.search)
  if (filters.status) params.set('status', filters.status)

  return useQuery({
    queryKey: [kind, filters],
    queryFn: () => api<Paginated<ContentListItem>>(`/${kind}?${params}`),
    placeholderData: keepPreviousData,
  })
}

export function useContentItem(kind: ContentKind, id: number | undefined) {
  return useQuery({
    queryKey: [kind, 'detail', id],
    queryFn: () => api<ContentItem>(`/${kind}/${id}`),
    enabled: id !== undefined,
  })
}

export function useSaveContent(kind: ContentKind, id: number | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ContentPayload) =>
      id === undefined
        ? api<ContentItem>(`/${kind}`, { method: 'POST', body: payload })
        : api<ContentItem>(`/${kind}/${id}`, { method: 'PATCH', body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [kind] }),
  })
}

export function useDeleteContent(kind: ContentKind) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/${kind}/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [kind] }),
  })
}