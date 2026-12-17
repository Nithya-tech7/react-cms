// In development, Vite forwards /api to the Express server (see vite.config.ts).
// In production, VITE_API_URL points at the Render API.
const API_URL = import.meta.env.VITE_API_URL ?? '/api'

export type FieldError = { path: string; message: string }

export class ApiError extends Error {
  status: number
  fields: FieldError[]

  constructor(status: number, message: string, fields: FieldError[] = []) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  // File uploads send FormData as-is (the browser sets the multipart header); everything else is JSON
  const isFormData = options.body instanceof FormData
  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include', // send the login cookie
    headers: options.body !== undefined && !isFormData ? { 'Content-Type': 'application/json' } : undefined,
    body: isFormData ? (options.body as FormData) : options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? 'Request failed', data?.fields ?? [])
  }

  return data as T
}