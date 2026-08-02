import { useState, useEffect } from 'react'
import { useFormik } from 'formik'
import {
  Box, Grid, Card, CardContent, Typography, Button, IconButton, Stack, Avatar,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress,
} from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import ModelForm from '../components/ModelForm.jsx'
import { useToast } from '../components/Toast.jsx'

// ─── CollectionField ──────────────────────────────────────────────────────────
// Renders a related child collection (e.g. a user's pets) as cards inside the
// parent form, with add/edit/delete driven by a child UiModel. Declared in the
// parent model as one column:
//   { field: 'pets', type: 'collection', itemModel: PetModel,
//     onDelete: (id, parentId) => api.delete('/users/pets', { data: { userId: parentId, id } }),
//     renderCard?: (item) => JSX }
// Items are managed locally (seeded from the loaded detail) so no parent refetch
// is needed; the child model's save(values,{isNew,parentId}) persists each item.
export default function CollectionField({ col, value, recordId, readOnly = false }) {
  const toast = useToast()
  const itemModel = col.itemModel
  const [items, setItems] = useState(Array.isArray(value) ? value : [])
  const [dialog, setDialog] = useState(null)   // { mode, item }
  const [viewItem, setViewItem] = useState(null) // read-only detail dialog
  const [deleting, setDeleting] = useState(null)
  const label = col.formLabel ?? col.headerName ?? col.field
  const noun = itemModel.title.toLowerCase()

  // Formik reinitializes after the detail loads (and again when switching records),
  // so re-seed the local list from the incoming value. Local add/edit/delete don't
  // touch `value`, so this never clobbers pending changes.
  useEffect(() => { setItems(Array.isArray(value) ? value : []) }, [value])

  if (!recordId) {
    return <Typography variant="caption" color="text.secondary">{label}: save the record first to manage {noun}s.</Typography>
  }

  const onSaved = (saved, mode) => {
    setItems((prev) => (mode === 'add' ? [...prev, saved] : prev.map((p) => (p.id === saved.id ? { ...p, ...saved } : p))))
    setDialog(null)
  }
  const onDelete = async (item) => {
    if (!window.confirm(`Remove ${item.name || 'this ' + noun}?`)) return
    setDeleting(item.id)
    try { await col.onDelete(item.id, recordId); setItems((prev) => prev.filter((p) => p.id !== item.id)) }
    catch (e) { toast.error(e) } finally { setDeleting(null) }
  }
  const renderCard = col.renderCard || defaultCard
  // A card is clickable when the model supplies a detail renderer — clicking opens
  // a read-only dialog showing the full item (profile, photos, certificates, …).
  const renderDetail = col.renderDetail
  const clickable = !!renderDetail

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="subtitle2">{label} ({items.length})</Typography>
        {!readOnly && <Button size="small" startIcon={<Add />} onClick={() => setDialog({ mode: 'add', item: null })}>Add {noun}</Button>}
      </Stack>
      {items.length === 0 && <Typography variant="body2" color="text.secondary">No {noun}s yet.</Typography>}
      <Grid container spacing={1.5}>
        {items.map((item) => (
          <Grid item xs={col.cardXs ?? 12} sm={col.cardSm ?? 6} key={item.id}>
            <Card variant="outlined"
              onClick={clickable ? () => setViewItem(item) : undefined}
              sx={clickable ? { cursor: 'pointer', transition: 'box-shadow .15s', '&:hover': { boxShadow: 3 } } : undefined}>
              <CardContent sx={{ pb: 1, '&:last-child': { pb: 1 } }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  {renderCard(item)}
                  {!readOnly && (
                    <Stack direction="row">
                      <IconButton size="small" onClick={(e) => { e.stopPropagation(); setDialog({ mode: 'edit', item }) }}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" disabled={deleting === item.id} onClick={(e) => { e.stopPropagation(); onDelete(item) }}>
                        {deleting === item.id ? <CircularProgress size={16} /> : <Delete fontSize="small" />}
                      </IconButton>
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {!readOnly && dialog && <ItemDialog model={itemModel} mode={dialog.mode} item={dialog.item} parentId={recordId} onClose={() => setDialog(null)} onSaved={onSaved} />}
      {viewItem && (
        <Dialog open onClose={() => setViewItem(null)} maxWidth="sm" fullWidth>
          <DialogTitle>{viewItem.name || `${itemModel.title} #${viewItem.id}`}</DialogTitle>
          <DialogContent dividers>{renderDetail(viewItem)}</DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setViewItem(null)}>Close</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  )
}

function defaultCard(item) {
  const bits = [item.type, item.breed, item.age != null ? `${item.age} yr` : null, item.gender].filter(Boolean).join(' · ')
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Avatar src={item.photoUrl || undefined} sx={{ width: 40, height: 40 }}>{(item.name || '?').charAt(0)}</Avatar>
      <Box>
        <Typography variant="body2" fontWeight={600}>{item.name || `#${item.id}`}</Typography>
        {bits && <Typography variant="caption" color="text.secondary">{bits}</Typography>}
      </Box>
    </Stack>
  )
}

function ItemDialog({ model, mode, item, parentId, onClose, onSaved }) {
  const toast = useToast()
  const isNew = mode === 'add'
  const formik = useFormik({
    initialValues: model.getDefaultValues(item ?? {}),
    enableReinitialize: true,
    validationSchema: model.getValidationSchema(),
    validateOnChange: false,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await model.save(model.serialize(values), { isNew, parentId })
        onSaved(res?.data ?? res, mode)
      } catch (e) { toast.error(e) } finally { setSubmitting(false) }
    },
  })
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isNew ? `Add ${model.title.toLowerCase()}` : `Edit ${model.title.toLowerCase()}`}</DialogTitle>
      <DialogContent dividers>
        <ModelForm model={model} values={formik.values} errors={formik.errors} touched={formik.touched}
          showAllErrors={formik.submitCount > 0}
          onChange={(f, v) => formik.setFieldValue(f, v)} onBlur={(f) => formik.setFieldTouched(f, true)} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={formik.isSubmitting}>Cancel</Button>
        <Button variant="contained" onClick={formik.submitForm} disabled={formik.isSubmitting}>
          {formik.isSubmitting ? <CircularProgress size={18} /> : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
