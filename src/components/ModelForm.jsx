import { Grid, Paper, Typography, Box } from '@mui/material'
import { alpha } from '@mui/material/styles'
import FormField from '../fields/FormField.jsx'

// Titled section cards in a 12-col grid. Section width comes from
// model.sectionSpan[section] (default 12); row-mates stretch to equal height.
// A model that declares no sections gets one untitled card.
// `bare` drops the cards entirely — used inside dialogs, where a card in a card
// is just noise.
export default function ModelForm({
  model, values, errors, touched = {}, showAllErrors = false,
  onChange, onBlur, readOnly = false, bare = false,
}) {
  const sections = model.getFormSections()
  const untitled = sections.length === 1 && sections[0].section === 'Details'
  const spans = model.sectionSpan || {}
  const visible = (col) => (typeof col.showIf === 'function' ? col.showIf(values) : true)

  const renderFields = (fields) => (
    <Grid container spacing={2.5}>
      {fields.filter(visible).map((col) => {
        const error = (showAllErrors || touched[col.field]) ? (errors[col.field] ?? null) : null
        return (
          <Grid size={{ xs: col.formXs ?? 12, sm: col.formSm ?? 6 }} key={col.field}>
            {/* `values` is passed whole so a field type can react to its siblings. */}
            <FormField col={col} value={values[col.field]} values={values} onChange={onChange} onBlur={onBlur} error={error} recordId={values.id} readOnly={readOnly} />
          </Grid>
        )
      })}
    </Grid>
  )

  if (bare) {
    return (
      <Box sx={{ pt: 0.5 }}>
        {sections.map(({ section, fields }) => (
          <Box key={section} sx={{ mb: 2 }}>
            {!untitled && (
              <Typography variant="overline" color="text.secondary"
                sx={{ fontWeight: 700, letterSpacing: '0.06em', display: 'block', mb: 0.5 }}>
                {section}
              </Typography>
            )}
            {renderFields(fields)}
          </Box>
        ))}
      </Box>
    )
  }

  return (
    <Grid container spacing={2.5} alignItems="stretch">
      {sections.map(({ section, fields }) => (
        <Grid size={{ xs: 12, md: spans[section] ?? 12 }} key={section}>
          <Paper sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%', overflow: 'hidden' }}>
            {!untitled && (
              <Box sx={(t) => ({
                px: 3, py: 1.75, borderBottom: '1px solid', borderColor: 'divider',
                bgcolor: t.palette.mode === 'dark'
                  ? alpha(t.palette.common.white, 0.02)
                  : alpha(t.palette.text.primary, 0.015),
              })}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: '-0.01em' }}>{section}</Typography>
              </Box>
            )}
            <Box sx={{ p: 3 }}>{renderFields(fields)}</Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  )
}
