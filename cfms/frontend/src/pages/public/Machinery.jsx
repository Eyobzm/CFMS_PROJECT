import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import MachineryCard from '@/components/public/MachineryCard'
import { Button } from '@/components/ui/button'
import { getPublicMachinery } from '@/api/public'

const CATEGORIES = ['', 'Excavator', 'Truck', 'Loader', 'Bulldozer', 'Grader', 'Backhoe', 'Crane', 'Forklift']

export default function Machinery() {
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['public-machinery', page, category],
    queryFn: () => getPublicMachinery({ page, page_size: 12, category: category || undefined }).then((r) => r.data),
  })

  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl font-bold">Machinery Catalog</h1>
          <p className="mt-3 max-w-2xl text-slate-200">Browse our construction equipment fleet and availability status.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c || 'all'}
              type="button"
              onClick={() => { setCategory(c); setPage(1) }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                category === c ? 'bg-primary text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {c || 'All'}
            </button>
          ))}
        </div>
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-slate-200" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.items?.map((item) => <MachineryCard key={item.EquipmentID} item={item} />)}
          </div>
        )}
        {data && data.pages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <span className="flex items-center px-4 text-sm text-slate-600">Page {page} of {data.pages}</span>
            <Button variant="outline" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        )}
      </section>
    </div>
  )
}
