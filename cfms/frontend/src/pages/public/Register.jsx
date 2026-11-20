import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Logo from '@/components/brand/Logo'

export default function Register() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="text-center">
          <Logo className="mx-auto mb-2" />
          <CardTitle>Create an Account</CardTitle>
          <CardDescription>
            Staff accounts are created by your administrator. Customers can submit an inquiry to request equipment quotes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button className="w-full" asChild><Link to="/inquiry">Submit Customer Inquiry</Link></Button>
          <Button variant="outline" className="w-full" asChild><Link to="/staff-login">Staff Login</Link></Button>
          <p className="text-center text-sm text-slate-500">
            Need staff access? Contact your site manager or <Link to="/contact" className="text-accent hover:underline">reach us</Link>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
