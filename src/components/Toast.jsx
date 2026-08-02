import { createContext, useContext, useState, useCallback } from 'react'
import { Snackbar, Alert } from '@mui/material'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [state, setState] = useState({ open: false, message: '', severity: 'success' })
  const show = useCallback((message, severity = 'success') => setState({ open: true, message, severity }), [])
  const toast = {
    success: (m) => show(m, 'success'),
    error: (m) => show(typeof m === 'string' ? m : m?.message || 'Something went wrong', 'error'),
    info: (m) => show(m, 'info'),
    warning: (m) => show(m, 'warning'),
  }
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={4000}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={state.severity} variant="filled" onClose={() => setState((s) => ({ ...s, open: false }))}>
          {state.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
