import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Shield, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import MachineryCard from '@/components/public/MachineryCard'
import ServiceCard from '@/components/public/ServiceCard'
import { getPublicMachinery, getPublicStats } from '@/api/public'
import { COMPANY, HERO_IMAGE, SERVICES } from '@/lib/constants'

export default function Home() {
  const { data: stats } = useQuery({ queryKey: ['public-stats'], queryFn: () => getPublicStats().then((r) => r.data) })
  const { data: machinery } = useQuery({
    queryKey: ['public-machinery-featured'],
    queryFn: () => getPublicMachinery({ page: 1, page_size: 4 }).then((r) => r.data),
  })

  return (
    <div>
      <section className="relative min-h-[85vh] overflow-hidden">
        <img src={HERO_IMAGE} alt="Construction site" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/70 to-slate-900/40" />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-center px-4 py-24 md:min-h-[85vh] md:px-6">
          <span className="mb-4 inline-flex w-fit rounded-full bg-amber-500/20 px-4 py-1 text-sm font-medium text-amber-300 ring-1 ring-amber-400/30">
            {COMPANY.shortName} — {COMPANY.brandSubtitle}
          </span>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
            Powering Ethiopia&apos;s Infrastructure With Modern Machinery
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-200">
            Abraham Mulugeta Excavation and Machinery Rent delivers heavy equipment rental, sales, maintenance, and on-site project support for construction teams nationwide.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button size="lg" className="h-12 bg-amber-500 px-8 text-base font-semibold text-slate-900 hover:bg-amber-400" asChild>
              <Link to="/staff-login">Staff Login <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 border-white/40 bg-white/10 px-8 text-base text-white hover:bg-white/20" asChild>
              <Link to="/services">Explore Services</Link>
            </Button>
          </div>
          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-4">
            {[
              { label: 'Fleet Units', value: stats?.total_machinery ?? '—' },
              { label: 'Available Now', value: stats?.available_machinery ?? '—' },
              { label: 'Active Sites', value: stats?.active_sites ?? '—' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-300">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { icon: Shield, title: 'Safety First', text: 'Certified operators, maintained equipment, and compliance-ready operations.' },
            { icon: Clock, title: 'On-Time Delivery', text: 'Equipment deployed when and where your project needs it.' },
            { icon: Users, title: 'Skilled Teams', text: 'Experienced operators and mechanics supporting every engagement.' },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
              <f.icon className="h-8 w-8 text-amber-500" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-100 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Our Services</h2>
              <p className="mt-2 text-slate-600">End-to-end machinery solutions for construction projects.</p>
            </div>
            <Button variant="outline" asChild><Link to="/services">View All</Link></Button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s) => <ServiceCard key={s.title} service={s} />)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Featured Machinery</h2>
            <p className="mt-2 text-slate-600">Browse our current fleet availability.</p>
          </div>
          <Button asChild><Link to="/machinery">Full Catalog</Link></Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {machinery?.items?.map((item) => <MachineryCard key={item.EquipmentID} item={item} />)}
        </div>
      </section>

      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-bold">Ready to Start Your Project?</h2>
          <p className="mt-4 text-slate-200">Request a quote or speak with our team about equipment rental and project support.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button size="lg" className="bg-amber-500 text-slate-900 hover:bg-amber-400" asChild>
              <Link to="/inquiry">Submit Inquiry</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10" asChild>
              <Link to="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
