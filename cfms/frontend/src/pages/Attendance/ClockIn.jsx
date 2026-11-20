import { useRef, useState, useMemo, useEffect, useCallback } from 'react'

import { MapPin, Camera, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { Button } from '@/components/ui/button'

import { Label } from '@/components/ui/label'

import { Select } from '@/components/ui/select'

import { useAuth } from '@/context/AuthContext'

import { useSites } from '@/hooks/useSites'

import { useClockIn, useClockOut } from '@/hooks/useAttendance'

import { useToast } from '@/components/ui/toast'

import { distanceMeters, geolocationErrorMessage } from '@/lib/geo'



export default function ClockIn() {

  const { user } = useAuth()

  const { toast } = useToast()

  const { data: sites } = useSites({ page_size: 100, status: 'Active' })

  const clockInMutation = useClockIn()

  const clockOutMutation = useClockOut()



  const [siteId, setSiteId] = useState('1')

  const [coords, setCoords] = useState(null)

  const [selfie, setSelfie] = useState(null)

  const [result, setResult] = useState(null)

  const [gettingLocation, setGettingLocation] = useState(false)

  const videoRef = useRef(null)

  const streamRef = useRef(null)

  const [cameraOn, setCameraOn] = useState(false)

  const [cameraReady, setCameraReady] = useState(false)



  const selectedSite = useMemo(

    () => sites?.items?.find((s) => String(s.SiteID) === String(siteId)),

    [sites, siteId]

  )



  const allowedRadius = selectedSite?.Site_Radius_Meters || 200



  const distancePreview = useMemo(() => {

    if (!coords || !selectedSite?.Latitude || !selectedSite?.Longitude) return null

    return Math.round(

      distanceMeters(

        coords.lat,

        coords.lng,

        Number(selectedSite.Latitude),

        Number(selectedSite.Longitude)

      )

    )

  }, [coords, selectedSite])



  const withinRange = distancePreview != null && distancePreview <= allowedRadius



  const stopCamera = useCallback(() => {

    if (streamRef.current) {

      streamRef.current.getTracks().forEach((t) => t.stop())

      streamRef.current = null

    }

    if (videoRef.current) {

      videoRef.current.srcObject = null

    }

    setCameraOn(false)

    setCameraReady(false)

  }, [])



  useEffect(() => () => stopCamera(), [stopCamera])



  useEffect(() => {

    if (!cameraOn || !streamRef.current || !videoRef.current) return

    const video = videoRef.current

    video.srcObject = streamRef.current

    const onReady = () => setCameraReady(video.videoWidth > 0 && video.videoHeight > 0)

    video.addEventListener('loadedmetadata', onReady)

    video.play().catch(() => {})

    return () => video.removeEventListener('loadedmetadata', onReady)

  }, [cameraOn])



  const getLocation = () => {

    setGettingLocation(true)

    setResult(null)

    if (!navigator.geolocation) {

      toast({ title: 'Geolocation not supported', description: 'Use Chrome or Edge on a phone/laptop with GPS.', variant: 'destructive' })

      setGettingLocation(false)

      return

    }

    if (!window.isSecureContext && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {

      toast({

        title: 'HTTPS required for GPS',

        description: 'Geolocation only works on https:// sites or localhost. Use the deployed HTTPS site or test on localhost.',

        variant: 'destructive',

      })

      setGettingLocation(false)

      return

    }

    navigator.geolocation.getCurrentPosition(

      (pos) => {

        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy })

        setGettingLocation(false)

      },

      (err) => {

        toast({ title: 'Location error', description: geolocationErrorMessage(err), variant: 'destructive' })

        setGettingLocation(false)

      },

      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }

    )

  }



  const startCamera = async () => {

    try {

      stopCamera()

      setSelfie(null)

      const stream = await navigator.mediaDevices.getUserMedia({

        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },

        audio: false,

      })

      streamRef.current = stream

      setCameraOn(true)

    } catch (err) {

      toast({ title: 'Camera error', description: err.message, variant: 'destructive' })

    }

  }



  const captureSelfie = () => {

    const video = videoRef.current

    if (!video || !cameraReady || video.videoWidth === 0) {

      toast({ title: 'Camera not ready', description: 'Wait for the live preview before capturing.', variant: 'destructive' })

      return

    }

    const canvas = document.createElement('canvas')

    canvas.width = video.videoWidth

    canvas.height = video.videoHeight

    canvas.getContext('2d').drawImage(video, 0, 0)

    setSelfie(canvas.toDataURL('image/jpeg', 0.85))

    stopCamera()

    toast({ title: 'Selfie captured', description: 'Photo ready for clock-in.' })

  }



  const retakeSelfie = () => {

    setSelfie(null)

    startCamera()

  }



  const handleClockIn = async () => {

    if (!coords) { toast({ title: 'Get GPS location first', variant: 'destructive' }); return }

    if (!withinRange) {

      toast({ title: 'Too far from site', description: `You are ${distancePreview}m away (max ${allowedRadius}m).`, variant: 'destructive' })

      return

    }

    try {

      const res = await clockInMutation.mutateAsync({

        employee_number: user?.employee_number,

        site_id: Number(siteId),

        latitude: coords.lat,

        longitude: coords.lng,

        selfie_base64: selfie,

      })

      setResult({ success: true, ...res.data })

      toast({ title: 'Clocked in successfully' })

    } catch (err) {

      const detail = err.response?.data?.detail

      setResult({

        success: false,

        message: detail?.message || err.parsed || 'Not at site',

        distance_meters: detail?.distance_meters,

        allowed_radius_meters: detail?.allowed_radius_meters,

      })

    }

  }



  const handleClockOut = async () => {

    if (!coords) { toast({ title: 'Get GPS location first', variant: 'destructive' }); return }

    try {

      await clockOutMutation.mutateAsync({

        employee_number: user?.employee_number,

        site_id: Number(siteId),

        latitude: coords.lat,

        longitude: coords.lng,

      })

      setResult({ success: true, message: 'Clocked out' })

      toast({ title: 'Clocked out successfully' })

    } catch (err) {

      toast({ title: 'Error', description: err.parsed, variant: 'destructive' })

    }

  }



  return (

    <div className="mx-auto max-w-lg space-y-6">

      <Card className="shadow-sm">

        <CardHeader className="text-center">

          <CardTitle className="flex items-center justify-center gap-2 text-2xl">

            <Clock className="h-8 w-8 text-primary" />

            Site Attendance

          </CardTitle>

          <p className="text-muted-foreground">{user?.name} · {user?.employee_number}</p>

        </CardHeader>

        <CardContent className="space-y-6">

          <div>

            <Label>Select Site</Label>

            <Select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="mt-1">

              {sites?.items?.map((s) => (

                <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>

              ))}

            </Select>

            {selectedSite?.Latitude != null && (

              <p className="mt-2 text-xs text-muted-foreground">

                Site GPS: {Number(selectedSite.Latitude).toFixed(5)}, {Number(selectedSite.Longitude).toFixed(5)}

                {' '}(allowed radius: {allowedRadius}m)

              </p>

            )}

          </div>



          <div className="rounded-lg border bg-muted/30 p-4">

            <div className="mb-3 flex items-center gap-2">

              <MapPin className="h-5 w-5 text-primary" />

              <span className="font-medium">GPS Location</span>

            </div>

            {coords ? (

              <div className="space-y-1 text-sm">

                <p>{coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}</p>

                {coords.accuracy != null && <p className="text-muted-foreground">Accuracy: ±{Math.round(coords.accuracy)}m</p>}

                {distancePreview != null && selectedSite && (

                  <p className={withinRange ? 'text-green-700' : 'text-amber-700'}>

                    Distance to site: {distancePreview}m

                    {!withinRange && ` — you must be within ${allowedRadius}m to clock in`}

                  </p>

                )}

              </div>

            ) : (

              <p className="text-sm text-muted-foreground">Location not acquired — tap button below and allow permission</p>

            )}

            <Button className="mt-3 w-full" variant="outline" onClick={getLocation} disabled={gettingLocation}>

              {gettingLocation && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}

              Get Current Location

            </Button>

          </div>



          <div className="rounded-lg border bg-muted/30 p-4">

            <div className="mb-3 flex items-center gap-2">

              <Camera className="h-5 w-5 text-primary" />

              <span className="font-medium">Selfie Verification</span>

            </div>

            {cameraOn && (

              <div className="relative mb-3 overflow-hidden rounded-lg bg-black">

                <video

                  ref={videoRef}

                  className="aspect-[4/3] w-full object-cover"

                  playsInline

                  muted

                  autoPlay

                />

                {!cameraReady && (

                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm text-white">

                    Starting camera…

                  </div>

                )}

              </div>

            )}

            {selfie && (

              <div className="mb-3">

                <img src={selfie} alt="Captured selfie" className="aspect-[4/3] w-full rounded-lg object-cover" />

                <p className="mt-1 text-center text-xs text-green-700">Selfie captured — ready for clock-in</p>

              </div>

            )}

            <div className="flex gap-2">

              {!cameraOn && !selfie && (

                <Button className="flex-1" variant="outline" onClick={startCamera}>Open Camera</Button>

              )}

              {cameraOn && (

                <Button className="flex-1" variant="outline" onClick={captureSelfie} disabled={!cameraReady}>

                  Capture Selfie

                </Button>

              )}

              {selfie && !cameraOn && (

                <Button className="flex-1" variant="outline" onClick={retakeSelfie}>Retake Photo</Button>

              )}

            </div>

          </div>



          <div className="grid grid-cols-2 gap-4">

            <Button

              size="lg"

              className="h-16 text-lg"

              onClick={handleClockIn}

              disabled={clockInMutation.isPending || !coords || !withinRange}

            >

              {clockInMutation.isPending ? <Loader2 className="animate-spin" /> : 'Clock In'}

            </Button>

            <Button

              size="lg"

              variant="outline"

              className="h-16 text-lg"

              onClick={handleClockOut}

              disabled={clockOutMutation.isPending || !coords}

            >

              Clock Out

            </Button>

          </div>



          {result && (

            <div className={`rounded-lg p-4 text-center ${result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>

              {result.success ? (

                <CheckCircle className="mx-auto mb-2 h-10 w-10" />

              ) : (

                <XCircle className="mx-auto mb-2 h-10 w-10" />

              )}

              <p className="font-semibold">{result.success ? 'Success!' : result.message}</p>

              {result.distance_meters != null && (

                <p className="text-sm">Distance: {result.distance_meters}m (allowed: {result.allowed_radius_meters}m)</p>

              )}

            </div>

          )}

        </CardContent>

      </Card>

    </div>

  )

}

