import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Paginated } from '@/lib/types'
import type { PageLink, PostCard, PublicCategory, PublicPage, PublicPost, PublicProduct } from './types'

// Public data changes rarely, so cache it for a few minutes
const FIVE_MINUTES = 5 * 60_000

export function usePageLinks() {
  return useQuery({
    queryKey: ['public', 'page-links'],
    queryFn: () => api<PageLink[]>('/public/pages'),
    staleTime: FIVE_MINUTES,
  })
}

export function usePublicCategories() {
  return useQuery({
    queryKey: ['public', 'categories'],
    queryFn: () => api<PublicCategory[]>('/public/categories'),
    staleTime: FIVE_MINUTES,
  })
}

export function useHomeData() {
  return useQuery({
    queryKey: ['public', 'home'],
    queryFn: () =>
      api<{ featured: PublicProduct[]; categories: PublicCategory[]; posts: PostCard[] }>('/public/home'),
    staleTime: FIVE_MINUTES,
  })
}

export type ShopFilters = {
  page: number
  search: string
  category: string
  frameShape: string
  brand: string
  gender: string
  sort: 'newest' | 'price-asc' | 'price-desc'
}

export function usePublicProducts(filters: ShopFilters) {
  const params = new URLSearchParams({ page: String(filters.page), sort: filters.sort })
  for (const key of ['search', 'category', 'frameShape', 'brand', 'gender'] as const) {
    if (filters[key]) params.set(key, filters[key])
  }
  return useQuery({
    queryKey: ['public', 'products', filters],
    queryFn: () => api<Paginated<PublicProduct>>(`/public/products?${params}`),
    placeholderData: keepPreviousData,
  })
}

export function useProductFilters() {
  return useQuery({
    queryKey: ['public', 'product-filters'],
    queryFn: () =>
      api<{ categories: PublicCategory[]; frameShapes: string[]; brands: string[] }>('/public/products/filters'),
    staleTime: FIVE_MINUTES,
  })
}

export function usePublicProduct(slug: string) {
  return useQuery({
    queryKey: ['public', 'product', slug],
    queryFn: () => api<{ product: PublicProduct; related: PublicProduct[] }>(`/public/products/${slug}`),
    retry: false, // a 404 won't fix itself, so don't retry it
  })
}

export function usePublicPosts(page: number) {
  return useQuery({
    queryKey: ['public', 'posts', page],
    queryFn: () => api<Paginated<PostCard>>(`/public/posts?page=${page}`),
    placeholderData: keepPreviousData,
  })
}

export function usePublicPost(slug: string) {
  return useQuery({
    queryKey: ['public', 'post', slug],
    queryFn: () => api<{ post: PublicPost; recent: PostCard[] }>(`/public/posts/${slug}`),
    retry: false,
  })
}

export function usePublicPage(slug: string) {
  return useQuery({
    queryKey: ['public', 'page', slug],
    queryFn: () => api<PublicPage>(`/public/pages/${slug}`),
    retry: false,
  })
}

export type EnquiryInput = {
  name: string
  email: string
  phone: string
  message: string
  productSlug?: string
  website: string // hidden spam trap, always empty for real people
}

export function useSendEnquiry() {
  return useMutation({
    mutationFn: (input: EnquiryInput) =>
      api<{ message: string }>('/public/enquiries', { method: 'POST', body: input }),
  })
}