import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateInventory, useUpdateInventory } from '@/hooks/useInventory'
import { useVendors } from '@/hooks/useVendors'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Part_Number: z.string().min(1),
  Part_Name: z.string().min(1),
  Category: z.string().min(1),
  Current_Stock: z.coerce.number().min(0),
  Minimum_Level: z.coerce.number().min(0),
  Unit_Cost: z.coerce.number().optional(),
  Supplier_VendorID: z.coerce.number().optional().nullable(),
  Storage_Location: z.string().optional(),
})

const CATEGORIES = ['Filters', 'Lubricants', 'Wear_Parts', 'Electrical', 'Hydraulic', 'Engine', 'Transmission', 'Tires', 'Undercarriage', 'Cooling_System', 'Brakes']

export default function InventoryForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateInventory()
  const updateMutation = useUpdateInventory()
  const { data: vendors } = useVendors({ page_size: 100 })
  const { register, handleSubmit, reset } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item || { Part_Number: '', Part_Name: '', Category: 'Filters', Current_Stock: 0, Minimum_Level: 0 })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, Supplier_VendorID: data.Supplier_VendorID || null }
      if (item) { await updateMutation.mutateAsync({ id: item.PartID, data: payload }); toast({ title: 'Updated' }) }
      else { await createMutation.mutateAsync(payload); toast({ title: 'Created' }) }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{item ? 'Edit' : 'Add'} Part</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><Label>Part Number</Label><Input {...register('Part_Number')} /></div>
          <div><Label>Part Name</Label><Input {...register('Part_Name')} /></div>
          <div><Label>Category</Label><Select {...register('Category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}</Select></div>
          <div><Label>Current Stock</Label><Input type="number" step="0.01" {...register('Current_Stock')} /></div>
          <div><Label>Minimum Level</Label><Input type="number" step="0.01" {...register('Minimum_Level')} /></div>
          <div><Label>Unit Cost</Label><Input type="number" step="0.01" {...register('Unit_Cost')} /></div>
          <div><Label>Supplier</Label><Select {...register('Supplier_VendorID')}><option value="">-</option>
            {vendors?.items?.map((v) => <option key={v.VendorID} value={v.VendorID}>{v.Vendor_Name}</option>)}
          </Select></div>
          <div><Label>Storage Location</Label><Input {...register('Storage_Location')} /></div>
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
