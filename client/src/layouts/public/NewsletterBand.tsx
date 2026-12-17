import { useState, type FormEvent } from 'react'

// Form UI only in v1: it doesn't store emails yet
export default function NewsletterBand() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (email.trim()) setDone(true)
  }

  return (
    <section className="bg-teal text-white">
      <div className="container flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-medium text-white">Newsletter &amp; Get Updates</h2>
          <p className="mt-1 text-sm text-white/80">Sign up for our newsletter to get new arrivals and offers first.</p>
        </div>
        {done ? (
          <p className="rounded bg-white/15 px-5 py-3">Thanks! You're on the list.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex w-full max-w-lg">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email here"
              aria-label="Email address"
              className="h-12 flex-1 rounded-l bg-white px-4 text-sm text-ink outline-none"
            />
            <button type="submit" className="h-12 rounded-r bg-ink px-8 text-sm font-medium uppercase tracking-wide">
              Submit
            </button>
          </form>
        )}
      </div>
    </section>
  )
}