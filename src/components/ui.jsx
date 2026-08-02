import {
  Box, Typography, Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Button, Stack,
} from '@mui/material'

// ── Page header ──────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <Stack direction="row" alignItems="flex-start" justifyContent="space-between" sx={{ mb: 3 }}>
      <Box>
        <Typography variant="h5">{title}</Typography>
        {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
      </Box>
      {action}
    </Stack>
  )
}

// ── Loading / empty ──────────────────────────────────────────────────────────
export function Loading({ label = 'Loading…' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 8 }}>
      <CircularProgress />
      <Typography variant="body2" color="text.secondary">{label}</Typography>
    </Box>
  )
}

export function EmptyState({ message = 'Nothing here yet.' }) {
  return (
    <Box sx={{ py: 8, textAlign: 'center' }}>
      <Typography variant="body2" color="text.secondary">{message}</Typography>
    </Box>
  )
}

// ── Status chip — maps common statuses to colors ─────────────────────────────
const STATUS_COLORS = {
  active: 'success', approved: 'success', confirmed: 'success', completed: 'success',
  paid: 'success', settled: 'success', resolved: 'success', open: 'info',
  pending: 'warning', processing: 'warning', in_progress: 'warning', pending_service: 'warning',
  cancelled: 'error', rejected: 'error', failed: 'error', blocked: 'error', refunded: 'default',
  closed: 'default', inactive: 'default',
}
export function StatusChip({ value, size = 'small' }) {
  if (value == null || value === '') return <Chip label="—" size={size} />
  const key = String(value).toLowerCase()
  return <Chip label={String(value).replace(/_/g, ' ')} size={size} color={STATUS_COLORS[key] || 'default'}
    variant={STATUS_COLORS[key] ? 'filled' : 'outlined'} sx={{ textTransform: 'capitalize' }} />
}

// ── Confirm dialog ───────────────────────────────────────────────────────────
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, onConfirm, onClose, loading }) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent><DialogContentText>{message}</DialogContentText></DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button onClick={onConfirm} disabled={loading} variant="contained" color={danger ? 'error' : 'primary'}>
          {loading ? <CircularProgress size={20} /> : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

// Formatters live in utils/format.js (pure JS, imported by UiModel too) and
// are re-exported here so pages can pull everything UI-ish from one place.
export { configureFormats, money, dateTime, dateOnly } from '../utils/format.js'
