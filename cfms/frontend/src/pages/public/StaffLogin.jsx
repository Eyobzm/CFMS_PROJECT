import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { login, forgotPassword } from '@/api/auth'
import { setAuthToken } from '@/api/client'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Logo from '@/components/brand/Logo'
import ThemeToggle from '@/components/shared/ThemeToggle'
import { COMPANY, ROLE_HOME } from '@/lib/constants'

const schema = z.object({
  employee_number: z.string().min(1, 'Staff ID is required'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
})

export default function StaffLogin() {
  const navigate = useNavigate()
  const { login: authLogin } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { employee_number: '', password: '', remember: true },
  })

  const employeeNumber = watch('employee_number')

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await login({ employee_number: data.employee_number, password: data.password })
      setAuthToken(res.data.access_token)
      authLogin(res.data.access_token, res.data.user, data.remember)
      const home = ROLE_HOME[res.data.user.role] || '/dashboard'
      navigate(home)
    } catch (err) {
      toast({ title: 'Login failed', description: err.parsed || 'Invalid credentials', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async (e) => {
    e.preventDefault()
    if (!employeeNumber || !forgotEmail) {
      toast({ title: 'Enter Staff ID and email', variant: 'destructive' })
      return
    }
    try {
      const res = await forgotPassword({ employee_number: employeeNumber, email: forgotEmail })
      toast({ title: res.data.message, description: res.data.note })
      setShowForgot(false)
    } catch (err) {
      toast({ title: 'Request failed', description: err.parsed, variant: 'destructive' })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar — same brand as dashboard */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 shadow-sm md:px-6">
        <Link to="/" className="transition-opacity hover:opacity-90">
          <Logo size="md" />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Back to Website
            </Link>
          </Button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center p-4">
        <Card className="w-full max-w-md border-border shadow-xl">
          <CardHeader className="text-center">
            <Logo className="mx-auto mb-3 justify-center" size="sm" />
            <CardTitle className="text-2xl">Staff Portal</CardTitle>
            <CardDescription>Sign in to {COMPANY.shortName}</CardDescription>
          </CardHeader>
          <CardContent>
            {!showForgot ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="employee_number">Staff ID</Label>
                  <Input id="employee_number" className="h-11" placeholder="EMP-001" {...register('employee_number')} />
                  {errors.employee_number && <p className="mt-1 text-sm text-red-500">{errors.employee_number.message}</p>}
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" className="h-11" {...register('password')} />
                  {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-muted-foreground">
                    <input type="checkbox" className="rounded border-border" {...register('remember')} />
                    Remember me
                  </label>
                  <button type="button" className="text-accent hover:underline" onClick={() => setShowForgot(true)}>
                    Forgot password?
                  </button>
                </div>
                <Button type="submit" className="h-11 w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Sign In
                </Button>
              </form>
            ) : (
              <form onSubmit={handleForgot} className="space-y-4">
                <p className="text-sm text-muted-foreground">Enter your Staff ID and registered email to request a password reset.</p>
                <div>
                  <Label>Staff ID</Label>
                  <Input value={employeeNumber} readOnly className="h-11 bg-muted" />
                </div>
                <div>
                  <Label htmlFor="forgot_email">Email</Label>
                  <Input id="forgot_email" type="email" className="h-11" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={() => setShowForgot(false)}>Back</Button>
                  <Button type="submit" className="flex-1">Submit</Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
