import { useState, useEffect } from 'react'
import {
  TextField, Checkbox, FormControlLabel, FormControl, InputLabel, Select, MenuItem,
  FormHelperText, Box, Stack, Avatar, Typography, CircularProgress,
} from '@mui/material'
import PhotoCamera from '@mui/icons-material/PhotoCamera'
import Close from '@mui/icons-material/Close'
import { useToast } from '../components/Toast.jsx'
import { useLookupSource } from '../context/ModelKitProvider.jsx'
import { getFieldComponent } from './registry.js'
import CollectionField from './CollectionField.jsx'
import ImageUploadField from './ImageUploadField.jsx'
import CropDialog from './CropDialog.jsx'

const INPUT_TYPE = { email: 'email', number: 'number', date: 'date', datetime: 'datetime-local' }
const SHRINK_LABEL_TYPES = new Set(['date', 'datetime'])

// ── Image upload field ────────────────────────────────────────────────────────
// col.upload(file, recordId) => Promise<url>. Uploads persist immediately (record
// must exist first), then the returned URL updates the preview + value.
// col.imageVariant: 'avatar' (default, rounded thumb + camera badge) | 'cover'
// (wide banner). Clicking the image opens the file picker — no separate button.
function ImageField({ col, value, label, disabled, recordId, onChange }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [cropSrc, setCropSrc] = useState(null)   // object URL awaiting crop
  const variant = col.imageVariant || 'avatar'
  // Crop aspect: square logo by default, wide for covers; overridable per column.
  const aspect = col.aspect ?? (variant === 'cover' ? 16 / 6 : 1)

  const pick = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!recordId) { toast.error('Save the record first, then upload a photo.'); return }
    if (!col.upload) { toast.error('No upload handler configured.'); return }
    setCropSrc(URL.createObjectURL(file))   // open the crop dialog
  }

  const upload = async (file) => {
    setCropSrc(null)
    setBusy(true)
    try {
      const url = await col.upload(file, recordId)
      onChange(col.field, url)
      toast.success('Photo uploaded')
    } catch (err) { toast.error(err) } finally { setBusy(false) }
  }

  const input = <input hidden type="file" accept="image/*" disabled={disabled} onChange={pick} />
  const cropper = cropSrc && (
    <CropDialog src={cropSrc} aspect={aspect} onCancel={() => setCropSrc(null)} onCropped={upload} />
  )

  if (variant === 'cover') {
    return (
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{label}</Typography>
        <Box component="label" sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', aspectRatio: '16 / 6',
          borderRadius: 2, border: '1px dashed', borderColor: 'divider', overflow: 'hidden', position: 'relative',
          bgcolor: 'action.hover', cursor: disabled ? 'default' : 'pointer',
          backgroundImage: value ? `url(${value})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center',
          transition: 'border-color .15s', '&:hover': { borderColor: disabled ? 'divider' : 'primary.main' },
        }}>
          {busy ? <CircularProgress size={22} />
            : !value && (
              <Stack alignItems="center" spacing={0.5} sx={{ color: 'text.disabled' }}>
                <PhotoCamera /><Typography variant="caption">Upload cover</Typography>
              </Stack>
            )}
          {input}
        </Box>
        {cropper}
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>{label}</Typography>
      <Box component="label" sx={{ display: 'inline-flex', position: 'relative', cursor: disabled ? 'default' : 'pointer' }}>
        <Avatar src={value || undefined} variant="rounded"
          sx={{ width: 96, height: 96, bgcolor: 'action.hover', color: 'text.disabled', border: '1px solid', borderColor: 'divider' }} />
        {!disabled && (
          <Box sx={{
            position: 'absolute', right: -6, bottom: -6, width: 30, height: 30, borderRadius: '50%',
            bgcolor: 'primary.main', color: '#1E1E1E', display: 'grid', placeItems: 'center', border: '2px solid #fff',
          }}>
            {busy ? <CircularProgress size={14} /> : <PhotoCamera sx={{ fontSize: 16 }} />}
          </Box>
        )}
        {input}
      </Box>
      {cropper}
    </Box>
  )
}

// ── Gallery field ─────────────────────────────────────────────────────────────
// Multi-image companion to ImageField. Value is the record's gallery array
// ([{ id, imageUrl }]); uploads and deletes persist immediately (record must
// exist first) and the local list is updated in place — no page reload.
//   col.upload(file, recordId)  => Promise<{ id, url }>
//   col.onDelete(imageId, recordId) => Promise
function GalleryField({ col, value, label, disabled, recordId, onChange }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const images = Array.isArray(value) ? value : []

  const pick = async (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    if (!recordId) { toast.error('Save the record first, then add photos.'); return }
    if (!col.upload) { toast.error('No upload handler configured.'); return }
    setBusy(true)
    const added = []
    let failed = 0
    for (const file of files) {
      try {
        const res = await col.upload(file, recordId)
        added.push({ id: res?.id ?? `tmp-${added.length}-${Date.now()}`, imageUrl: res?.url ?? res })
      } catch { failed += 1 }
    }
    setBusy(false)
    if (added.length) onChange(col.field, [...images, ...added])
    if (failed) toast.error(`${added.length} of ${files.length} uploaded, ${failed} failed`)
    else toast.success(files.length > 1 ? `${added.length} photos uploaded` : 'Photo uploaded')
  }

  const remove = async (img) => {
    if (!col.onDelete) return
    try {
      await col.onDelete(img.id, recordId)
      onChange(col.field, images.filter((i) => i.id !== img.id))
      toast.success('Photo removed')
    } catch (err) { toast.error(err) }
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Typography variant="caption" color="text.secondary">{label} ({images.length})</Typography>
        {!disabled && (
          <Box component="label" sx={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'primary.main' }}>
            {busy ? <CircularProgress size={14} /> : <PhotoCamera sx={{ fontSize: 18 }} />}
            <Typography variant="caption" fontWeight={600}>Add photos</Typography>
            <input hidden type="file" accept="image/*" multiple disabled={busy} onChange={pick} />
          </Box>
        )}
      </Stack>
      {images.length === 0 && (
        <Typography variant="caption" color="text.disabled">
          No photos yet — you can select several at once.
        </Typography>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 1 }}>
        {images.map((img) => (
          <Box key={img.id} sx={{
            position: 'relative', pt: '100%', borderRadius: 1.5, overflow: 'hidden',
            border: '1px solid', borderColor: 'divider',
            backgroundImage: `url(${img.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center',
          }}>
            {!disabled && (
              <Box component="button" type="button" onClick={() => remove(img)} aria-label="Remove photo" sx={{
                position: 'absolute', top: 3, right: 3, width: 22, height: 22, borderRadius: '50%',
                border: 0, cursor: 'pointer', display: 'grid', placeItems: 'center',
                bgcolor: 'rgba(0,0,0,0.55)', color: '#fff', '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
              }}>
                <Close sx={{ fontSize: 14 }} />
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

// ── Time field ────────────────────────────────────────────────────────────────
// The DB stores 12-hour strings ("9:00 AM") because that's what the booking-slot
// generator parses, but the native picker speaks 24-hour "HH:MM". Convert at this
// boundary so the model and the API keep the single 12-hour format.
const to24 = (v) => {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(v ?? '').trim())
  if (!m) return ''
  let h = Number(m[1])
  const period = m[3].toUpperCase()
  if (period === 'PM' && h !== 12) h += 12
  if (period === 'AM' && h === 12) h = 0
  return `${String(h).padStart(2, '0')}:${m[2]}`
}
const to12 = (v) => {
  const m = /^(\d{2}):(\d{2})$/.exec(String(v ?? '').trim())
  if (!m) return ''
  const h = Number(m[1])
  const period = h < 12 ? 'AM' : 'PM'
  const display = h === 0 ? 12 : h > 12 ? h - 12 : h
  return `${display}:${m[2]} ${period}`
}

// ── Lookup select ─────────────────────────────────────────────────────────────
// A select whose options come from the Lookup tables rather than a hardcoded
// array (CLAUDE.md red line #7). Declare it as:
//   { field: 'businessType', type: 'lookup', lookupKey: 'BusinessType' }
// By default the lookup's `value` is both stored and shown. Set `useCode: true`
// to store the lookup's `code` instead and show `value` as the label — for
// combos whose stored form is a machine value (e.g. PricingUnit: night/"Per night").
// Values are cached per key for the session — the list is small and changes rarely.
const lookupCache = new Map()
function LookupField({ col, value, onChange, onBlur, label, disabled, error }) {
  const toast = useToast()
  const getLookupValues = useLookupSource()
  const key = col.lookupKey
  const cacheKey = `${key}:${col.useCode ? 'code' : 'value'}`
  const [options, setOptions] = useState(() => lookupCache.get(cacheKey) ?? null)

  useEffect(() => {
    if (!key || lookupCache.has(cacheKey)) return
    let alive = true
    Promise.resolve(getLookupValues(key, { limit: 200 }))
      .then((r) => {
        const list = (r?.data ?? r ?? [])
          .map((i) => ({ value: col.useCode ? i.code : i.value, label: i.value }))
          // A code-backed combo entry with no code can't be stored — skip it
          // rather than submitting an empty value.
          .filter((o) => o.value != null && o.value !== '')
        lookupCache.set(cacheKey, list)
        if (alive) setOptions(list)
      })
      .catch((e) => { if (alive) { setOptions([]); toast.error(e) } })
    return () => { alive = false }
  }, [cacheKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const loading = options === null
  // Keep a value that isn't in the list selectable, so legacy free-text types
  // (e.g. "Veterinary" from an old import) aren't silently wiped on save. The
  // option's own label is always just the raw value — never mutated once the
  // list loads — so the displayed text doesn't change/grow under the user;
  // the "not in list" hint lives in the helper text instead.
  const list = options ?? []
  const notInList = value && !list.some((o) => o.value === value)
  const extra = notInList ? [{ value, label: value }] : []

  return (
    <FormControl size="small" fullWidth error={!!error} disabled={disabled || loading}>
      <InputLabel>{label}</InputLabel>
      <Select value={value ?? ''} label={label}
        onChange={(e) => onChange(col.field, e.target.value)} onBlur={() => onBlur?.(col.field)}>
        {[...extra, ...list].map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
      </Select>
      <FormHelperText>
        {error ?? (loading ? 'Loading…' : notInList ? 'Not in the current list — kept as-is' : ' ')}
      </FormHelperText>
    </FormControl>
  )
}

// ── Multi-select lookup ───────────────────────────────────────────────────────
// Same source as LookupField but the value is an array. Declared as:
//   { field: 'events', type: 'multilookup', lookupKey: 'AlertEvent', useCode: true }
// Renders checkboxes with the lookup's `value` as the label; stores `code` when
// `useCode` is set (the machine value the backend matches on).
function MultiLookupField({ col, value, onChange, label, disabled, error }) {
  const toast = useToast()
  const getLookupValues = useLookupSource()
  const key = col.lookupKey
  const cacheKey = `${key}:${col.useCode ? 'code' : 'value'}`
  const [options, setOptions] = useState(() => lookupCache.get(cacheKey) ?? null)

  useEffect(() => {
    if (!key || lookupCache.has(cacheKey)) return
    let alive = true
    Promise.resolve(getLookupValues(key, { limit: 200 }))
      .then((r) => {
        const list = (r?.data ?? r ?? [])
          .map((i) => ({ value: col.useCode ? i.code : i.value, label: i.value }))
          .filter((o) => o.value != null && o.value !== '')
        lookupCache.set(cacheKey, list)
        if (alive) setOptions(list)
      })
      .catch((e) => { if (alive) { setOptions([]); toast.error(e) } })
    return () => { alive = false }
  }, [cacheKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const selected = Array.isArray(value) ? value : []
  const list = options ?? []
  const toggle = (v) => {
    onChange(col.field, selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v])
  }

  return (
    <FormControl component="fieldset" error={!!error} disabled={disabled} sx={{ width: '100%' }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>{label}</Typography>
      {options === null && <Typography variant="caption" color="text.disabled">Loading…</Typography>}
      {options !== null && list.length === 0 && (
        <Typography variant="caption" color="text.disabled">
          No options configured — add values under Lookups → {key}.
        </Typography>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}>
        {list.map((opt) => (
          <FormControlLabel
            key={opt.value}
            label={opt.label}
            control={<Checkbox size="small" checked={selected.includes(opt.value)} disabled={disabled}
              onChange={() => toggle(opt.value)} />}
          />
        ))}
      </Box>
      <FormHelperText>{error ?? (col.helperText ?? ' ')}</FormHelperText>
    </FormControl>
  )
}

// ── Live preview ──────────────────────────────────────────────────────────────
// Renders whatever the sibling fields currently hold, via a server round-trip so
// the preview uses the same rendering code as a real send. Declared as:
//   { field: '__preview__', type: 'preview', preview: (values) => Promise<{subject, html}> }
function PreviewField({ col, values, label }) {
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  const run = async () => {
    setBusy(true); setErr(null)
    try { setResult(await col.preview(values)) }
    catch (e) { setErr(e?.message ?? 'Preview failed') }
    finally { setBusy(false) }
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="caption" color="text.secondary">{label}</Typography>
        <Box component="button" type="button" onClick={run} disabled={busy} sx={{
          border: 0, background: 'none', cursor: 'pointer', p: 0,
          color: 'primary.main', font: 'inherit', fontSize: 12, fontWeight: 600,
        }}>
          {busy ? 'Rendering…' : result ? 'Refresh' : 'Show preview'}
        </Box>
      </Stack>
      {err && <Typography variant="caption" color="error">{err}</Typography>}
      {result && (
        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
          <Box sx={{ px: 2, py: 1, bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" color="text.secondary">Subject</Typography>
            <Typography variant="body2" fontWeight={600}>{result.subject}</Typography>
          </Box>
          {/* Admin-authored HTML, rendered so the format can be checked before
              it goes to a real inbox. Same trust level as the rest of the panel. */}
          <Box sx={{ p: 2, bgcolor: '#fff', color: '#000', overflowX: 'auto' }}
            dangerouslySetInnerHTML={{ __html: result.html }} />
        </Box>
      )}
      {!result && !busy && !err && (
        <Typography variant="caption" color="text.disabled">
          Renders the subject and body above against sample data — nothing is sent.
        </Typography>
      )}
    </Box>
  )
}

const RENDERERS = {
  time: (col, value, onChange, onBlur, label, disabled, error) => (
    <TextField
      size="small" fullWidth label={label} type="time"
      value={to24(value)}
      disabled={disabled}
      InputLabelProps={{ shrink: true }}
      onChange={(e) => onChange(col.field, to12(e.target.value))}
      onBlur={() => onBlur?.(col.field)}
      error={!!error}
      helperText={error ?? ' '}
    />
  ),
  boolean: (col, value, onChange, onBlur, label, disabled) => (
    <FormControlLabel
      label={label}
      control={<Checkbox checked={!!value} disabled={disabled}
        onChange={(e) => onChange(col.field, e.target.checked)} onBlur={() => onBlur?.(col.field)} />}
    />
  ),
  select: (col, value, onChange, onBlur, label, disabled, error) => (
    <FormControl size="small" fullWidth error={!!error} disabled={disabled}>
      <InputLabel>{label}</InputLabel>
      <Select value={value ?? ''} label={label}
        onChange={(e) => onChange(col.field, e.target.value)} onBlur={() => onBlur?.(col.field)}>
        {(col.options ?? []).map((opt) => <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>)}
      </Select>
      <FormHelperText>{error ?? ' '}</FormHelperText>
    </FormControl>
  ),
}

const renderTextField = (col, value, onChange, onBlur, label, disabled, error) => (
  <TextField
    size="small" fullWidth label={label}
    type={INPUT_TYPE[col.type] ?? 'text'}
    value={value ?? ''}
    disabled={disabled}
    multiline={col.type === 'textarea'}
    rows={col.type === 'textarea' ? (col.rows ?? 3) : undefined}
    inputProps={col.type === 'number' ? { step: col.step ?? 'any' } : undefined}
    InputLabelProps={SHRINK_LABEL_TYPES.has(col.type) ? { shrink: true } : undefined}
    onChange={(e) => onChange(col.field, e.target.value)}
    onBlur={() => onBlur?.(col.field)}
    error={!!error}
    helperText={error ?? ' '}
  />
)

export default function FormField({ col, value, values, onChange, onBlur, error, recordId, readOnly }) {
  const label = col.formLabel ?? col.headerName ?? col.field
  const disabled = !!col.readOnly || !!readOnly

  // App-registered types are checked first, so an app can add new types
  // (offdays, blocks, richtext, …) and override a built-in with the same call.
  // Every prop the built-ins use is passed, so a custom field takes only what
  // it needs.
  const Custom = getFieldComponent(col.type)
  if (Custom) {
    return (
      <Custom
        col={col} value={value} values={values} onChange={onChange} onBlur={onBlur}
        label={label} disabled={disabled} readOnly={disabled} error={error} recordId={recordId}
      />
    )
  }

  if (col.type === 'image') {
    return <ImageField col={col} value={value} label={label} disabled={disabled} recordId={recordId} onChange={onChange} />
  }
  if (col.type === 'lookup') {
    return <LookupField col={col} value={value} onChange={onChange} onBlur={onBlur} label={label} disabled={disabled} error={error} />
  }
  if (col.type === 'multilookup') {
    return <MultiLookupField col={col} value={value} onChange={onChange} label={label} disabled={disabled} error={error} />
  }
  if (col.type === 'preview') {
    return <PreviewField col={col} values={values} label={label} />
  }
  if (col.type === 'gallery') {
    return <GalleryField col={col} value={value} label={label} disabled={disabled} recordId={recordId} onChange={onChange} />
  }
  if (col.type === 'collection') {
    return <CollectionField col={col} value={value} recordId={recordId} readOnly={disabled} />
  }
  if (col.type === 'imageUpload') {
    return <ImageUploadField col={col} value={value} onChange={(v) => onChange(col.field, v)} label={label} disabled={disabled} />
  }
  const render = RENDERERS[col.type] ?? renderTextField
  return render(col, value, onChange, onBlur, label, disabled, error)
}
