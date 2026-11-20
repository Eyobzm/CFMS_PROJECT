import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { useCreateMaintenance, useUpdateMaintenance } from '@/hooks/useMaintenance'
import { useEquipment } from '@/hooks/useEquipment'
import { useStaff } from '@/hooks/useStaff'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  Schedule_Number: z.string().min(1),
  EquipmentID: z.coerce.number().min(1),
  Maintenance_Type: z.string().min(1),
  Service_Type: z.string().optional(),
  Priority: z.string().default('Medium'),
  Status: z.string().default('Scheduled'),
  Scheduled_Date: z.string().min(1),
  Assigned_To_StaffID: z.coerce.number().optional().nullable(),
  Estimated_Cost: z.coerce.number().optional(),
})

export default function MaintenanceForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateMaintenance()
  const updateMutation = useUpdateMaintenance()
  const { data: equipment } = useEquipment({ page_size: 100 })
  const { data: staff } = useStaff({ page_size: 100, role: 'Mechanic' })
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item || {
      Schedule_Number: `MNT-${Date.now()}`, Maintenance_Type: 'Preventive', Priority: 'Medium', Status: 'Scheduled',
    })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, Assigned_To_StaffID: data.Assigned_To_StaffID || null }
      if (item) { await updateMutation.mutateAsync({ id: item.ScheduleID, data: payload }); toast({ title: 'Updated' }) }
      else { await createMutation.mutateAsync(payload); toast({ title: 'Scheduled' }) }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{item ? 'Edit' : 'Schedule'} Maintenance</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div><Label>Schedule Number</Label><Input {...register('Schedule_Number')} /></div>
          <div>
            <Label>Equipment</Label>
            <Select {...register('EquipmentID')}>
              <option value="">Select...</option>
              {equipment?.items?.map((e) => <option key={e.EquipmentID} value={e.EquipmentID}>{e.Equipment_Code} - {e.Make} {e.Model}</option>)}
            </Select>
            {errors.EquipmentID && <p className="text-sm text-red-500">{errors.EquipmentID.message}</p>}
          </div>
          <div>
            <Label>Type</Label>
            <Select {...register('Maintenance_Type')}>
              {['Preventive', 'Predictive', 'Corrective', 'Emergency', 'Inspection'].map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <div><Label>Service Type</Label><Input {...register('Service_Type')} /></div>
          <div>
            <Label>Priority</Label>
            <Select {...register('Priority')}>
              {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
          </div>
          <div><Label>Scheduled Date</Label><Input type="date" {...register('Scheduled_Date')} /></div>
          <div>
            <Label>Assigned Mechanic</Label>
            <Select {...register('Assigned_To_StaffID')}>
              <option value="">-</option>
              {staff?.items?.map((s) => <option key={s.StaffID} value={s.StaffID}>{s.First_Name} {s.Last_Name}</option>)}
            </Select>
          </div>
          <div><Label>Estimated Cost</Label><Input type="number" {...register('Estimated_Cost')} /></div>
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
