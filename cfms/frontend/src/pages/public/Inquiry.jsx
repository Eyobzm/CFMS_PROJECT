import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { submitInquiry } from '@/api/public'
import { MACHINE_TYPES } from '@/lib/constants'

const schema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  machine_type: z.string().min(2, 'Select a machine type'),
  message: z.string().optional(),
})

export default function Inquiry() {
  const { toast } = useToast()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      await submitInquiry(data)
      toast({ title: 'Inquiry submitted', description: 'Our sales team will contact you shortly.' })
      reset()
    } catch (err) {
      toast({ title: 'Submission failed', description: err.parsed || 'Please try again.', variant: 'destructive' })
    }
  }

  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl font-bold">Customer Inquiry</h1>
          <p className="mt-3 max-w-2xl text-slate-200">Tell us what equipment you need and we will prepare a tailored quote.</p>
        </div>
      </section>
      <section className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Request Equipment Quote</CardTitle>
            <CardDescription>All fields marked with equipment interest help us respond faster.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="full_name">Full Name *</Label>
                <Input id="full_name" className="h-11" {...register('full_name')} />
                {errors.full_name && <p className="mt-1 text-sm text-red-500">{errors.full_name.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" className="h-11" {...register('email')} />
                  {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" className="h-11" placeholder="+251..." {...register('phone')} />
                </div>
              </div>
              <div>
                <Label htmlFor="machine_type">Machine Type Interested In *</Label>
                <Select id="machine_type" className="h-11" {...register('machine_type')}>
                  <option value="">Select type...</option>
                  {MACHINE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
                {errors.machine_type && <p className="mt-1 text-sm text-red-500">{errors.machine_type.message}</p>}
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <textarea
                  id="message"
                  rows={4}
                  placeholder="Project location, duration, quantity needed..."
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('message')}
                />
              </div>
              <Button type="submit" className="h-12 w-full text-base" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Inquiry
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
