export type Role = 'ADMIN' | 'EDITOR' | 'AUTHOR'

export type User = {
  id: number
  name: string
  email: string
  role: Role
  createdAt: string
}