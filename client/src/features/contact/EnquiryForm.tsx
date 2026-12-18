import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useSendEnquiry } from '@/features/public/api'
import { ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'

// Same rules as the server's enquiryInputSchema
const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().pipe(z.email('Enter a valid email')),
  phone: z.string().trim().max(30),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(2000, 'Keep it under 2000 characters'),
  website: z.string(),
})

type EnquiryForm = z.infer<typeof enquirySchema>

const fieldClass = 'h-12 w-full rounded border px-4 text-sm outline-none focus:border-brand aria-invalid:border-destructive'

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-destructive">{message}</p> : null
}

type EnquiryFormProps = {
  productSlug?: string
  defaultMessage?: string
}

export default function EnquiryForm({ productSlug, defaultMessage = '' }: EnquiryFormProps) {
  const sendEnquiry = useSendEnquiry()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: '', email: '', phone: '', message: defaultMessage, website: '' },
  })

  const onSubmit = (values: EnquiryForm) => {
    sendEnquiry.mutate(
      { ...values, productSlug },
      {
        onError: (error) => {
          if (error instanceof ApiError) {
            error.fields.forEach((field) => setError(field.path as keyof EnquiryForm, { message: field.message }))
          }
        },
      },
    )
  }

  if (sendEnquiry.isSuccess) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded border bg-neutral-50 p-10 text-center">
        <CircleCheck className="size-12 text-teal" />
        <h2 className="text-2xl font-medium">Message sent</h2>
        <p className="text-muted-foreground">{sendEnquiry.data.message}</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="enquiry-name" className="sr-only">Your name</label>
        <input id="enquiry-name" placeholder="Your name *" autoComplete="name" {...register('name')} aria-invalid={Boolean(errors.name)} className={fieldClass} />
        <FieldError message={errors.name?.message} />
      </div>
      <div>
        <label htmlFor="enquiry-email" className="sr-only">Email</label>
        <input id="enquiry-email" type="email" placeholder="Email *" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} className={fieldClass} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="enquiry-phone" className="sr-only">Phone</label>
        <input id="enquiry-phone" type="tel" placeholder="Phone (optional)" autoComplete="tel" {...register('phone')} className={fieldClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="enquiry-message" className="sr-only">Message</label>
        <textarea
          id="enquiry-message"
          rows={6}
          placeholder="Your message *"
          {...register('message')}
          aria-invalid={Boolean(errors.message)}
          className={cn(fieldClass, 'h-auto py-3')}
        />
        <FieldError message={errors.message?.message} />
      </div>

      {/* Spam trap: hidden from people, but bots fill in every field */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />

      {sendEnquiry.error && !(sendEnquiry.error instanceof ApiError && sendEnquiry.error.fields.length > 0) && (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">{sendEnquiry.error.message}</p>
      )}

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={sendEnquiry.isPending}
          className="bg-brand px-8 py-3 font-medium text-white hover:bg-brand/90 disabled:opacity-60"
        >
          {sendEnquiry.isPending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}