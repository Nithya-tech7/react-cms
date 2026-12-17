import { Headset, RotateCcw, ShieldCheck, ThumbsUp, Truck } from 'lucide-react'

const services = [
  { icon: Truck, title: 'Free Delivery', text: 'On orders over ₹999' },
  { icon: ThumbsUp, title: '99% Happy Customers', text: 'From verified reviews' },
  { icon: RotateCcw, title: '10 Days', text: 'For free returns' },
  { icon: ShieldCheck, title: 'Secure Payment', text: 'Safe in-store checkout' },
  { icon: Headset, title: '24/7 Support', text: 'Call or chat any time' },
]

export default function ServiceStrip() {
  return (
    <section className="container py-16">
      <ul className="grid gap-6 bg-white p-8 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] sm:grid-cols-2 lg:grid-cols-5">
        {services.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <Icon className="size-8 shrink-0 text-brand" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="text-xs text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}