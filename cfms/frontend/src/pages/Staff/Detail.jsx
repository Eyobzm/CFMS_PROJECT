import { useParams } from 'react-router-dom'
import { useRef, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import StatusBadge from '@/components/shared/StatusBadge'
import DataTable from '@/components/shared/DataTable'
import { useStaffById, useUploadStaffPhoto } from '@/hooks/useStaff'
import { useActivityLogs } from '@/hooks/useActivityLog'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDate } from '@/lib/utils'
import { staffPhotoUrl } from '@/lib/geo'
import { Skeleton } from '@/components/ui/skeleton'

export default function StaffDetail() {
  const { id } = useParams()
  const { user, refreshUser } = useAuth()
  const { toast } = useToast()
  const fileRef = useRef(null)
  const [imgError, setImgError] = useState(false)
  const { data: staff, isLoading } = useStaffById(id)
  const uploadPhoto = useUploadStaffPhoto()
  const { data: activities } = useActivityLogs({ operator_id: id, page_size: 50 })

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadPhoto.mutateAsync({ id: Number(id), file })
      if (String(user?.id) === String(id)) await refreshUser()
      setImgError(false)
      toast({ title: 'Profile photo updated' })
    } catch (err) {
      toast({ title: 'Upload failed', description: err.parsed || 'Could not upload photo', variant: 'destructive' })
    } finally {
      e.target.value = ''
    }
  }

  if (isLoading) return <Skeleton className="h-96" />
  if (!staff) return <p>Staff not found</p>

  const photoUrl = staffPhotoUrl(staff.Profile_Photo_Path)

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            {photoUrl && !imgError ? (
              <img
                src={photoUrl}
                alt={`${staff.First_Name} ${staff.Last_Name}`}
                className="h-20 w-20 rounded-full border object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white">
                {staff.First_Name?.charAt(0)}
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs"
              onClick={() => fileRef.current?.click()}
              disabled={uploadPhoto.isPending}
            >
              {uploadPhoto.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="mr-1 h-3 w-3" />}
              Photo
            </Button>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{staff.First_Name} {staff.Last_Name}</h1>
            <p className="text-muted-foreground">{staff.Employee_Number} · {staff.Role.replace(/_/g, ' ')}</p>
          </div>
        </div>
        <StatusBadge status={staff.Status} />
      </div>

      <Card className="shadow-sm">
        <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
          <div><p className="text-sm text-muted-foreground">Department</p><p>{staff.Department || '-'}</p></div>
          <div><p className="text-sm text-muted-foreground">Phone</p><p>{staff.Phone || '-'}</p></div>
          <div><p className="text-sm text-muted-foreground">Per Diem</p><p>{formatCurrency(staff.Daily_PerDiem_Rate)}</p></div>
          <div><p className="text-sm text-muted-foreground">Hire Date</p><p>{formatDate(staff.Hire_Date)}</p></div>
          <div><p className="text-sm text-muted-foreground">Email</p><p>{staff.Email || '-'}</p></div>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Certifications</h2>
        <DataTable
          columns={[
            { accessorKey: 'Certification_Type', header: 'Type' },
            { accessorKey: 'Certification_Number', header: 'Number' },
            { accessorKey: 'Expiry_Date', header: 'Expiry', cell: ({ getValue }) => formatDate(getValue()) },
            { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
          ]}
          data={staff.certifications || []}
        />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Attendance / Activity History</h2>
        <DataTable
          columns={[
            { accessorKey: 'Transaction_Number', header: 'Txn' },
            { id: 'site', header: 'Site', accessorFn: (r) => r.site?.Site_Name },
            { accessorKey: 'Activity_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
            { accessorKey: 'Location_Valid', header: 'GPS Valid', cell: ({ getValue }) => <StatusBadge status={getValue() ? 'Valid' : 'Rejected'} /> },
          ]}
          data={activities?.items || []}
        />
      </div>
    </div>
  )
}
