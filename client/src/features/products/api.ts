import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated, Status } from '@/lib/types'
import type { Product, ProductCategory, ProductPayload } from './types'

export type ProductFilters = {
  page: number
  search: string
  status: Status | ''
}

export function useProducts(filters: ProductFilters) {
  const params = new URLSearchParams({ page: String(filters.page), pageSize: '10' })
  if (filters.search) params.set('search', filters.search)
  if (filters.status) params.set('status', filters.status)

  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => api<Paginated<Product>>(`/products?${params}`),
    placeholderData: keepPreviousData, // keep the old page on screen while the next one loads
  })
}

export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: () => api<Product>(`/products/${id}`),
    enabled: id !== undefined, // don't fetch on the "new product" screen
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api<ProductCategory[]>('/categories'),
    staleTime: 5 * 60_000,
  })
}

export function useSaveProduct(id: number | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ProductPayload) =>
      id === undefined
        ? api<Product>('/products', { method: 'POST', body: payload })
        : api<Product>(`/products/${id}`, { method: 'PATCH', body: payload }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/products/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })
}