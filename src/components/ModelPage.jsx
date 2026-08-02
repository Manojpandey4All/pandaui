import { useFormik } from 'formik'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Box, Button, Stack, Alert, CircularProgress, IconButton, Typography, Paper } from '@mui/material'
import { ArrowBack } from '@mui/icons-material'
import ModelForm from './ModelForm.jsx'
import { Loading } from './ui.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

// ─── ModelPage ────────────────────────────────────────────────────────────────
// Full-page create/edit for a model (reached by double-clicking a grid row or the
// New button — GridBase navigates to /{api}/{id} or /{api}/new). Renders the same
// sectioned ModelForm as a page, loads the full record, and saves via the model's
// declarative save() (or the provider's crud layer for plain resources).
export default function ModelPage({ model }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { load, save } = useCrud()
  const isNew = id === 'new'
  const backTo = `/${model.api}`

  const { data: record, isLoading, refetch } = useQuery({
    queryKey: [model.api, 'detail', id],
    queryFn: () => load(model.api, id).then((b) => b?.data ?? b),
    enabled: !isNew,
  })
  const source = isNew ? {} : (record ?? {})

  const formik = useFormik({
    initialValues: model.getDefaultValues(source),
    enableReinitialize: true,
    validationSchema: model.getValidationSchema(),
    validate: model.validateFn ?? undefined,
    validateOnChange: false,
    onSubmit: async (values, { setSubmitting, setFieldError }) => {
      try {
        if (model.save) await model.save(model.serialize(values), { isNew, raw: values })
        else await save(model.api, model.serialize(values))
        qc.invalidateQueries({ queryKey: [model.api] })
        navigate(backTo)
      } catch (err) {
        setFieldError('_form', err?.message ?? 'Save failed')
      } finally { setSubmitting(false) }
    },
  })

  // Wait for the fetch AND for Formik to reinitialize with the loaded record —
  // otherwise there's a render where fields/collections are still empty.
  const hydrated = isNew || (!isLoading && String(formik.values.id ?? '') === String(source.id ?? ''))
  if (!hydrated) return <Loading />
  const FormActions = model.formActions
  const HeaderActions = model.headerActions

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      {/* Sticky header with title (left) + actions (right). `top` clears the
          fixed AppBar (56px on mobile, 64px on desktop) — at top:0 this bar would
          scroll underneath the AppBar and hide the Save button until the user
          scrolled all the way back up. */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5}
        sx={{ position: 'sticky', top: { xs: 56, sm: 64 }, zIndex: 2, bgcolor: 'background.default', py: 2, mb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
          <IconButton onClick={() => navigate(backTo)} size="small"><ArrowBack /></IconButton>
          <Typography variant="h5" noWrap>{isNew ? `New ${model.title}` : model.getDialogTitle(source)}</Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          {FormActions && <FormActions row={source} onClose={() => navigate(backTo)} onRefresh={refetch} />}
          <Button onClick={() => navigate(backTo)} disabled={formik.isSubmitting}>Cancel</Button>
          {model.editable && (
            <Button variant="contained" onClick={formik.submitForm} disabled={formik.isSubmitting} sx={{ minWidth: 96 }}>
              {formik.isSubmitting ? <CircularProgress size={20} /> : 'Save'}
            </Button>
          )}
        </Stack>
      </Stack>

      {formik.errors._form && <Alert severity="error" sx={{ mb: 2 }}>{formik.errors._form}</Alert>}

      {!isNew && HeaderActions && (
        <Paper elevation={0} sx={{ p: 2, mb: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <HeaderActions row={source} onRefresh={refetch} />
        </Paper>
      )}

      <ModelForm
        model={model}
        values={formik.values}
        errors={formik.errors}
        touched={formik.touched}
        showAllErrors={formik.submitCount > 0}
        onChange={(f, v) => formik.setFieldValue(f, v)}
        onBlur={(f) => formik.setFieldTouched(f, true)}
        readOnly={!model.editable}
      />
    </Box>
  )
}
