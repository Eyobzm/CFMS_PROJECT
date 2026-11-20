import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, MapPin, Phone, Clock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { submitContact } from '@/api/public'
import { COMPANY } from '@/lib/constants'

const schema = z.object({
  full_name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export default function Contact() {
  const { toast } = useToast()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: COMPANY.email },
  })

  const onSubmit = async (data) => {
    try {
      await submitContact(data)
      toast({ title: 'Message sent', description: 'We will respond within 1–2 business days.' })
      reset({ full_name: '', email: COMPANY.email, subject: '', message: '' })
    } catch (err) {
      toast({ title: 'Failed to send', description: err.parsed || 'Please try again.', variant: 'destructive' })
    }
  }

  return (
    <div>
      <section className="bg-primary py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl font-bold">Contact Us</h1>
          <p className="mt-3 text-slate-200">Get in touch with our team for support or general enquiries.</p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 md:grid-cols-5 md:px-6">
        <div className="space-y-6 md:col-span-2">
          {[
            { icon: MapPin, label: 'Address', value: COMPANY.address },
            { icon: Phone, label: 'Phone', value: COMPANY.phone },
            { icon: Mail, label: 'Email', value: COMPANY.email },
            { icon: Clock, label: 'Hours', value: COMPANY.hours },
          ].map((item) => (
            <div key={item.label} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <item.icon className="h-6 w-6 shrink-0 text-amber-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                <p className="mt-1 text-sm text-slate-600">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
        <Card className="shadow-md md:col-span-3">
          <CardHeader>
            <CardTitle>Send a Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input id="full_name" className="h-11" {...register('full_name')} />
                  {errors.full_name && <p className="mt-1 text-sm text-red-500">{errors.full_name.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" className="h-11" {...register('email')} />
                  {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
                </div>
              </div>
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" className="h-11" {...register('subject')} />
                {errors.subject && <p className="mt-1 text-sm text-red-500">{errors.subject.message}</p>}
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <textarea
                  id="message"
                  rows={5}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('message')}
                />
                {errors.message && <p className="mt-1 text-sm text-red-500">{errors.message.message}</p>}
              </div>
              <Button type="submit" className="h-11 w-full sm:w-auto" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
