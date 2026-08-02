import { useFormik } from 'formik'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Alert, Box,
} from '@mui/material'
import ModelForm from './ModelForm.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

// ─── ModelDialog ──────────────────────────────────────────────────────────────
// Opens on grid row double-click. Generates a Formik + Yup form from the model.
// model.loadDetail = true → fetch the full record by id first (list rows may be
// partial). Otherwise the row is used as-is. model.editable = false → read-only
// (Close button); model.formActions renders extra buttons either way.

export default function ModelDialog({ model, row, onClose, onRefresh }) {
  const qc = useQueryClient()
  const { load, save } = useCrud()
  const wantDetail = model.loadDetail && !!row?.id

  const { data: fullRow, isLoading } = useQuery({
    queryKey: [model.api, 'detail', row?.id],
    queryFn: () => load(model.api, row.id).then((b) => b?.data ?? b),
    enabled: wantDetail,
  })

  const source = (wantDetail ? fullRow : null) ?? row ?? {}

  const formik = useFormik({
    initialValues: model.getDefaultValues(source),
    enableReinitialize: true,
    validationSchema: model.getValidationSchema(),
    validate: model.validateFn ?? undefined,
    validateOnChange: false,
    validateOnBlur: true,
    onSubmit: async (values, { setSubmitting, setFieldError }) => {
      try {
        const isNew = values.id == null
        // Model may declare custom persistence (non-REST endpoints); else the
        // provider's crud.save() (POST create / PUT update).
        if (model.save) await model.save(model.serialize(values), { isNew, raw: values })
        else await save(model.api, model.serialize(values))
        await qc.invalidateQueries({ queryKey: [model.api] })
        onClose()
      } catch (err) {
        const msg = err?.message ?? 'Save failed'
        setFieldError('_form', msg)
      } finally {
        setSubmitting(false)
      }
    },
  })

  if (!row) return null
  const FormActions = model.formActions

  return (
    <Dialog open={!!row} onClose={onClose} maxWidth="md" fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{model.getDialogTitle(source)}</DialogTitle>
      <DialogContent dividers sx={{ bgcolor: 'background.default' }}>
        {wantDetail && isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
        ) : (
          <>
            {formik.errors._form && <Alert severity="error" sx={{ mb: 2 }}>{formik.errors._form}</Alert>}
            <ModelForm
              model={model}
              values={formik.values}
              errors={formik.errors}
              touched={formik.touched}
              showAllErrors={formik.submitCount > 0}
              onChange={(field, val) => formik.setFieldValue(field, val)}
              onBlur={(field) => formik.setFieldTouched(field, true)}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} disabled={formik.isSubmitting}>{model.editable ? 'Cancel' : 'Close'}</Button>
        {model.editable && (
          <Button variant="contained" onClick={formik.submitForm}
            disabled={formik.isSubmitting || (wantDetail && isLoading)}
            startIcon={formik.isSubmitting ? <CircularProgress size={16} /> : null}>
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        )}
        {FormActions && <FormActions row={source} onClose={onClose} onRefresh={onRefresh} />}
      </DialogActions>
    </Dialog>
  )
}
