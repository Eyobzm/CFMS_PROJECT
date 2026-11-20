import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateVendor, useUpdateVendor } from '@/hooks/useVendors'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Vendor_Name: z.string().min(1),
  Contact_Person: z.string().optional(),
  Contact_Phone: z.string().optional(),
  Contact_Email: z.string().email().optional().or(z.literal('')),
  Address: z.string().optional(),
  Payment_Terms: z.string().optional(),
  Outstanding_Balance: z.coerce.number().optional(),
  Status: z.string().default('Active'),
})

export default function VendorForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateVendor()
  const updateMutation = useUpdateVendor()
  const { register, handleSubmit, reset } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item || { Vendor_Name: '', Status: 'Active', Outstanding_Balance: 0 })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      if (item) { await updateMutation.mutateAsync({ id: item.VendorID, data }); toast({ title: 'Updated' }) }
      else { await createMutation.mutateAsync(data); toast({ title: 'Created' }) }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{item ? 'Edit' : 'Add'} Vendor</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><Label>Name</Label><Input {...register('Vendor_Name')} /></div>
          <div><Label>Contact Person</Label><Input {...register('Contact_Person')} /></div>
          <div><Label>Phone</Label><Input {...register('Contact_Phone')} /></div>
          <div><Label>Email</Label><Input {...register('Contact_Email')} /></div>
          <div><Label>Address</Label><Input {...register('Address')} /></div>
          <div><Label>Payment Terms</Label><Input {...register('Payment_Terms')} /></div>
          <div><Label>Outstanding Balance</Label><Input type="number" {...register('Outstanding_Balance')} /></div>
          <div className="flex justify-end gap-2">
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
