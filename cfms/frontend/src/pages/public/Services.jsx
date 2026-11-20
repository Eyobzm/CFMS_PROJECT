import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import ServiceCard from '@/components/public/ServiceCard'
import { SERVICES } from '@/lib/constants'

export default function Services() {
  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl font-bold">Our Services</h1>
          <p className="mt-3 max-w-2xl text-slate-200">Comprehensive machinery and project support for construction teams.</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid gap-8 sm:grid-cols-2">
          {SERVICES.map((s) => <ServiceCard key={s.title} service={s} />)}
        </div>
        <div className="mt-12 rounded-2xl bg-slate-100 p-8 text-center">
          <h3 className="text-xl font-bold text-slate-900">Need a custom package?</h3>
          <p className="mt-2 text-slate-600">Tell us about your project and we will recommend the right equipment mix.</p>
          <Button className="mt-6" asChild><Link to="/inquiry">Request a Quote</Link></Button>
        </div>
      </section>
    </div>
  )
}
