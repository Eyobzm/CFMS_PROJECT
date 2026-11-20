import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCreateSite, useUpdateSite } from '@/hooks/useSites'
import { useStaff } from '@/hooks/useStaff'
import { useToast } from '@/components/ui/toast'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'

const schema = z.object({
  Site_Code: z.string().min(1),
  Site_Name: z.string().min(1),
  Client_Name: z.string().optional(),
  Location: z.string().optional(),
  Site_Manager_StaffID: z.coerce.number().optional().nullable(),
  Site_Status: z.string().default('Planning'),
  Latitude: z.coerce.number().optional().nullable(),
  Longitude: z.coerce.number().optional().nullable(),
  Site_Radius_Meters: z.coerce.number().default(200),
  Contract_Value: z.coerce.number().optional(),
  Budget_Amount: z.coerce.number().optional(),
  Description: z.string().optional(),
})

export default function SiteForm({ open, onOpenChange, item }) {
  const { toast } = useToast()
  const createMutation = useCreateSite()
  const updateMutation = useUpdateSite()
  const { data: staff } = useStaff({ page_size: 100, role: 'Site_Manager' })
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (open) reset(item || { Site_Code: '', Site_Name: '', Site_Status: 'Planning', Site_Radius_Meters: 200 })
  }, [open, item, reset])

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, Site_Manager_StaffID: data.Site_Manager_StaffID || null }
      if (item) { await updateMutation.mutateAsync({ id: item.SiteID, data: payload }); toast({ title: 'Site updated' }) }
      else { await createMutation.mutateAsync(payload); toast({ title: 'Site created' }) }
      onOpenChange(false)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        <DialogHeader><DialogTitle>{item ? 'Edit Site' : 'Add Site'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <div><Label>Site Code</Label><Input {...register('Site_Code')} />{errors.Site_Code && <p className="text-sm text-red-500">{errors.Site_Code.message}</p>}</div>
          <div><Label>Site Name</Label><Input {...register('Site_Name')} /></div>
          <div><Label>Client</Label><Input {...register('Client_Name')} /></div>
          <div><Label>Location</Label><Input {...register('Location')} /></div>
          <div>
            <Label>Manager</Label>
            <Select {...register('Site_Manager_StaffID')}><option value="">-</option>
              {staff?.items?.map((s) => <option key={s.StaffID} value={s.StaffID}>{s.First_Name} {s.Last_Name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select {...register('Site_Status')}>
              {['Planning', 'Active', 'On_Hold', 'Completed', 'Cancelled'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </Select>
          </div>
          <div><Label>Latitude</Label><Input type="number" step="any" {...register('Latitude')} /></div>
          <div><Label>Longitude</Label><Input type="number" step="any" {...register('Longitude')} /></div>
          <div><Label>Radius (meters)</Label><Input type="number" {...register('Site_Radius_Meters')} /></div>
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
