import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError } from '@/lib/api'
import { useCreateUser } from './api'

// Same rules as the server's registerSchema
const newUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['ADMIN', 'EDITOR', 'AUTHOR']),
})

type NewUserForm = z.infer<typeof newUserSchema>

const emptyForm: NewUserForm = { name: '', email: '', password: '', role: 'AUTHOR' }

type AddUserDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function AddUserDialog({ open, onOpenChange }: AddUserDialogProps) {
  const createUser = useCreateUser()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<NewUserForm>({ resolver: zodResolver(newUserSchema), defaultValues: emptyForm })

  const close = (isOpen: boolean) => {
    if (!isOpen) {
      reset(emptyForm)
      createUser.reset()
    }
    onOpenChange(isOpen)
  }

  const onSubmit = (values: NewUserForm) => {
    createUser.mutate(values, {
      onSuccess: () => close(false),
      onError: (error) => {
        if (error instanceof ApiError) {
          error.fields.forEach((field) => setError(field.path as keyof NewUserForm, { message: field.message }))
        }
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Add user</DialogTitle>
            <DialogDescription>Share the email and password with them so they can log in.</DialogDescription>
          </DialogHeader>

          {createUser.error && <p className="text-sm text-destructive">{createUser.error.message}</p>}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-name">Name</Label>
            <Input id="user-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-email">Email</Label>
            <Input id="user-email" type="email" {...register('email')} aria-invalid={Boolean(errors.email)} />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-password">Password</Label>
            <Input id="user-password" type="password" autoComplete="new-password" {...register('password')} aria-invalid={Boolean(errors.password)} />
            {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-role">Role</Label>
            <select id="user-role" {...register('role')} className="h-9 rounded-md border bg-background px-3 text-sm">
              <option value="AUTHOR">Author: writes their own posts</option>
              <option value="EDITOR">Editor: manages all content</option>
              <option value="ADMIN">Admin: everything, including users</option>
            </select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createUser.isPending}>
              {createUser.isPending ? 'Adding…' : 'Add user'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}