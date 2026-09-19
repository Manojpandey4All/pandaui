import { useState } from 'react'
import { Box, Typography, Button, IconButton, CircularProgress, Stack } from '@mui/material'
import { CloudUpload, Delete } from '@mui/icons-material'
import { useToast } from '../components/Toast.jsx'
import { useImageUploader } from '../context/ModelKitProvider.jsx'

// Standalone image uploader that returns a full URL. Unlike ImageField, it does
// NOT require the record to be saved first — the upload endpoint stores the file
// on its own and returns a URL we drop straight into the value. Backed by
// `uploadImage` on <ModelKitProvider>.
export default function ImageUploadField({ col, value, onChange, label, disabled, height = 160 }) {
  const toast = useToast()
  const uploadImage = useImageUploader()
  const [busy, setBusy] = useState(false)

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const fd = new FormData()
      // Field name is configurable per column because it has to match whatever
      // the upload endpoint expects (multer's `photo`, `file`, `image`, …).
      fd.append(col?.uploadField ?? 'photo', file)
      const res = await uploadImage(fd, col)
      const url = res?.data?.url || res?.url || (typeof res === 'string' ? res : null)
      if (!url) throw new Error('Upload failed')
      onChange(url)
      toast.success('Image uploaded')
    } catch (err) { toast.error(err) } finally { setBusy(false) }
  }

  return (
    <Box>
      {label && (
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>{label}</Typography>
      )}
      {value ? (
        <Box sx={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
          <Box component="img" src={value} alt=""
            sx={{ maxWidth: '100%', maxHeight: height, borderRadius: 1.5, display: 'block', objectFit: 'cover', border: '1px solid', borderColor: 'divider' }} />
          {!disabled && (
            <IconButton size="small" onClick={() => onChange('')}
              sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'rgba(0,0,0,0.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.75)' } }}>
              <Delete fontSize="small" />
            </IconButton>
          )}
        </Box>
      ) : (
        <Button
          component="label" variant="outlined" startIcon={busy ? <CircularProgress size={16} /> : <CloudUpload />}
          disabled={disabled || busy}
          sx={{ textTransform: 'none' }}
        >
          {busy ? 'Uploading…' : 'Upload image'}
          <input hidden type="file" accept="image/*" onChange={pick} disabled={disabled} />
        </Button>
      )}
      {value && !disabled && (
        <Stack direction="row" sx={{ mt: 0.5 }}>
          <Button component="label" size="small" sx={{ textTransform: 'none' }} disabled={busy}>
            Replace
            <input hidden type="file" accept="image/*" onChange={pick} disabled={disabled} />
          </Button>
        </Stack>
      )}
    </Box>
  )
}
