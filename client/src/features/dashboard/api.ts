import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Status } from '@/lib/types'

type Tally = { total: number; published: number; draft: number }

export type DashboardData = {
  counts: { products: Tally; posts: Tally; pages: Tally; media: number; users: number; newEnquiries: number }
  recentPosts: { id: number; title: string; status: Status; updatedAt: string; author: { name: string } }[]
  recentProducts: { id: number; name: string; status: Status; updatedAt: string }[]
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api<DashboardData>('/dashboard'),
  })
}