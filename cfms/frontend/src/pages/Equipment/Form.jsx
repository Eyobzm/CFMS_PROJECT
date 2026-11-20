import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateEquipment, useUpdateEquipment } from '@/hooks/useEquipment'
import { useSites } from '@/hooks/useSites'
import { useVendors } from '@/hooks/useVendors'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Equipment_Code: z.string().min(1, 'Code is required'),
  Category: z.string().min(1, 'Category is required'),
  Make: z.string().optional(),
  Model: z.string().optional(),
  Model_Year: z.coerce.number().optional(),
  Serial_Number: z.string().optional(),
  License_Plate: z.string().optional(),
  Fuel_Type: z.string().optional(),
  Ownership_Type: z.string().default('Owned'),
  Current_SiteID: z.coerce.number().optional().nullable(),
  VendorID: z.coerce.number().optional().nullable(),
  Status: z.string().default('Available'),
  Engine_Hours: z.coerce.number().optional(),
  Odometer_Reading: z.coerce.number().optional(),
  Notes: z.string().optional(),
})

const CATEGORIES = ['Truck', 'Excavator', 'Loader', 'Bulldozer', 'Grader', 'Backhoe', 'Crane', 'Forklift']

export default function EquipmentForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateEquipment()
  const updateMutation = useUpdateEquipment()
  const { data: sites } = useSites({ page_size: 100 })
  const { data: vendors } = useVendors({ page_size: 100 })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (open) {
      reset(item || {
        Equipment_Code: '', Category: 'Truck', Ownership_Type: 'Owned', Status: 'Available',
        Engine_Hours: 0, Odometer_Reading: 0,
      })
    }
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, Current_SiteID: data.Current_SiteID || null, VendorID: data.VendorID || null }
      if (item) {
        await updateMutation.mutateAsync({ id: item.EquipmentID, data: payload })
        toast({ title: 'Equipment updated' })
      } else {
        await createMutation.mutateAsync(payload)
        toast({ title: 'Equipment created' })
      }
      onOpenChange(false)
    } catch (err) {
      toast({ title: 'Error', description: err.parsed, variant: 'destructive' })
    }
  }

  const loading = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Equipment' : 'Add Equipment'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Equipment Code</Label>
            <Input {...register('Equipment_Code')} />
            {errors.Equipment_Code && <p className="text-sm text-red-500">{errors.Equipment_Code.message}</p>}
          </div>
          <div>
            <Label>Category</Label>
            <Select {...register('Category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div><Label>Make</Label><Input {...register('Make')} /></div>
          <div><Label>Model</Label><Input {...register('Model')} /></div>
          <div><Label>Serial Number</Label><Input {...register('Serial_Number')} /></div>
          <div><Label>License Plate</Label><Input {...register('License_Plate')} /></div>
          <div>
            <Label>Fuel Type</Label>
            <Select {...register('Fuel_Type')}>
              <option value="">-</option>
              {['Diesel', 'Petrol', 'Electric', 'Hybrid'].map((f) => <option key={f} value={f}>{f}</option>)}
            </Select>
          </div>
          <div>
            <Label>Ownership</Label>
            <Select {...register('Ownership_Type')}>
              {['Owned', 'Leased', 'Rented'].map((o) => <option key={o} value={o}>{o}</option>)}
            </Select>
          </div>
          <div>
            <Label>Site</Label>
            <Select {...register('Current_SiteID')}>
              <option value="">-</option>
              {sites?.items?.map((s) => <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Vendor (leased/rented)</Label>
            <Select {...register('VendorID')}>
              <option value="">-</option>
              {vendors?.items?.map((v) => <option key={v.VendorID} value={v.VendorID}>{v.Vendor_Name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select {...register('Status')}>
              {['Available', 'In_Use', 'Under_Maintenance', 'Rented_Out', 'Retired', 'Stored'].map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </Select>
          </div>
          <div><Label>Engine Hours</Label><Input type="number" step="0.01" {...register('Engine_Hours')} /></div>
          <div className="sm:col-span-2">
            <Label>Notes</Label>
            <Input {...register('Notes')} />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
