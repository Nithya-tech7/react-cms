import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Role } from '@/features/auth/types'
import { useAuth } from '@/features/auth/useAuth'
import { formatDate } from '@/lib/format'
import AddUserDialog from './AddUserDialog.js'
import { useDeleteUser, useUpdateUser, useUsers, type UserRow } from './api.js'
import ResetPasswordDialog from './ResetPasswordDialog.js'

const roles: Role[] = ['ADMIN', 'EDITOR', 'AUTHOR']
const roleLabels: Record<Role, string> = { ADMIN: 'Admin', EDITOR: 'Editor', AUTHOR: 'Author' }

export default function UsersPage() {
  const { user: me } = useAuth()
  const { data: users, isLoading, isError, error } = useUsers()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState<UserRow | null>(null)

  const handleDelete = (user: UserRow) => {
    const owned = user._count.posts + user._count.pages + user._count.media
    const note = owned > 0 ? ` Their ${owned} posts, pages and images will be moved to you.` : ''
    if (window.confirm(`Delete ${user.name}?${note} This can't be undone.`)) {
      deleteUser.mutate(user.id)
    }
  }

  // The last error from a role change or delete, shown above the table
  const actionError = updateUser.error ?? deleteUser.error

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Users</h1>
          <p className="text-sm text-muted-foreground">Authors write their own posts. Editors manage all content. Admins also manage users.</p>
        </div>
        <Button onClick={() => setAdding(true)}>Add user</Button>
      </div>

      {isError && <p className="text-destructive">{error.message}</p>}
      {actionError && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {actionError.message}
        </p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Content</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow>
              <TableCell colSpan={5} className="text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {users?.map((user) => {
            const isMe = user.id === me?.id
            return (
              <TableRow key={user.id}>
                <TableCell>
                  <p className="font-medium">
                    {user.name} {isMe && <Badge variant="secondary">You</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </TableCell>
                <TableCell>
                  {/* You can't change your own role, so you can't lock yourself out */}
                  <select
                    value={user.role}
                    disabled={isMe || updateUser.isPending}
                    onChange={(event) => updateUser.mutate({ id: user.id, role: event.target.value as Role })}
                    aria-label={`Role for ${user.name}`}
                    className="h-8 rounded-md border bg-background px-2 text-sm disabled:opacity-60"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {roleLabels[role]}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {user._count.posts} posts · {user._count.pages} pages · {user._count.media} images
                </TableCell>
                <TableCell className="text-sm">{formatDate(user.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => setResetting(user)}>
                      Reset password
                    </Button>
                    {!isMe && (
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(user)} disabled={deleteUser.isPending}>
                        Delete
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>

      <AddUserDialog open={adding} onOpenChange={setAdding} />
      <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />
    </div>
  )
}