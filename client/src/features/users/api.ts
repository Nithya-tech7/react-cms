import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Role, User } from '@/features/auth/types'
import { api } from '@/lib/api'

export type UserRow = User & { _count: { posts: number; pages: number; media: number } }

export type NewUser = { name: string; email: string; password: string; role: Role }
export type UserChanges = { name?: string; role?: Role; password?: string }

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => api<UserRow[]>('/users'),
  })
}

// After any change, reload the users list and the dashboard counts
function useRefresh() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }
}

export function useCreateUser() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (input: NewUser) => api<User>('/users', { method: 'POST', body: input }),
    onSuccess: refresh,
  })
}

export function useUpdateUser() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, ...changes }: UserChanges & { id: number }) =>
      api<UserRow>(`/users/${id}`, { method: 'PATCH', body: changes }),
    onSuccess: refresh,
  })
}

export function useDeleteUser() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/users/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}