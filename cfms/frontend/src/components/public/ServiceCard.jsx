import { useState } from 'react'
import { Truck, Wrench, HardHat, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'

const ICONS = { Truck, Wrench, HardHat, ShoppingCart }
const FALLBACK_IMAGE = '/services/rental.jpg'

export default function ServiceCard({ service, className }) {
  const Icon = ICONS[service.icon] || Truck
  const [src, setSrc] = useState(service.image)

  return (
    <div
      className={cn(
        'group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl',
        className
      )}
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={src}
          alt={service.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={() => setSrc(FALLBACK_IMAGE)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
        <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500 text-white shadow-lg">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-slate-900">{service.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.description}</p>
      </div>
    </div>
  )
}
