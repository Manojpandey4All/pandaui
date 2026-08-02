import { useState, useEffect } from 'react'
import { TextField, MenuItem, Stack, InputAdornment } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'

// Standalone filter bar rendered ABOVE the grid (not as a DataGrid toolbar slot —
// that remounted on every keystroke and dropped focus). Config from model.customFilters:
//   { type: 'search', field, placeholder? }
//   { type: 'select', field, label, options:[{value,label}], minWidth? }

// Debounced search so we don't refetch on every keystroke.
function SearchFilter({ filter, value, onChange }) {
  const [text, setText] = useState(value ?? '')
  useEffect(() => { setText(value ?? '') }, [value])
  useEffect(() => {
    const t = setTimeout(() => { if (text !== (value ?? '')) onChange(filter.field, text) }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <TextField size="small" placeholder={filter.placeholder ?? 'Search…'} value={text}
      onChange={(e) => setText(e.target.value)}
      InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
      sx={{ minWidth: 260 }} />
  )
}

export default function GridToolbar({ filters = [], filterValues = {}, onFilterChange, combos = {} }) {
  if (!filters.length) return null
  return (
    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
      {filters.map((filter) => {
        if (filter.type === 'search') {
          return <SearchFilter key={filter.field} filter={filter} value={filterValues[filter.field]} onChange={onFilterChange} />
        }
        if (filter.type === 'select') {
          // optionsFromCombo pulls its choices from the model's `combos` (a Lookup
          // key fetched inline on the same list request) instead of a static array —
          // used for admin-managed value sets like pet types.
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
    </Stack>
  )
}
