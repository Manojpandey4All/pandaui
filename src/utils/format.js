// ─── Formatting ───────────────────────────────────────────────────────────────
// Pure JS, no JSX — UiModel depends on this for its timestamp columns, so it
// must stay importable outside a bundler.
//
// Locale and currency are module-level so grid columns can reference the
// formatters directly (`valueFormatter: money`) without threading config through
// every column def. Set them once at app startup:
//   configureFormats({ locale: 'en-US', currency: 'USD' })

const formats = { locale: 'en-IN', currency: 'INR' }

export function configureFormats({ locale, currency } = {}) {
  if (locale) formats.locale = locale
  if (currency) formats.currency = currency
}

export const money = (n) =>
  new Intl.NumberFormat(formats.locale, {
    style: 'currency', currency: formats.currency, maximumFractionDigits: 2,
  }).format(Number(n || 0))

export const dateTime = (d) =>
  (d ? new Date(d).toLocaleString(formats.locale, { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export const dateOnly = (d) =>
  (d ? new Date(d).toLocaleDateString(formats.locale, { dateStyle: 'medium' }) : '—')
