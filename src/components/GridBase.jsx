import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { Button, Stack, Box, IconButton, Tooltip } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import GridToolbar from './GridToolbar.jsx'
import { PageHeader, ConfirmDialog } from './ui.jsx'
import { useToast } from './Toast.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

// Grid footer: refresh button (left) + pagination (right). Clicking spins the
// icon one full turn for feedback (the fetch is often too fast to show a loader).
function GridFooter({ onRefresh }) {
  const [spin, setSpin] = useState(false)
  const handle = () => { setSpin(true); onRefresh() }
  return (
    <GridFooterContainer>
      <Tooltip title="Refresh">
        <IconButton size="small" onClick={handle} sx={{ ml: 1 }}>
          <RefreshIcon fontSize="small" onAnimationEnd={() => setSpin(false)}
            sx={{
              animation: spin ? 'gridRefreshSpin 0.6s ease' : 'none',
              '@keyframes gridRefreshSpin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
            }} />
        </IconButton>
      </Tooltip>
      <GridPagination />
    </GridFooterContainer>
  )
}

// ─── GridBase ─────────────────────────────────────────────────────────────────
// <GridBase model={UsersModel} />  — the whole screen from one config.
// Fetches list(api), renders a server-paginated DataGrid, config-driven filter
// toolbar, a PageHeader with a "New" button, and a ModelDialog on row double-click.

