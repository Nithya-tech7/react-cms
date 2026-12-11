import { Button } from '@/components/ui/button'

function App() {
  return (
    <div className="container flex min-h-svh flex-col items-start justify-center gap-4">
      <p className="text-sm font-medium uppercase tracking-widest text-brand">New collection</p>
      <h1 className="text-5xl font-semibold">See the world clearly</h1>
      <div className="flex gap-3">
        <Button>Shop frames</Button>
        <Button className="bg-brand text-brand-foreground hover:bg-brand/90">Enquire now</Button>
      </div>
    </div>
  )
}

export default App