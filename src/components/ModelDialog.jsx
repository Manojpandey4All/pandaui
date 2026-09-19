import { useFormik } from 'formik'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Alert, Box,
} from '@mui/material'
import ModelForm from './ModelForm.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

// Modal alternative to ModelPage, for apps that prefer editing in place.
// model.loadDetail = true fetches the full record first (list rows may be
// partial); model.editable = false makes it read-only.
export default function ModelDialog({ model, row, onClose, onRefresh }) {
  const qc = useQueryClient()
  const { load, save } = useCrud(model)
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
        if (model.save) await model.save(model.serialize(values), { isNew, raw: values })
        else await save(model.api, model.serialize(values))
        await qc.invalidateQueries({ queryKey: [model.api] })
        onClose()
      } catch (err) {
        setFieldError('_form', err?.message ?? 'Save failed')
      } finally {
        setSubmitting(false)
      }
    },
  })

  if (!row) return null
  const FormActions = model.formActions

  return (
    <Dialog open={!!row} onClose={onClose} maxWidth="md" fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
      <DialogTitle sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>{model.getDialogTitle(source)}</DialogTitle>
      <DialogContent dividers sx={{ bgcolor: 'background.default' }}>
        {wantDetail && isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={26} /></Box>
        ) : (
          <>
            {formik.errors._form && <Alert severity="error" sx={{ mb: 2 }}>{formik.errors._form}</Alert>}
            <ModelForm
              bare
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
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} disabled={formik.isSubmitting} color="inherit" sx={{ color: 'text.secondary' }}>
          {model.editable ? 'Cancel' : 'Close'}
        </Button>
        {model.editable && (
          <Button variant="contained" onClick={formik.submitForm}
            disabled={formik.isSubmitting || (wantDetail && isLoading)}
            sx={{ minWidth: 96 }}>
            {formik.isSubmitting ? <CircularProgress size={18} color="inherit" /> : 'Save'}
          </Button>
        )}
        {FormActions && <FormActions row={source} onClose={onClose} onRefresh={onRefresh} />}
      </DialogActions>
    </Dialog>
  )
}
