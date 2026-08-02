import { Grid, Paper, Typography, Box, Divider } from '@mui/material'
import FormField from '../fields/FormField.jsx'

// Renders the form as titled section cards in a 12-col grid. Section width comes
// from model.sectionSpan[section] (default 12). Row-mates stretch to equal height
// for a clean, aligned two-column layout. A single unnamed section renders bare.
export default function ModelForm({ model, values, errors, touched = {}, showAllErrors = false, onChange, onBlur, readOnly = false }) {
  const sections = model.getFormSections()
  const single = sections.length === 1 && sections[0].section === 'Details'
  const spans = model.sectionSpan || {}

  // `showIf(values)` lets a field depend on another's value — e.g. a service's
  // duration only applies when it's priced in minutes.
  const visible = (col) => (typeof col.showIf === 'function' ? col.showIf(values) : true)

  const renderFields = (fields) => (
    <Grid container spacing={2.5}>
      {fields.filter(visible).map((col) => {
        const error = (showAllErrors || touched[col.field]) ? (errors[col.field] ?? null) : null
        return (
          <Grid item xs={col.formXs ?? 12} sm={col.formSm ?? 6} key={col.field}>
            {/* `values` is passed whole so a field type can react to its
                siblings (e.g. a live preview of the subject + body being typed). */}
            <FormField col={col} value={values[col.field]} values={values} onChange={onChange} onBlur={onBlur} error={error} recordId={values.id} readOnly={readOnly} />
          </Grid>
        )
      })}
    </Grid>
  )

  if (single) return <Box sx={{ pt: 0.5 }}>{renderFields(sections[0].fields)}</Box>

  return (
    <Grid container spacing={2.5} alignItems="stretch">
      {sections.map(({ section, fields }) => (
        <Grid item xs={12} md={spans[section] ?? 12} key={section}>
          <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%', overflow: 'hidden' }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ px: 3, py: 2 }}>{section}</Typography>
            <Divider />
            <Box sx={{ p: 3 }}>{renderFields(fields)}</Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  )
}
