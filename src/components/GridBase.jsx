import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { DataGrid, GridFooterContainer, GridPagination } from '@mui/x-data-grid'
import { Button, Stack, Box, IconButton, Tooltip, Paper, LinearProgress, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import GridToolbar from './GridToolbar.jsx'
import { PageHeader, ConfirmDialog, EmptyState } from './ui.jsx'
import { useToast } from './Toast.jsx'
import { useCrud } from '../context/ModelKitProvider.jsx'

function GridFooter({ onRefresh, rowCount, label }) {
  const [spin, setSpin] = useState(false)
  const handle = () => { setSpin(true); onRefresh() }
  return (
    <GridFooterContainer sx={{ px: 1, borderTop: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', pl: 1 }}>
        <Tooltip title="Refresh">
          <IconButton size="small" onClick={handle}>
            <RefreshIcon fontSize="small" onAnimationEnd={() => setSpin(false)}
              sx={{
                animation: spin ? 'gridRefreshSpin 0.6s ease' : 'none',
                '@keyframes gridRefreshSpin': { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
              }} />
          </IconButton>
        </Tooltip>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {rowCount} {label}{rowCount === 1 ? '' : 's'}
        </Typography>
      </Stack>
      <GridPagination />
    </GridFooterContainer>
  )
}

function GridLoader() {
  return <LinearProgress sx={{ height: 2 }} />
}

export default function GridBase({ model, basePath, onOpen, onNew }) {
  const api = model.api
  const columns = model.getGridColumns()
  const customFilters = model.customFilters ?? []
  // A column with `headerFilter: true` + `lookupKey` needs that key's values for
  // its dropdown, fetched alongside whatever the model declares in `combos`.
  const columnLookupKeys = columns.filter((c) => c.headerFilter && c.lookupKey).map((c) => c.lookupKey)
  const combosParam = Array.from(new Set([...(model.combos ?? []), ...columnLookupKeys])).join(',')
  const height = model.height ?? 620
  const pageSizeOptions = [5, 10, 20, 50, 100]

  const initialFilterValues = Object.fromEntries(customFilters.map((f) => [f.field, f.defaultValue ?? '']))

  const qc = useQueryClient()
  const navigate = useNavigate()
  const toast = useToast()
  const { list, deleteOne } = useCrud(model)
  const onRefresh = () => qc.invalidateQueries({ queryKey: [api] })
  const base = (basePath ?? `/${api}`).replace(/\/+$/, '')
  const openRecord = onOpen ?? ((row) => navigate(`${base}/${row.id}`))
  const openNew = onNew ?? (() => navigate(`${base}/new`))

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

  // DataGrid Community hides its per-column filter behind a hover-to-reveal menu,
  // so `headerFilter` columns get a visible dropdown in the toolbar instead,
  // driving the same filterModel the column menu would.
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
  const onClearFilters = () => {
    setFilterValues(initialFilterValues)
    setFilterModel({ items: [] })
    setPage(0)
  }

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

  const RowActions = model.rowActions
  const actionsCol = (canEdit || canDelete || RowActions) && {
    field: '__actions__', headerName: '', width: RowActions ? 150 : 96, sortable: false,
    filterable: false, disableColumnMenu: true, align: 'right', headerAlign: 'right',
    renderCell: ({ row }) => (
      // Model-supplied buttons come first — they are the row's primary verb, with
      // edit/delete as the generic fallbacks.
      <Stack direction="row" spacing={0.25} className="rowActions" sx={{ justifyContent: 'flex-end', width: '100%' }}>
        {RowActions && <RowActions row={row} onRefresh={onRefresh} />}
        {canEdit && (
          <Tooltip title="Edit">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); openRecord(row) }}>
              <EditIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        )}
        {canDelete && (
          <Tooltip title="Delete">
            <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setConfirmRow(row) }}>
              <DeleteIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    ),
  }

  // `headerFilter: true` + `lookupKey` turns the column filter into a dropdown
  // sourced from that key; `headerFilter: false` opts out of filtering entirely.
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
              <Button variant="contained" startIcon={<AddIcon sx={{ fontSize: 18 }} />} onClick={openNew}>
                New {model.title}
              </Button>
            )}
          </Stack>
        )}
      />

      {error && (
        <Paper sx={(t) => ({
          mb: 2, px: 2, py: 1.25, borderRadius: 2, fontSize: 14,
          color: 'error.main', bgcolor: alpha(t.palette.error.main, 0.08),
          border: '1px solid', borderColor: alpha(t.palette.error.main, 0.2),
        })}>
          {error?.message || 'Failed to load data.'}
        </Paper>
      )}

      <Paper sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
        <GridToolbar
          filters={allFilters}
          filterValues={allFilterValues}
          onFilterChange={onAnyFilterChange}
          onClear={onClearFilters}
          combos={combos}
        />
        <DataGrid
          rows={rows}
          columns={gridColumns}
          loading={isLoading || isFetching}
          getRowId={(r) => r.id}
          rowCount={rowCount}
          rowHeight={52}
          columnHeaderHeight={44}
          paginationMode="server"
          paginationModel={{ page, pageSize }}
          pageSizeOptions={pageSizeOptions}
          onPaginationModelChange={(m) => { setPage(m.page); setPageSize(m.pageSize) }}
          disableRowSelectionOnClick
          disableColumnSelector
          disableDensitySelector
          // Fully server-side: the column filter is sent to the backend as
          // descriptors, with no client-side row hiding.
          filterMode="server"
          filterModel={filterModel}
          onFilterModelChange={(m) => { setFilterModel(m); setPage(0) }}
          slots={{
            footer: GridFooter,
            loadingOverlay: GridLoader,
            noRowsOverlay: () => <EmptyState message={`No ${model.title.toLowerCase()}s found`} hint="Try clearing the filters, or create one." />,
          }}
          slotProps={{ footer: { onRefresh, rowCount, label: model.title.toLowerCase() } }}
          onRowDoubleClick={({ row }) => openRecord(row)}
          sx={(t) => ({
            height,
            border: 0,
            '--DataGrid-overlayHeight': '240px',
            '& .MuiDataGrid-columnHeaders': { borderBottom: '1px solid', borderColor: 'divider' },
            '& .MuiDataGrid-columnHeader': {
              bgcolor: t.palette.mode === 'dark'
                ? alpha(t.palette.common.white, 0.02)
                : alpha(t.palette.text.primary, 0.015),
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontSize: 11.5, fontWeight: 700, letterSpacing: '0.05em',
              textTransform: 'uppercase', color: t.palette.text.secondary,
            },
            '& .MuiDataGrid-columnSeparator': { display: 'none' },
            '& .MuiDataGrid-cell': { fontSize: 14, borderColor: 'divider' },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': { outline: 'none' },
            '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none' },
            '& .MuiDataGrid-row': { cursor: 'pointer' },
            '& .MuiDataGrid-row:hover': { bgcolor: alpha(t.palette.primary.main, 0.045) },
            // Row actions stay reachable on touch but recede until the row is hovered.
            '& .rowActions': { opacity: 0.45, transition: 'opacity .15s' },
            '& .MuiDataGrid-row:hover .rowActions': { opacity: 1 },
            '& .MuiDataGrid-footerContainer': { minHeight: 48 },
            '& .MuiDataGrid-overlayWrapperInner': { display: 'grid', placeItems: 'center' },
            '& .MuiTablePagination-root': { fontSize: 13 },
          })}
        />
      </Paper>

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
