import { Button } from '@/components/ui/button'

function App() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">shadcn/ui works!</h1>
      <Button>Enquire now</Button>
      <Button variant="outline">View details</Button>
    </div>
  )
}

export default App