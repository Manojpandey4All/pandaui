import {
  Box, Typography, Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Button, Stack,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import InboxOutlined from '@mui/icons-material/InboxOutlined'

export function PageHeader({ title, subtitle, action }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', gap: 2, mb: 2.5 }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>{subtitle}</Typography>
        )}
      </Box>
      {action}
    </Stack>
  )
}

export function Loading({ label = 'Loading…' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 10 }}>
      <CircularProgress size={26} thickness={4} />
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{label}</Typography>
    </Box>
  )
}

export function EmptyState({ message = 'Nothing here yet.', hint }) {
  return (
    <Stack spacing={1} sx={{ alignItems: 'center', justifyContent: 'center', py: 6, px: 3, textAlign: 'center' }}>
      <Box
        sx={(t) => ({
          width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center',
          bgcolor: alpha(t.palette.text.primary, 0.05), color: 'text.disabled',
        })}
      >
        <InboxOutlined fontSize="small" />
      </Box>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{message}</Typography>
      {hint && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{hint}</Typography>}
    </Stack>
  )
}

const STATUS_COLORS = {
  active: 'success', approved: 'success', confirmed: 'success', completed: 'success',
  paid: 'success', settled: 'success', resolved: 'success', open: 'info',
  pending: 'warning', processing: 'warning', in_progress: 'warning', pending_service: 'warning',
  cancelled: 'error', rejected: 'error', failed: 'error', blocked: 'error', refunded: 'default',
  closed: 'default', inactive: 'default',
}

// Tonal rather than filled — a wall of saturated chips is the fastest way to
// make a dense grid look loud.
export function StatusChip({ value, size = 'small' }) {
  if (value == null || value === '') return <Typography variant="body2" sx={{ color: 'text.disabled' }}>—</Typography>
  const key = String(value).toLowerCase()
  const color = STATUS_COLORS[key] || 'default'
  return (
    <Chip
      size={size}
      label={String(value).replace(/_/g, ' ')}
      sx={(t) => {
        const main = color === 'default' ? t.palette.text.secondary : t.palette[color].main
        return {
          textTransform: 'capitalize',
          fontWeight: 600,
          border: '1px solid',
          borderColor: alpha(main, 0.22),
          bgcolor: alpha(main, 0.1),
          color: t.palette.mode === 'dark' ? main : alpha(main, 0.95),
          '& .MuiChip-label': { px: 1 },
        }
      }}
    />
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, onConfirm, onClose, loading }) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3, p: 0.5 } } }}>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ fontSize: 14 }}>{message}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} disabled={loading} color="inherit">Cancel</Button>
        <Button onClick={onConfirm} disabled={loading} variant="contained" color={danger ? 'error' : 'primary'}
          sx={{ minWidth: 96 }}>
          {loading ? <CircularProgress size={18} color="inherit" /> : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export { configureFormats, money, dateTime, dateOnly } from '../utils/format.js'