export default function GridBase({ model }) {
  const api = model.api
  const columns = model.getGridColumns()
  const customFilters = model.customFilters ?? []
  // A column opted into `headerFilter: true` with a `lookupKey` (the same prop
  // FormField already uses for lookup-driven selects) needs that Lookup key's
  // values fetched for its header-filter dropdown — collected automatically
  // alongside whatever the model itself declares in `combos` (e.g. for a
  // customFilter's dropdown, like Pet Type on the Users grid).
  const columnLookupKeys = columns.filter((c) => c.headerFilter && c.lookupKey).map((c) => c.lookupKey)
  const combosParam = Array.from(new Set([...(model.combos ?? []), ...columnLookupKeys])).join(',')
  const height = model.height ?? 620
  const pageSizeOptions = [5, 10, 20, 50, 100]

  const initialFilterValues = Object.fromEntries(customFilters.map((f) => [f.field, f.defaultValue ?? '']))

  const qc = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const { list, deleteOne } = useCrud()
  const onRefresh = () => qc.invalidateQueries({ queryKey: [api] })

  // Row actions (edit/delete) are shown when the model allows them. `deletable`
  // defaults to `editable`; set model.deletable = false to hide the delete icon.
  const canEdit = model.editable
  const canDelete = model.deletable ?? model.editable

  const [filterValues, setFilterValues] = useState(initialFilterValues)
  const [filterModel, setFilterModel] = useState({ items: [] })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(model.limit ?? 50)
  const [confirmRow, setConfirmRow] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const doDelete = async () => {
    if (!confirmRow) return
    setDeleting(true)
    try {
      await deleteOne(api, confirmRow.id)
      toast.success(`${model.title} deleted`)
      setConfirmRow(null)
      onRefresh()
    } catch (err) { toast.error(err) } finally { setDeleting(false) }
  }

  const onFilterChange = (field, value) => {
    setFilterValues((prev) => ({ ...prev, [field]: value }))
    setPage(0)
  }

  // DataGrid Community (no Pro license here) hides its per-column filter behind
  // a hover-to-reveal column menu — not discoverable. So `headerFilter: true`
  // columns get a visible dropdown in the same toolbar row as customFilters
  // instead, driving the exact same `filterModel` the column menu would.
  const autoFilters = columns
    .filter((c) => c.headerFilter && (c.lookupKey || c.type === 'boolean'))
    .map((c) => ({
      type: 'select',
      field: c.field,
      label: c.headerName,
      __boolean: c.type === 'boolean',
      optionsFromCombo: c.lookupKey || undefined,
      options: c.type === 'boolean' ? [{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }] : [],
    }))
  const allFilters = [...customFilters, ...autoFilters]
  const autoFilterValue = (field) => {
    const item = filterModel.items.find((it) => it.field === field)
    return item ? String(item.value) : ''
  }
  const allFilterValues = {
    ...filterValues,
    ...Object.fromEntries(autoFilters.map((f) => [f.field, autoFilterValue(f.field)])),
  }
  const onAnyFilterChange = (field, value) => {
    const auto = autoFilters.find((f) => f.field === field)
    if (!auto) return onFilterChange(field, value)
    setFilterModel((prev) => {
      const items = prev.items.filter((it) => it.field !== field)
      if (value !== '') items.push({ field, operator: 'is', value: auto.__boolean ? value === 'true' : value })
      return { items }
    })
    setPage(0)
  }

  // Translate the DataGrid column filter into backend descriptors
  // { fieldName, operator, value, type } — the type comes from the column def.
  const columnFilters = (filterModel.items || [])
    .filter((it) => it.value !== undefined && it.value !== '' || ['isEmpty', 'isNotEmpty'].includes(it.operator))
    .map((it) => {
      const t = columns.find((c) => c.field === it.field)?.type
      const type = t === 'number' ? 'number' : t === 'boolean' ? 'boolean' : t === 'date' ? 'date' : 'string'
      return { fieldName: it.field, operator: it.operator, value: it.value, type }
    })
  const filtersParam = columnFilters.length ? JSON.stringify(columnFilters) : ''

  const { data: body, isLoading, isFetching, error } = useQuery({
    queryKey: [api, filterValues, filtersParam, page, pageSize],
    queryFn: async () => {
      const params = { page: page + 1, limit: pageSize }
      Object.entries(filterValues).forEach(([k, v]) => { if (v) params[k] = v })
      if (filtersParam) params.filters = filtersParam
      if (combosParam) params.combos = combosParam
      return list(api, params)
    },
    keepPreviousData: true,
  })

  const rows = body?.data ?? []
  const rowCount = body?.pagination?.total ?? rows.length
  const combos = body?.combos ?? {}

  // Append an actions column (edit + delete) when the model permits it.
  const RowActions = model.rowActions
  const actionsCol = (canEdit || canDelete || RowActions) && {
    field: '__actions__', headerName: 'Actions', width: RowActions ? 150 : 110, sortable: false,
    filterable: false, disableColumnMenu: true, align: 'center', headerAlign: 'center',
    renderCell: ({ row }) => (
      <Stack direction="row" spacing={0.5}>
        {/* Model-supplied buttons come first — they are the row's primary verb
            (e.g. Resend), with edit/delete as the generic fallbacks. */}
        {RowActions && <RowActions row={row} onRefresh={onRefresh} />}
        {canEdit && (
          <Tooltip title="Edit">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/${api}/${row.id}`) }}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {canDelete && (
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setConfirmRow(row) }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    ),
  }
  // `headerFilter: true` + `lookupKey: 'KeyName'` together turn a column's filter
  // into a dropdown sourced from that Lookup key (fetched above via combosParam)
  // instead of DataGrid's free-text operators. `headerFilter: false` opts a
  // column out of filtering entirely — everything else keeps DataGrid's default
  // (filterable, generic contains/equals operators).
  const resolveColumn = (c) => {
    if (c.headerFilter === false) return { ...c, filterable: false }
    if (c.headerFilter && c.lookupKey) {
      return { ...c, type: 'singleSelect', valueOptions: (combos[c.lookupKey] || []).map((v) => v.value) }
    }
    return c
  }
  const resolvedColumns = columns.map(resolveColumn)
  const gridColumns = actionsCol ? [...resolvedColumns, actionsCol] : resolvedColumns

  return (
    <Box>
      <PageHeader
        title={model.title}
        subtitle={model.subtitle}
        action={(model.gridActions || model.creatable) && (
          <Stack direction="row" spacing={1}>
            {model.gridActions && <model.gridActions onRefresh={onRefresh} />}
            {model.creatable && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(`/${api}/new`)}>
                New {model.title}
              </Button>
            )}
          </Stack>
        )}
      />
      {error && (
        <Box sx={{ mb: 2, color: 'error.main', fontSize: 14 }}>
          {error?.message || 'Failed to load data.'}
        </Box>
      )}
      <GridToolbar filters={allFilters} filterValues={allFilterValues} onFilterChange={onAnyFilterChange} combos={combos} />
      <DataGrid
        rows={rows}
        columns={gridColumns}
        loading={isLoading || isFetching}
        getRowId={(r) => r.id}
        rowCount={rowCount}
        paginationMode="server"
        paginationModel={{ page, pageSize }}
        pageSizeOptions={pageSizeOptions}
        onPaginationModelChange={(m) => { setPage(m.page); setPageSize(m.pageSize) }}
        disableRowSelectionOnClick
        // Fully server-side filtering — the column filter is sent to the backend
        // as descriptors (no client-side row hiding).
        filterMode="server"
        filterModel={filterModel}
        onFilterModelChange={(m) => { setFilterModel(m); setPage(0) }}
        slots={{ footer: GridFooter }}
        slotProps={{ footer: { onRefresh } }}
        onRowDoubleClick={({ row }) => navigate(`/${api}/${row.id}`)}
        sx={{
          height,
          bgcolor: 'background.paper',
          borderRadius: 2,
          '& .MuiDataGrid-row': { cursor: 'pointer' },
        }}
      />
      <ConfirmDialog
        open={!!confirmRow}
        title={`Delete ${model.title}`}
        message={`Delete "${confirmRow?.title || confirmRow?.name || confirmRow?.id}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onClose={() => setConfirmRow(null)}
        onConfirm={doDelete}
      />
    </Box>
  )
}
