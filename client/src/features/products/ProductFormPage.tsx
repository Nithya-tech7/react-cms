import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ImageListField } from '@/features/media/ImageField'
import type { Media } from '@/features/media/types'
import { ApiError } from '@/lib/api'
import { useCategories, useProduct, useSaveProduct } from './api'
import type { Product, ProductPayload } from './types'

// Form inputs hold strings, so prices are checked as text and converted on submit
const priceText = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'Enter a number like 1499 or 1499.50')

const productFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    slug: z.string().trim(),
    description: z.string(),
    price: priceText,
    salePrice: z.union([z.literal(''), priceText]),
    sku: z.string().trim(),
    brand: z.string().trim(),
    frameShape: z.string().trim(),
    frameColor: z.string().trim(),
    gender: z.enum(['MEN', 'WOMEN', 'UNISEX', 'KIDS']),
    categoryId: z.string(),
    isFeatured: z.boolean(),
    status: z.enum(['DRAFT', 'PUBLISHED']),
    metaTitle: z.string().trim().max(70, 'Keep it under 70 characters'),
    metaDescription: z.string().trim().max(320, 'Keep it under 320 characters'),
    images: z.array(z.custom<Media>()).max(10, 'Up to 10 images'),
  })
  .refine((data) => data.salePrice === '' || Number(data.salePrice) < Number(data.price), {
    message: 'Sale price must be lower than the price',
    path: ['salePrice'],
  })

type ProductForm = z.infer<typeof productFormSchema>

const emptyForm: ProductForm = {
  name: '',
  slug: '',
  description: '',
  price: '',
  salePrice: '',
  sku: '',
  brand: '',
  frameShape: '',
  frameColor: '',
  gender: 'UNISEX',
  categoryId: '',
  isFeatured: false,
  status: 'DRAFT',
  metaTitle: '',
  metaDescription: '',
  images: [],
}

function toForm(product: Product): ProductForm {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description ?? '',
    price: product.price,
    salePrice: product.salePrice ?? '',
    sku: product.sku ?? '',
    brand: product.brand ?? '',
    frameShape: product.frameShape ?? '',
    frameColor: product.frameColor ?? '',
    gender: product.gender,
    categoryId: product.categoryId ? String(product.categoryId) : '',
    isFeatured: product.isFeatured,
    status: product.status,
    metaTitle: product.metaTitle ?? '',
    metaDescription: product.metaDescription ?? '',
    images: product.images.map((image) => image.media),
  }
}

function toPayload(values: ProductForm): ProductPayload {
  const { images, ...rest } = values
  return {
    ...rest,
    imageIds: images.map((media) => media.id),
    description: values.description || null,
    price: Number(values.price),
    salePrice: values.salePrice === '' ? null : Number(values.salePrice),
    sku: values.sku || null,
    brand: values.brand || null,
    frameShape: values.frameShape || null,
    frameColor: values.frameColor || null,
    categoryId: values.categoryId ? Number(values.categoryId) : null,
  }
}

// Small helper so every field shows its label and error the same way
function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

const selectClass = 'h-9 rounded-md border bg-background px-3 text-sm'

export default function ProductFormPage() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const isEdit = id !== undefined

  const navigate = useNavigate()
  const { data: product, isLoading } = useProduct(id)
  const { data: categories = [], isSuccess: categoriesReady } = useCategories()
  const saveProduct = useSaveProduct(id)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ProductForm>({ resolver: zodResolver(productFormSchema), defaultValues: emptyForm })

  // When editing, fill the form once the product has loaded
  useEffect(() => {
    if (product && categoriesReady) reset(toForm(product))
}, [product, categoriesReady, reset])

  const onSubmit = (values: ProductForm) => {
    saveProduct.mutate(toPayload(values), {
      onSuccess: () => navigate('/admin/products'),
      onError: (error) => {
        // Show server-side field errors (from Zod on the API) next to the right input
        if (error instanceof ApiError) {
          error.fields.forEach((field) => setError(field.path as keyof ProductForm, { message: field.message }))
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
        <h1 className="text-3xl font-semibold">{isEdit ? 'Edit product' : 'Add product'}</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/admin/products">Cancel</Link>
          </Button>
          <Button type="submit" disabled={saveProduct.isPending}>
            {saveProduct.isPending ? 'Saving…' : 'Save product'}
          </Button>
        </div>
      </div>

      {saveProduct.error && (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {saveProduct.error.message}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Name" htmlFor="name" error={errors.name?.message}>
                <Input id="name" {...register('name')} />
              </Field>
              <Field label="Slug (leave empty to build from the name)" htmlFor="slug" error={errors.slug?.message}>
                <Input id="slug" {...register('slug')} />
              </Field>
              <Field label="Description" htmlFor="description" error={errors.description?.message}>
                <Textarea id="description" rows={5} {...register('description')} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Price (₹)" htmlFor="price" error={errors.price?.message}>
                  <Input id="price" inputMode="decimal" {...register('price')} />
                </Field>
                <Field label="Sale price (₹, optional)" htmlFor="salePrice" error={errors.salePrice?.message}>
                  <Input id="salePrice" inputMode="decimal" {...register('salePrice')} />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Controller
                control={control}
                name="images"
                render={({ field }) => <ImageListField value={field.value} onChange={field.onChange} />}
              />
              {errors.images && <p className="text-sm text-destructive">{errors.images.message}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frame</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="SKU" htmlFor="sku" error={errors.sku?.message}>
                <Input id="sku" {...register('sku')} />
              </Field>
              <Field label="Brand" htmlFor="brand" error={errors.brand?.message}>
                <Input id="brand" {...register('brand')} />
              </Field>
              <Field label="Frame shape" htmlFor="frameShape" error={errors.frameShape?.message}>
                <Input id="frameShape" placeholder="Round, Square, Aviator…" {...register('frameShape')} />
              </Field>
              <Field label="Frame colour" htmlFor="frameColor" error={errors.frameColor?.message}>
                <Input id="frameColor" {...register('frameColor')} />
              </Field>
              <Field label="Gender" htmlFor="gender">
                <select id="gender" className={selectClass} {...register('gender')}>
                  <option value="UNISEX">Unisex</option>
                  <option value="MEN">Men</option>
                  <option value="WOMEN">Women</option>
                  <option value="KIDS">Kids</option>
                </select>
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>SEO</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field label="Meta title" htmlFor="metaTitle" error={errors.metaTitle?.message}>
                <Input id="metaTitle" {...register('metaTitle')} />
              </Field>
              <Field label="Meta description" htmlFor="metaDescription" error={errors.metaDescription?.message}>
                <Textarea id="metaDescription" rows={3} {...register('metaDescription')} />
              </Field>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field label="Status" htmlFor="status">
              <select id="status" className={selectClass} {...register('status')}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </Field>
            <Field label="Category" htmlFor="categoryId">
              <select id="categoryId" className={selectClass} {...register('categoryId')}>
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4" {...register('isFeatured')} />
              Show on the homepage (featured)
            </label>
          </CardContent>
        </Card>
      </div>
    </form>
  )
}