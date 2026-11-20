import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateStaff, useUpdateStaff } from '@/hooks/useStaff'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Employee_Number: z.string().min(1),
  First_Name: z.string().min(1),
  Last_Name: z.string().min(1),
  Middle_Name: z.string().optional(),
  Role: z.string().min(1),
  Department: z.string().optional(),
  Phone: z.string().optional(),
  Email: z.string().email().optional().or(z.literal('')),
  Hire_Date: z.string().optional(),
  Daily_PerDiem_Rate: z.coerce.number().optional(),
  Status: z.string().default('Active'),
  password: z.string().min(6).optional(),
})

const ROLES = ['Heavy_Operator', 'Light_Driver', 'Admin', 'Mechanic', 'Site_Manager', 'Accountant', 'Supervisor']

export default function StaffForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateStaff()
  const updateMutation = useUpdateStaff()
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item ? { ...item, password: '' } : {
      Employee_Number: '', First_Name: '', Last_Name: '', Role: 'Heavy_Operator', Status: 'Active', password: 'cfms2026',
    })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      if (item) {
        const payload = { ...data }
        if (!payload.password) delete payload.password
        await updateMutation.mutateAsync({ id: item.StaffID, data: payload })
        toast({ title: 'Staff updated' })
      } else {
        await createMutation.mutateAsync(data)
        toast({ title: 'Staff created' })
      }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader><DialogTitle>{item ? 'Edit Staff' : 'Add Staff'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div><Label>Employee Number</Label><Input {...register('Employee_Number')} />{errors.Employee_Number && <p className="text-sm text-red-500">{errors.Employee_Number.message}</p>}</div>
          <div><Label>Role</Label><Select {...register('Role')}>{ROLES.map((r) => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}</Select></div>
          <div><Label>First Name</Label><Input {...register('First_Name')} /></div>
          <div><Label>Last Name</Label><Input {...register('Last_Name')} /></div>
          <div><Label>Department</Label><Input {...register('Department')} /></div>
          <div><Label>Phone</Label><Input {...register('Phone')} /></div>
          <div><Label>Email</Label><Input {...register('Email')} /></div>
          <div><Label>Per Diem Rate</Label><Input type="number" {...register('Daily_PerDiem_Rate')} /></div>
          <div><Label>Password {item && '(leave blank to keep)'}</Label><Input type="password" {...register('password')} /></div>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
