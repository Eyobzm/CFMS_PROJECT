import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateActivityLog, useUpdateActivityLog } from '@/hooks/useActivityLog'
import { useEquipment } from '@/hooks/useEquipment'
import { useSites } from '@/hooks/useSites'
import { useStaff } from '@/hooks/useStaff'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Transaction_Number: z.string().min(1),
  EquipmentID: z.coerce.number().min(1),
  SiteID: z.coerce.number().min(1),
  Operator_StaffID: z.coerce.number().min(1),
  Activity_Date: z.string().min(1),
  Usage_Amount: z.coerce.number().optional(),
  Unit_of_Measure: z.string().optional(),
  Start_Engine_Hours: z.coerce.number().optional(),
  End_Engine_Hours: z.coerce.number().optional(),
  Start_Odometer: z.coerce.number().optional(),
  End_Odometer: z.coerce.number().optional(),
  Fuel_Consumed: z.coerce.number().optional(),
  Material_Type: z.string().optional(),
  Load_Quantity: z.coerce.number().optional(),
  Remarks: z.string().optional(),
})

export default function ActivityLogForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateActivityLog()
  const updateMutation = useUpdateActivityLog()
  const { data: equipment } = useEquipment({ page_size: 100 })
  const { data: sites } = useSites({ page_size: 100 })
  const { data: staff } = useStaff({ page_size: 100 })
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item || { Transaction_Number: `AL-${Date.now()}`, Activity_Date: new Date().toISOString().split('T')[0] })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      if (item) { await updateMutation.mutateAsync({ id: item.LogID, data }); toast({ title: 'Updated' }) }
      else { await createMutation.mutateAsync(data); toast({ title: 'Activity log created' }) }
      onOpenChange(false)
    } catch (err) {
      toast({ title: 'Error', description: typeof err.parsed === 'string' ? err.parsed : 'Validation failed — check operator certification', variant: 'destructive' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader><DialogTitle>{item ? 'Edit' : 'New'} Activity Log</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div><Label>Transaction Number</Label><Input {...register('Transaction_Number')} /></div>
          <div><Label>Activity Date</Label><Input type="date" {...register('Activity_Date')} /></div>
          <div>
            <Label>Equipment</Label>
            <Select {...register('EquipmentID')}><option value="">Select...</option>
              {equipment?.items?.map((e) => <option key={e.EquipmentID} value={e.EquipmentID}>{e.Equipment_Code}</option>)}
            </Select>
          </div>
          <div>
            <Label>Site</Label>
            <Select {...register('SiteID')}><option value="">Select...</option>
              {sites?.items?.map((s) => <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Operator</Label>
            <Select {...register('Operator_StaffID')}><option value="">Select...</option>
              {staff?.items?.map((s) => <option key={s.StaffID} value={s.StaffID}>{s.First_Name} {s.Last_Name}</option>)}
            </Select>
            {errors.Operator_StaffID && <p className="text-sm text-red-500">{errors.Operator_StaffID.message}</p>}
          </div>
          <div>
            <Label>Unit</Label>
            <Select {...register('Unit_of_Measure')}>
              {['Hour', 'Day', 'Trip', 'Ton', 'M3', 'KM'].map((u) => <option key={u} value={u}>{u}</option>)}
            </Select>
          </div>
          <div><Label>Usage Amount</Label><Input type="number" step="0.01" {...register('Usage_Amount')} /></div>
          <div><Label>Fuel Consumed</Label><Input type="number" step="0.01" {...register('Fuel_Consumed')} /></div>
          <div><Label>Start Engine Hours</Label><Input type="number" step="0.01" {...register('Start_Engine_Hours')} /></div>
          <div><Label>End Engine Hours</Label><Input type="number" step="0.01" {...register('End_Engine_Hours')} /></div>
          <div><Label>Material Type</Label><Input {...register('Material_Type')} /></div>
          <div><Label>Load Quantity</Label><Input type="number" {...register('Load_Quantity')} /></div>
          <div className="sm:col-span-2"><Label>Remarks</Label><Input {...register('Remarks')} /></div>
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
