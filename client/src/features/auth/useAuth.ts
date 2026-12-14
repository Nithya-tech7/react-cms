import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api'
import type { User } from './types'

const ME_KEY = ['auth', 'me'] as const

async function fetchMe(): Promise<User | null> {
  try {
    const { user } = await api<{ user: User }>('/auth/me')
    return user
  } catch (error) {
    // 401 just means "not logged in", not a real error
    if (error instanceof ApiError && error.status === 401) {
      return null
    }
    throw error
  }
}

// The logged-in user (or null). Every component that calls this shares one cached request.
export function useAuth() {
  const { data: user, isLoading } = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: 5 * 60_000,
  })
  return { user: user ?? null, isLoading }
}

export type LoginInput = { email: string; password: string }

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: LoginInput) => api<{ user: User }>('/auth/login', { method: 'POST', body: input }),
    onSuccess: ({ user }) => {
      queryClient.setQueryData(ME_KEY, user)
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api<{ message: string }>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      queryClient.setQueryData(ME_KEY, null)
      // Drop any cached admin data so the next user doesn't see it
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'auth' })
    },
  })
}