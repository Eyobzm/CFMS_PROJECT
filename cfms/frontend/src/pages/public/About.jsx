import { CheckCircle } from 'lucide-react'
import { ABOUT_IMAGE, COMPANY } from '@/lib/constants'

export default function About() {
  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl font-bold">About Us</h1>
          <p className="mt-3 max-w-2xl text-slate-200">{COMPANY.name}</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-2 md:px-6">
        <div>
          <img src={ABOUT_IMAGE} alt="Construction team" className="rounded-2xl shadow-xl" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Built for Modern Construction</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            The company specializes in modern construction solutions, heavy machinery supply, and project support services.
            We are committed to delivering reliable, safe, and efficient infrastructure development using advanced equipment and skilled teams.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            From road expansion and foundation works to material hauling and site preparation, we partner with contractors,
            government agencies, and private developers across Addis Ababa and beyond.
          </p>
          <ul className="mt-8 space-y-3">
            {['15+ years industry experience', 'Mixed owned & rented fleet', 'Certified operators', 'GPS-tracked field operations'].map((t) => (
              <li key={t} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <CheckCircle className="h-5 w-5 shrink-0 text-amber-500" />{t}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
