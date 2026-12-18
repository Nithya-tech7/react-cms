import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, type ReactNode } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import RichTextEditor from '@/components/RichTextEditor'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/useAuth'
import { ImageField } from '@/features/media/ImageField'
import type { Media } from '@/features/media/types'
import { ApiError } from '@/lib/api'
import { useContentItem, useSaveContent } from './api'
import type { ContentItem, ContentKind, ContentPayload } from './types'

const optionalUrl = z.union([z.literal(''), z.url('Enter a full URL starting with https://')])

const contentFormSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters'),
  slug: z.string().trim(),
  excerpt: z.string().trim().max(500, 'Keep it under 500 characters'),
  content: z.string(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  metaTitle: z.string().trim().max(70, 'Keep it under 70 characters'),
  metaDescription: z.string().trim().max(320, 'Keep it under 320 characters'),
  ogImageUrl: optionalUrl,
  canonicalUrl: optionalUrl,
  coverImage: z.custom<Media>().nullable(), // the whole image object, so we can show a preview
})

type ContentForm = z.infer<typeof contentFormSchema>

const emptyForm: ContentForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  status: 'DRAFT',
  metaTitle: '',
  metaDescription: '',
  ogImageUrl: '',
  canonicalUrl: '',
  coverImage: null,
}

function toForm(item: ContentItem): ContentForm {
  return {
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt ?? '',
    content: item.content,
    status: item.status,
    metaTitle: item.metaTitle ?? '',
    metaDescription: item.metaDescription ?? '',
    ogImageUrl: item.ogImageUrl ?? '',
    canonicalUrl: item.canonicalUrl ?? '',
    coverImage: item.coverImage ?? null,
  }
}

function toPayload(values: ContentForm, kind: ContentKind): ContentPayload {
  return {
    title: values.title,
    slug: values.slug,
    content: values.content,
    status: values.status,
    // Pages have no excerpt or featured image
    ...(kind === 'posts' && { excerpt: values.excerpt || null, coverImageId: values.coverImage?.id ?? null }),
    metaTitle: values.metaTitle || null,
    metaDescription: values.metaDescription || null,
    ogImageUrl: values.ogImageUrl || null,
    canonicalUrl: values.canonicalUrl || null,
  }
}

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

const selectClass = 'h-9 rounded-md border bg-background px-3 text-sm disabled:opacity-60'

export default function ContentFormPage({ kind }: { kind: ContentKind }) {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const isEdit = id !== undefined
  const noun = kind === 'pages' ? 'page' : 'post'

  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: item, isLoading } = useContentItem(kind, id)
  const save = useSaveContent(kind, id)

  // Authors write drafts only, and can't change a post once it's published
  const isAuthor = user?.role === 'AUTHOR'
  const lockedForAuthor = isAuthor && item?.status === 'PUBLISHED'

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ContentForm>({ resolver: zodResolver(contentFormSchema), defaultValues: emptyForm })

  useEffect(() => {
    if (item) reset(toForm(item))
  }, [item, reset])

    const metaDescriptionLength = useWatch({ control, name: 'metaDescription' }).length

  const onSubmit = (values: ContentForm) => {
    save.mutate(toPayload(values, kind), {
      onSuccess: () => navigate(`/admin/${kind}`),
      onError: (error) => {
        if (error instanceof ApiError) {
          error.fields.forEach((field) => setError(field.path as keyof ContentForm, { message: field.message }))
        }
      },
    })
  }

  if (isEdit && isLoading) {
    return <p className="text-muted-foreground">Loading…</p>
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{isEdit ? `Edit ${noun}` : `New ${noun}`}</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to={`/admin/${kind}`}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={save.isPending || lockedForAuthor}>
            {save.isPending ? 'Saving…' : `Save ${noun}`}
          </Button>
        </div>
      </div>

      {lockedForAuthor && (
        <p className="rounded-md bg-muted p-3 text-sm">This post is published. Only an editor can change it now.</p>
      )}
      {save.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {save.error.message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardContent className="flex flex-col gap-4">
              <Field label="Title" htmlFor="title" error={errors.title?.message}>
                <Input id="title" {...register('title')} />
              </Field>
              <Field
                label="Slug"
                htmlFor="slug"
                error={errors.slug?.message}
                hint="The page address. Leave empty to build it from the title."
              >
                <Input id="slug" {...register('slug')} />
              </Field>
              {kind === 'posts' && (
                <Field
                  label="Excerpt"
                  htmlFor="excerpt"
                  error={errors.excerpt?.message}
                  hint="A short summary shown on the blog list."
                >
                  <Textarea id="excerpt" rows={2} {...register('excerpt')} />
                </Field>
              )}
              <Field label="Content" htmlFor="content" error={errors.content?.message}>
                <Controller
                  control={control}
                  name="content"
                  render={({ field }) => <RichTextEditor id="content" value={field.value} onChange={field.onChange} />}
                />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field
                label="Meta title"
                htmlFor="metaTitle"
                error={errors.metaTitle?.message}
                hint="Shown as the search result title. Leave empty to use the title."
              >
                <Input id="metaTitle" {...register('metaTitle')} />
              </Field>
              <Field
                label={`Meta description (${metaDescriptionLength}/160 recommended)`}
                htmlFor="metaDescription"
                error={errors.metaDescription?.message}
              >
                <Textarea id="metaDescription" rows={3} {...register('metaDescription')} />
              </Field>
              <Field label="Social share image URL" htmlFor="ogImageUrl" error={errors.ogImageUrl?.message}>
                <Input id="ogImageUrl" placeholder="https://…" {...register('ogImageUrl')} />
              </Field>
              <Field label="Canonical URL" htmlFor="canonicalUrl" error={errors.canonicalUrl?.message}>
                <Input id="canonicalUrl" placeholder="https://…" {...register('canonicalUrl')} />
              </Field>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Publishing</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field
                label="Status"
                htmlFor="status"
                hint={isAuthor ? 'An editor will review and publish your post.' : undefined}
              >
                <select id="status" className={selectClass} disabled={isAuthor} {...register('status')}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </Field>
            </CardContent>
          </Card>

          {kind === 'posts' && (
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Featured image</CardTitle>
              </CardHeader>
              <CardContent>
                <Controller
                  control={control}
                  name="coverImage"
                  render={({ field }) => <ImageField value={field.value} onChange={field.onChange} />}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </form>
  )
}