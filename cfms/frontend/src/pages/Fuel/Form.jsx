import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateFuel, useUpdateFuel } from '@/hooks/useFuel'
import { useEquipment } from '@/hooks/useEquipment'
import { useSites } from '@/hooks/useSites'
import { useVendors } from '@/hooks/useVendors'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Fuel_Purchase_Number: z.string().min(1),
  Purchase_Date: z.string().min(1),
  EquipmentID: z.coerce.number().min(1),
  SiteID: z.coerce.number().optional().nullable(),
  VendorID: z.coerce.number().optional().nullable(),
  Fuel_Type: z.string().min(1),
  Quantity_Litres: z.coerce.number().min(0),
  Price_Per_Litre: z.coerce.number().min(0),
  Total_Cost: z.coerce.number().optional(),
})

export default function FuelForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateFuel()
  const updateMutation = useUpdateFuel()
  const { data: equipment } = useEquipment({ page_size: 100 })
  const { data: sites } = useSites({ page_size: 100 })
  const { data: vendors } = useVendors({ page_size: 100 })
  const { register, handleSubmit, reset, watch } = useForm({ resolver: zodResolver(schema) })
  const qty = watch('Quantity_Litres')
  const price = watch('Price_Per_Litre')

  useEffect(() => {
    if (open) reset(item || { Fuel_Purchase_Number: `FUEL-${Date.now()}`, Purchase_Date: new Date().toISOString().split('T')[0], Fuel_Type: 'Diesel' })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, Total_Cost: data.Total_Cost || qty * price, SiteID: data.SiteID || null, VendorID: data.VendorID || null }
      if (item) { await updateMutation.mutateAsync({ id: item.FuelPurchaseID, data: payload }); toast({ title: 'Updated' }) }
      else { await createMutation.mutateAsync(payload); toast({ title: 'Created' }) }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{item ? 'Edit' : 'Add'} Fuel Purchase</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><Label>Number</Label><Input {...register('Fuel_Purchase_Number')} /></div>
          <div><Label>Date</Label><Input type="date" {...register('Purchase_Date')} /></div>
          <div><Label>Equipment</Label><Select {...register('EquipmentID')}><option value="">Select...</option>
            {equipment?.items?.map((e) => <option key={e.EquipmentID} value={e.EquipmentID}>{e.Equipment_Code}</option>)}
          </Select></div>
          <div><Label>Site</Label><Select {...register('SiteID')}><option value="">-</option>
            {sites?.items?.map((s) => <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>)}
          </Select></div>
          <div><Label>Vendor</Label><Select {...register('VendorID')}><option value="">-</option>
            {vendors?.items?.map((v) => <option key={v.VendorID} value={v.VendorID}>{v.Vendor_Name}</option>)}
          </Select></div>
          <div><Label>Fuel Type</Label><Select {...register('Fuel_Type')}>
            {['Diesel', 'Petrol', 'Lubricant', 'AdBlue'].map((f) => <option key={f} value={f}>{f}</option>)}
          </Select></div>
          <div><Label>Quantity (Litres)</Label><Input type="number" step="0.01" {...register('Quantity_Litres')} /></div>
          <div><Label>Price/Litre</Label><Input type="number" step="0.01" {...register('Price_Per_Litre')} /></div>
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
