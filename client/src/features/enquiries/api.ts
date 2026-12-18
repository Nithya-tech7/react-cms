import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated } from '@/lib/types'

export type Enquiry = {
  id: number
  name: string
  email: string
  phone: string | null
  message: string
  isRead: boolean
  createdAt: string
  product: { id: number; name: string; slug: string } | null
}

type EnquiryList = Paginated<Enquiry> & { meta: { unread: number } }

export function useEnquiries(page: number, unreadOnly: boolean) {
  return useQuery({
    queryKey: ['enquiries', page, unreadOnly],
    queryFn: () => api<EnquiryList>(`/enquiries?page=${page}${unreadOnly ? '&unread=true' : ''}`),
    placeholderData: keepPreviousData,
  })
}

// After a change, reload the list and the dashboard's "New enquiries" count
function useRefresh() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['enquiries'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }
}

export function useMarkEnquiry() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
      api<Enquiry>(`/enquiries/${id}`, { method: 'PATCH', body: { isRead } }),
    onSuccess: refresh,
  })
}

export function useDeleteEnquiry() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/enquiries/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}