import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateUser, type UserRow } from './api'

type ResetPasswordDialogProps = {
  user: UserRow | null // the dialog is open while a user is set
  onClose: () => void
}

export default function ResetPasswordDialog({ user, onClose }: ResetPasswordDialogProps) {
  const [password, setPassword] = useState('')
  const updateUser = useUpdateUser()
  const tooShort = password.length > 0 && password.length < 8

  const close = () => {
    setPassword('')
    updateUser.reset()
    onClose()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!user || password.length < 8) return
    updateUser.mutate({ id: user.id, password }, { onSuccess: close })
  }

  return (
    <Dialog open={user !== null} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>Set a new password for {user?.name}, then share it with them.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={tooShort}
            />
            {tooShort && <p className="text-sm text-destructive">At least 8 characters</p>}
            {updateUser.error && <p className="text-sm text-destructive">{updateUser.error.message}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={password.length < 8 || updateUser.isPending}>
              {updateUser.isPending ? 'Saving…' : 'Save password'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}