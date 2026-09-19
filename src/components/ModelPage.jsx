import { useFormik } from 'formik'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Box, Button, Stack, Alert, CircularProgress, IconButton, Typography, Paper } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { ArrowBack } from '@mui/icons-material'
import ModelForm from './ModelForm.jsx'
import { Loading } from './ui.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

// Full-page create/edit — the form half of the screen. Which record, and where
// "back" goes, come from the parent when there is one: ModelScreen passes `id`
// plus `basePath` (url mode) or `onClose` (state mode). Mounted on its own route
// it falls back to the :id param and /{model.api}.
export default function ModelPage({ model, id: idProp, basePath, onClose }) {
  const params = useParams()
  const id = idProp ?? params.id
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { load, save } = useCrud(model)
  const isNew = id === 'new'
  const backTo = (basePath ?? `/${model.api}`).replace(/\/+$/, '')
  const goBack = onClose ?? (() => navigate(backTo))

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
        goBack()
      } catch (err) {
        setFieldError('_form', err?.message ?? 'Save failed')
      } finally { setSubmitting(false) }
    },
  })

  // Wait for the fetch AND for Formik to reinitialize with the loaded record —
  // otherwise there's a render where fields are still empty.
  const hydrated = isNew || (!isLoading && String(formik.values.id ?? '') === String(source.id ?? ''))
  if (!hydrated) return <Loading />
  const FormActions = model.formActions
  const HeaderActions = model.headerActions

  return (
    <Box sx={{ width: '100%', pb: 6 }}>
      {/* `top` clears a fixed AppBar (56px mobile / 64px desktop) — at top:0 this
          bar scrolls under it and hides Save until the user scrolls back up. */}
      <Stack
        direction="row"
        sx={(t) => ({
          alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5,
          position: 'sticky', top: { xs: 56, sm: 64 }, zIndex: 2, py: 2, mb: 2.5,
          borderBottom: '1px solid', borderColor: 'divider',
          bgcolor: alpha(t.palette.background.default, 0.85),
          backdropFilter: 'blur(8px)',
        })}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
          <IconButton onClick={goBack} size="small"
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <ArrowBack sx={{ fontSize: 18 }} />
          </IconButton>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.2 }}>
              {model.title}
            </Typography>
            <Typography variant="h6" noWrap sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
              {isNew ? `New ${model.title}` : model.getDialogTitle(source)}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          {FormActions && <FormActions row={source} onClose={goBack} onRefresh={refetch} />}
          <Button onClick={goBack} disabled={formik.isSubmitting} color="inherit"
            sx={{ color: 'text.secondary' }}>Cancel</Button>
          {model.editable && (
            <Button variant="contained" onClick={formik.submitForm} disabled={formik.isSubmitting} sx={{ minWidth: 96 }}>
              {formik.isSubmitting ? <CircularProgress size={18} color="inherit" /> : 'Save'}
            </Button>
          )}
        </Stack>
      </Stack>

      {formik.errors._form && <Alert severity="error" sx={{ mb: 2.5 }}>{formik.errors._form}</Alert>}

      {!isNew && HeaderActions && (
        <Paper sx={{ p: 2, mb: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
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
