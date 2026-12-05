import { useState, useEffect } from 'react'
import { TextField, MenuItem, Stack, InputAdornment, Button, IconButton } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'

// Rendered above the grid rather than in a DataGrid toolbar slot — that slot
// remounts on every keystroke and drops focus.
//   { type: 'search', field, placeholder? }
//   { type: 'select', field, label, options:[{value,label}], minWidth? }
function SearchFilter({ filter, value, onChange }) {
  const [text, setText] = useState(value ?? '')
  useEffect(() => { setText(value ?? '') }, [value])
  // Debounced so a refetch doesn't fire on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => { if (text !== (value ?? '')) onChange(filter.field, text) }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <TextField
      size="small"
      placeholder={filter.placeholder ?? 'Search…'}
      value={text}
      onChange={(e) => setText(e.target.value)}
      sx={{ minWidth: 260, flexGrow: { xs: 1, sm: 0 } }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
            </InputAdornment>
          ),
          endAdornment: text ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => setText('')} edge="end">
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </InputAdornment>
          ) : null,
        }
      }}
    />
  )
}

export default function GridToolbar({ filters = [], filterValues = {}, onFilterChange, onClear, combos = {} }) {
  if (!filters.length) return null
  const active = filters.some((f) => {
    const v = filterValues[f.field]
    return v !== undefined && v !== null && v !== ''
  })

  return (
    <Stack
      direction="row" spacing={1.25} useFlexGap
      sx={{ flexWrap: 'wrap', alignItems: 'center', px: 2, py: 1.75, borderBottom: '1px solid', borderColor: 'divider' }}
    >
      {filters.map((filter) => {
        if (filter.type === 'search') {
          return <SearchFilter key={filter.field} filter={filter} value={filterValues[filter.field]} onChange={onFilterChange} />
        }
        if (filter.type === 'select') {
          // optionsFromCombo pulls choices from the model's `combos` — a lookup key
          // fetched inline on the list request — instead of a static array.
          const options = filter.optionsFromCombo
            ? (combos[filter.optionsFromCombo] || []).map((v) => ({ value: v.value, label: v.value }))
            : filter.options
          return (
            <TextField key={filter.field} select size="small" label={filter.label}
              value={filterValues[filter.field] ?? ''} onChange={(e) => onFilterChange(filter.field, e.target.value)}
              sx={{ minWidth: filter.minWidth ?? 160 }}>
              <MenuItem value="">All</MenuItem>
              {options.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          )
        }
        return null
      })}
      {active && onClear && (
        <Button size="small" color="inherit" onClick={onClear} sx={{ color: 'text.secondary', ml: 'auto' }}>
          Clear filters
        </Button>
      )}
    </Stack>
  )
}
