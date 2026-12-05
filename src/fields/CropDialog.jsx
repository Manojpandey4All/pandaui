import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import {
  Dialog, DialogContent, DialogActions, Button, Box, Slider, Stack, Typography, CircularProgress,
} from '@mui/material'

// Crop a source image (data/object URL) to the given pixel rect → JPEG File.
async function getCroppedFile(src, cropPixels) {
  const image = await new Promise((res, rej) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(cropPixels.width)
  canvas.height = Math.round(cropPixels.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(
    image, cropPixels.x, cropPixels.y, cropPixels.width, cropPixels.height,
    0, 0, cropPixels.width, cropPixels.height,
  )
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9))
  return new File([blob], 'upload.jpg', { type: 'image/jpeg' })
}

// ─── CropDialog ───────────────────────────────────────────────────────────────
// Interactive crop + zoom before upload. onCropped(File) receives the result.
// `aspect` is width/height (1 = square logo, 16/6 = wide cover, etc.).
export default function CropDialog({ src, aspect = 1, onCancel, onCropped }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [pixels, setPixels] = useState(null)
  const [busy, setBusy] = useState(false)
  const onComplete = useCallback((_, px) => setPixels(px), [])

  const confirm = async () => {
    if (!pixels) return
    setBusy(true)
    try { onCropped(await getCroppedFile(src, pixels)) }
    finally { setBusy(false) }
  }

  return (
    <Dialog open onClose={busy ? undefined : onCancel} maxWidth="sm" fullWidth>
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ position: 'relative', width: '100%', height: 380, bgcolor: '#111' }}>
          <Cropper
            image={src} crop={crop} zoom={zoom} aspect={aspect}
            onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onComplete}
            objectFit="contain"
          />
        </Box>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', px: 3, py: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Zoom</Typography>
          <Slider min={1} max={3} step={0.05} value={zoom} onChange={(_, v) => setZoom(v)} />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button variant="contained" onClick={confirm} disabled={busy || !pixels}>
          {busy ? <CircularProgress size={20} /> : 'Crop & upload'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
