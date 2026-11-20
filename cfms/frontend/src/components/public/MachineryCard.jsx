import { useEffect, useMemo, useState } from 'react'
import StatusBadge from '@/components/shared/StatusBadge'
import { MACHINE_IMAGES } from '@/lib/machineryImages'
import { normalizeCategory, resolveImage } from '@/lib/resolveMachineryImage'
import { cn } from '@/lib/utils'

export default function MachineryCard({ item, className }) {
  const categoryKey = normalizeCategory(item.Category)
  const targetSrc = useMemo(() => resolveImage(item), [item])
  const [src, setSrc] = useState(targetSrc)
  const [usePlaceholder, setUsePlaceholder] = useState(false)

  useEffect(() => {
    setSrc(targetSrc)
    setUsePlaceholder(false)
  }, [targetSrc, item.EquipmentID])

  const title = [item.Make, item.Model].filter(Boolean).join(' ') || item.Category

  const handleImageError = () => {
    const categoryFallback = MACHINE_IMAGES[categoryKey] || MACHINE_IMAGES.default
    if (!usePlaceholder && src !== categoryFallback) {
      setSrc(categoryFallback)
      return
    }
    if (!usePlaceholder) {
      setUsePlaceholder(true)
      setSrc('/machinery-placeholder.svg')
    }
  }

  return (
    <article
      className={cn(
        'group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          key={`${item.EquipmentID}-${categoryKey}-${usePlaceholder}`}
          src={src}
          alt={`${item.Make || item.Category} ${item.Model || ''}`.trim()}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={handleImageError}
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={item.Status} />
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{item.Category}</p>
        <h3 className="mt-1 text-lg font-bold text-slate-900">{title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{item.Description}</p>
        <p className="mt-3 text-xs text-slate-500">Code: {item.Equipment_Code}</p>
      </div>
    </article>
  )
}
