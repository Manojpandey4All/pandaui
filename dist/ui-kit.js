import { jsxs as f, jsx as r, Fragment as tt } from "react/jsx-runtime";
import { createContext as Ae, useState as k, useCallback as $e, useContext as ze, useMemo as it, useEffect as H } from "react";
import { Snackbar as nt, Alert as se, Stack as z, TextField as te, MenuItem as ee, InputAdornment as rt, Dialog as B, DialogTitle as ie, DialogContent as Q, DialogContentText as at, DialogActions as X, Button as D, CircularProgress as M, Box as C, Typography as S, Chip as ke, Tooltip as oe, IconButton as j, Grid as q, Card as ot, CardContent as lt, Avatar as De, Slider as st, FormControl as ce, InputLabel as Te, Select as Le, FormHelperText as de, FormControlLabel as Pe, Checkbox as Me, Paper as Ne, Divider as ct } from "@mui/material";
import Fe from "axios";
import * as O from "yup";
import { useNavigate as Re, useParams as dt } from "react-router-dom";
import { useQueryClient as ue, useQuery as pe } from "@tanstack/react-query";
import { DataGrid as ut, GridFooterContainer as pt, GridPagination as mt } from "@mui/x-data-grid";
import ft from "@mui/icons-material/Add";
import ht from "@mui/icons-material/Refresh";
import gt from "@mui/icons-material/Edit";
import bt from "@mui/icons-material/Delete";
import yt from "@mui/icons-material/Search";
import { useFormik as me } from "formik";
import { Add as vt, Edit as xt, Delete as Ve, CloudUpload as Ct, ArrowBack as wt } from "@mui/icons-material";
import le from "@mui/icons-material/PhotoCamera";
import St from "@mui/icons-material/Close";
import kt from "react-easy-crop";
const Ee = Ae(null);
function Ft({ children: e }) {
  const [t, i] = k({ open: !1, message: "", severity: "success" }), n = $e((o, l = "success") => i({ open: !0, message: o, severity: l }), []), a = {
    success: (o) => n(o, "success"),
    error: (o) => n(typeof o == "string" ? o : (o == null ? void 0 : o.message) || "Something went wrong", "error"),
    info: (o) => n(o, "info"),
    warning: (o) => n(o, "warning")
  };
  return /* @__PURE__ */ f(Ee.Provider, { value: a, children: [
    e,
    /* @__PURE__ */ r(
      nt,
      {
        open: t.open,
        autoHideDuration: 4e3,
        onClose: () => i((o) => ({ ...o, open: !1 })),
        anchorOrigin: { vertical: "bottom", horizontal: "center" },
        children: /* @__PURE__ */ r(se, { severity: t.severity, variant: "filled", onClose: () => i((o) => ({ ...o, open: !1 })), children: t.message })
      }
    )
  ] });
}
const _ = () => ze(Ee);
function It({ client: e, connections: t = {} }) {
  const i = (a) => {
    const o = t[a];
    if (!o)
      throw new Error(`[ui-kit] No connection for "${a}". Add it to the connections map on <ModelKitProvider>.`);
    return o;
  }, n = () => {
    if (!e) throw new Error("[ui-kit] No axios client configured on <ModelKitProvider>.");
    return e;
  };
  return {
    list: (a, o = {}) => n().get(i(a), { params: o }),
    load: (a, o) => n().get(i(a), { params: { id: o } }),
    save: (a, { id: o, ...l } = {}) => o != null ? n().put(i(a), { id: o, ...l }) : n().post(i(a), l),
    deleteOne: (a, o) => n().delete(i(a), { data: { id: o } })
  };
}
function Ci({ client: e, connections: t = {} }) {
  const i = (n) => t[n] ?? `/${n}`;
  return {
    list: (n, a = {}) => e.get(i(n), { params: a }),
    load: (n, a) => e.get(`${i(n)}/${a}`),
    save: (n, { id: a, ...o } = {}) => a != null ? e.put(`${i(n)}/${a}`, o) : e.post(i(n), o),
    deleteOne: (n, a) => e.delete(`${i(n)}/${a}`)
  };
}
const _e = Ae(null);
function wi({
  children: e,
  client: t = null,
  connections: i = {},
  crud: n = null,
  getLookupValues: a = null,
  uploadImage: o = null,
  toast: l = !0
}) {
  const c = it(() => ({
    // A caller-supplied crud wins outright; otherwise build the default
    // convention over the axios instance. Both are validated lazily, so a page
    // that never touches the network works without a client at all.
    crud: n ?? It({ client: t, connections: i }),
    getLookupValues: a,
    uploadImage: o
  }), [t, i, n, a, o]), s = /* @__PURE__ */ r(_e.Provider, { value: c, children: e });
  return l ? /* @__PURE__ */ r(Ft, { children: s }) : s;
}
function fe() {
  const e = ze(_e);
  if (!e) throw new Error("[ui-kit] Wrap your app in <ModelKitProvider>.");
  return e;
}
function he() {
  return fe().crud;
}
const Oe = (e, t) => () => Promise.reject({ message: `[ui-kit] \`${e}\` fields need \`${t}\` on <ModelKitProvider>.` });
function je() {
  const { getLookupValues: e } = fe();
  return e ?? Oe("lookup/multilookup", "getLookupValues");
}
function At() {
  const { uploadImage: e } = fe();
  return e ?? Oe("imageUpload", "uploadImage");
}
function $t({
  accessKey: e = "mk_access",
  refreshKey: t = "mk_refresh",
  extraKeys: i = [],
  storage: n = typeof localStorage < "u" ? localStorage : null
} = {}) {
  const a = /* @__PURE__ */ new Map(), o = (s) => n ? n.getItem(s) : a.get(s) ?? null, l = (s, d) => n ? n.setItem(s, d) : a.set(s, d), c = (s) => n ? n.removeItem(s) : a.delete(s);
  return {
    get access() {
      return o(e);
    },
    get refresh() {
      return o(t);
    },
    set(s, d) {
      s && l(e, s), d && l(t, d);
    },
    clear() {
      [e, t, ...i].forEach(c);
    }
  };
}
function Si({
  baseURL: e = "",
  timeout: t = 2e4,
  tokens: i = $t(),
  // Set to null to disable the refresh-and-retry behaviour entirely.
  refresh: n = { url: null, buildBody: (c) => ({ refreshToken: c }), pick: (c) => (c == null ? void 0 : c.data) ?? c },
  onUnauthorized: a = null,
  // Sent so the backend can render dates in the operator's zone. Set false to skip.
  sendTimezone: o = !0,
  headers: l = {}
} = {}) {
  const c = Fe.create({ baseURL: e, timeout: t, headers: l });
  return c.interceptors.request.use((s) => {
    const d = i.access;
    if (d && (s.headers.Authorization = `Bearer ${d}`), o) {
      const m = Intl.DateTimeFormat().resolvedOptions().timeZone;
      m && (s.headers["X-Timezone"] = m);
    }
    return s;
  }), c.interceptors.response.use(
    (s) => s.data,
    async (s) => {
      var m, p, h, g;
      const d = s.config;
      if (((m = s.response) == null ? void 0 : m.status) === 401 && d && !d._retried && (n != null && n.url) && i.refresh) {
        d._retried = !0;
        try {
          const { data: v } = await Fe.post(n.url, n.buildBody(i.refresh)), b = n.pick(v);
          return i.set(b.accessToken, b.refreshToken), d.headers.Authorization = `Bearer ${b.accessToken}`, c(d);
        } catch {
          return i.clear(), a == null || a(), Promise.reject({ message: "Session expired. Please sign in again." });
        }
      }
      return ((p = s.response) == null ? void 0 : p.status) === 401 && !(n != null && n.url) && (i.clear(), a == null || a()), (g = (h = s.response) == null ? void 0 : h.data) != null && g.error ? Promise.reject(s.response.data.error) : s.code === "ECONNABORTED" ? Promise.reject({ message: "Request timed out. Check your connection." }) : Promise.reject({ message: s.message || "Network error" });
    }
  ), c;
}
const ki = {
  headers: { "Content-Type": "multipart/form-data" },
  timeout: 12e4,
  transformRequest: (e) => e
}, G = { locale: "en-IN", currency: "INR" };
function Fi({ locale: e, currency: t } = {}) {
  e && (G.locale = e), t && (G.currency = t);
}
const Ii = (e) => new Intl.NumberFormat(G.locale, {
  style: "currency",
  currency: G.currency,
  maximumFractionDigits: 2
}).format(Number(e || 0)), zt = (e) => e ? new Date(e).toLocaleString(G.locale, { dateStyle: "medium", timeStyle: "short" }) : "—", Ai = (e) => e ? new Date(e).toLocaleDateString(G.locale, { dateStyle: "medium" }) : "—", E = /* @__PURE__ */ new Map();
function T(e, t = {}) {
  if (!e) throw new Error("[ui-kit] registerFieldType needs a type name.");
  return E.set(e, {
    component: t.component ?? null,
    arrayValue: t.arrayValue ?? !1,
    validate: t.validate ?? !0,
    serialize: t.serialize ?? !0
  }), E.get(e);
}
const $i = (e) => E.get(e) ?? null, Dt = (e) => {
  var t;
  return ((t = E.get(e)) == null ? void 0 : t.component) ?? null;
}, Tt = (e) => {
  var t;
  return ((t = E.get(e)) == null ? void 0 : t.arrayValue) === !0;
}, Lt = (e) => {
  var t;
  return ((t = E.get(e)) == null ? void 0 : t.validate) !== !1;
}, Pt = (e) => {
  var t;
  return ((t = E.get(e)) == null ? void 0 : t.serialize) !== !1;
}, zi = () => Array.from(E.keys());
T("boolean", {});
T("number", {});
T("date", {});
T("datetime", {});
T("time", {});
T("email", {});
T("textarea", {});
T("select", {});
T("lookup", {});
T("multilookup", { arrayValue: !0 });
T("imageUpload", {});
T("image", { validate: !1 });
T("gallery", { arrayValue: !0, validate: !1, serialize: !1 });
T("collection", { arrayValue: !0, validate: !1, serialize: !1 });
T("preview", { validate: !1, serialize: !1 });
class Di {
  constructor(t) {
    const {
      api: i,
      title: n = "",
      subtitle: a = "",
      columns: o = [],
      customFilters: l = [],
      gridActions: c = null,
      formActions: s = null,
      rowActions: d = null,
      dialogTitle: m = null,
      editable: p = !0,
      creatable: h,
      loadDetail: g = !1,
      validateFn: v = null,
      save: b = null,
      sectionSpan: y = {},
      headerActions: x = null,
      limit: w = 50,
      height: A = 620,
      timestamps: L = !0,
      deletable: F,
      combos: $ = [],
      labelFields: R = ["name", "title", "subject", "label"]
    } = t;
    Object.assign(this, {
      api: i,
      title: n,
      subtitle: a,
      columns: o,
      customFilters: l,
      gridActions: c,
      formActions: s,
      rowActions: d,
      dialogTitle: m,
      editable: p,
      loadDetail: g,
      validateFn: v,
      save: b,
      sectionSpan: y,
      headerActions: x,
      limit: w,
      height: A,
      timestamps: L,
      combos: $,
      labelFields: R
    }), this.creatable = h ?? p, this.deletable = F ?? p;
  }
  // Every grid ends with when the record was created and when it was last
  // changed, appended here rather than repeated in each model. A model that
  // already declares one of these fields keeps its own version (e.g. Bookings'
  // "Booked 5 min ago" timer), and `timestamps: false` opts out entirely.
  //
  // Entities with no `updatedAt` column in the schema — append-only ones like
  // AuditLog and Review — simply render "—" in Modified On, which is the truth.
  _timestampColumns(t) {
    if (!this.timestamps) return [];
    const i = new Set(t.map((a) => a.field)), n = (a, o) => ({
      field: a,
      headerName: o,
      width: 165,
      readOnly: !0,
      hideInForm: !0,
      type: "date",
      filterable: !1,
      valueGetter: (l) => l ? new Date(l) : null,
      valueFormatter: (l) => l ? zt(l) : "—"
    });
    return [
      ...i.has("createdAt") ? [] : [n("createdAt", "Created On")],
      ...i.has("updatedAt") ? [] : [n("updatedAt", "Modified On")]
    ];
  }
  // Grid shows every column except form-only fields (`hideInGrid`). This lets a
  // model carry ALL fields for the form while keeping the table lean.
  getGridColumns() {
    const t = this.columns.filter((i) => !i.hideInGrid);
    return [...t, ...this._timestampColumns(t)];
  }
  // Form shows every column except the actions cell and `hideInForm` fields.
  getFormFields() {
    return this.columns.filter((t) => t.field !== "__actions__" && !t.hideInForm);
  }
  // Group form fields into titled sections (col.section). Preserves column order;
  // fields without a section fall into 'Details'. Drives the card-based layout.
  getFormSections() {
    const t = [], i = /* @__PURE__ */ new Map();
    for (const n of this.getFormFields()) {
      const a = n.section || "Details";
      i.has(a) || (i.set(a, []), t.push(a)), i.get(a).push(n);
    }
    return t.map((n) => ({ section: n, fields: i.get(n) }));
  }
  getDefaultValues(t = {}) {
    const i = {};
    t.id != null && (i.id = t.id);
    for (const n of this.getFormFields()) {
      const a = n.formValue ? n.formValue(t) : t[n.field], o = a ?? n.defaultValue;
      if (Tt(n.type)) {
        i[n.field] = Array.isArray(o) ? o : [];
        continue;
      }
      switch (n.type) {
        case "boolean":
          i[n.field] = o ?? !1;
          break;
        case "number":
          i[n.field] = o != null ? String(o) : "";
          break;
        case "date": {
          const l = o ? new Date(o) : null;
          i[n.field] = l && !isNaN(l) ? l.toISOString().slice(0, 10) : "";
          break;
        }
        case "datetime": {
          const l = o ? new Date(o) : null;
          i[n.field] = l && !isNaN(l) ? l.toISOString().slice(0, 16) : "";
          break;
        }
        default:
          i[n.field] = o != null ? String(o) : "";
      }
    }
    return i;
  }
  getValidationSchema() {
    const t = {};
    for (const i of this.getFormFields()) {
      if (i.readOnly || !Lt(i.type)) continue;
      const n = i.formLabel ?? i.headerName ?? i.field;
      let a;
      switch (i.type) {
        case "boolean":
          a = O.boolean();
          break;
        case "multilookup":
          a = O.array().of(O.string()), i.required && (a = a.min(1, `Select at least one ${n.toLowerCase()}`)), t[i.field] = a.label(n);
          continue;
        case "number":
          a = O.number().transform((o, l) => l === "" ? void 0 : Number(l)).typeError(`${n} must be a number`), i.min != null && (a = a.min(i.min, `Minimum value is ${i.min}`)), i.max != null && (a = a.max(i.max, `Maximum value is ${i.max}`));
          break;
        case "email":
          a = O.string().email("Invalid email address"), i.minLength != null && (a = a.min(i.minLength, `Minimum ${i.minLength} characters`)), i.maxLength != null && (a = a.max(i.maxLength, `Maximum ${i.maxLength} characters`));
          break;
        default:
          a = O.string(), i.minLength != null && (a = a.min(i.minLength, `Minimum ${i.minLength} characters`)), i.maxLength != null && (a = a.max(i.maxLength, `Maximum ${i.maxLength} characters`)), i.pattern && (a = a.matches(i.pattern, i.patternMessage ?? "Invalid format"));
      }
      a = a.label(n), i.required && i.showIf ? a = a.nullable().optional().test(
        "required-when-visible",
        `${n} is required`,
        function(o) {
          return !i.showIf(this.parent) || o != null && o !== "";
        }
      ) : i.required ? a = a.required(`${n} is required`) : i.type !== "boolean" && (a = a.nullable().optional()), t[i.field] = a;
    }
    return O.object(t);
  }
  getFieldValue(t, i) {
    if (t.formValue) return t.formValue(i);
    const n = i[t.field];
    return t.valueGetter ? t.valueGetter(n) : t.valueFormatter ? t.valueFormatter(n) : n ?? "—";
  }
  // "Users: Emily" — the record's own label after the model title. Which field
  // carries that label varies by entity, so `labelFields` lists the candidates
  // in priority order; `dialogTitle(row)` overrides the whole thing.
  getDialogTitle(t) {
    if (this.dialogTitle) return this.dialogTitle(t);
    const n = this.labelFields.map((a) => t == null ? void 0 : t[a]).find((a) => a != null && a !== "") ?? (t != null && t.id ? `#${t.id}` : "");
    return `${this.title}${n ? ": " + n : ""}`;
  }
  // Strip read-only + display-only fields before create/update.
  serialize(t) {
    const i = {};
    t.id != null && (i.id = t.id);
    for (const n of this.getFormFields()) {
      if (n.readOnly || !Pt(n.type)) continue;
      let a = t[n.field];
      n.type === "number" && (a = a === "" ? null : Number(a)), i[n.field] = a;
    }
    return i;
  }
}
function Mt({ filter: e, value: t, onChange: i }) {
  const [n, a] = k(t ?? "");
  return H(() => {
    a(t ?? "");
  }, [t]), H(() => {
    const o = setTimeout(() => {
      n !== (t ?? "") && i(e.field, n);
    }, 350);
    return () => clearTimeout(o);
  }, [n]), /* @__PURE__ */ r(
    te,
    {
      size: "small",
      placeholder: e.placeholder ?? "Search…",
      value: n,
      onChange: (o) => a(o.target.value),
      InputProps: { startAdornment: /* @__PURE__ */ r(rt, { position: "start", children: /* @__PURE__ */ r(yt, { fontSize: "small" }) }) },
      sx: { minWidth: 260 }
    }
  );
}
function Nt({ filters: e = [], filterValues: t = {}, onFilterChange: i, combos: n = {} }) {
  return e.length ? /* @__PURE__ */ r(z, { direction: "row", spacing: 1.5, flexWrap: "wrap", useFlexGap: !0, sx: { mb: 2 }, children: e.map((a) => {
    if (a.type === "search")
      return /* @__PURE__ */ r(Mt, { filter: a, value: t[a.field], onChange: i }, a.field);
    if (a.type === "select") {
      const o = a.optionsFromCombo ? (n[a.optionsFromCombo] || []).map((l) => ({ value: l.value, label: l.value })) : a.options;
      return /* @__PURE__ */ f(
        te,
        {
          select: !0,
          size: "small",
          label: a.label,
          value: t[a.field] ?? "",
          onChange: (l) => i(a.field, l.target.value),
          sx: { minWidth: a.minWidth ?? 160 },
          children: [
            /* @__PURE__ */ r(ee, { value: "", children: "All" }),
            o.map((l) => /* @__PURE__ */ r(ee, { value: l.value, children: l.label }, l.value))
          ]
        },
        a.field
      );
    }
    return null;
  }) }) : null;
}
function Rt({ title: e, subtitle: t, action: i }) {
  return /* @__PURE__ */ f(z, { direction: "row", alignItems: "flex-start", justifyContent: "space-between", sx: { mb: 3 }, children: [
    /* @__PURE__ */ f(C, { children: [
      /* @__PURE__ */ r(S, { variant: "h5", children: e }),
      t && /* @__PURE__ */ r(S, { variant: "body2", color: "text.secondary", children: t })
    ] }),
    i
  ] });
}
function Vt({ label: e = "Loading…" }) {
  return /* @__PURE__ */ f(C, { sx: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 8 }, children: [
    /* @__PURE__ */ r(M, {}),
    /* @__PURE__ */ r(S, { variant: "body2", color: "text.secondary", children: e })
  ] });
}
function Ti({ message: e = "Nothing here yet." }) {
  return /* @__PURE__ */ r(C, { sx: { py: 8, textAlign: "center" }, children: /* @__PURE__ */ r(S, { variant: "body2", color: "text.secondary", children: e }) });
}
const Ie = {
  active: "success",
  approved: "success",
  confirmed: "success",
  completed: "success",
  paid: "success",
  settled: "success",
  resolved: "success",
  open: "info",
  pending: "warning",
  processing: "warning",
  in_progress: "warning",
  pending_service: "warning",
  cancelled: "error",
  rejected: "error",
  failed: "error",
  blocked: "error",
  refunded: "default",
  closed: "default",
  inactive: "default"
};
function Li({ value: e, size: t = "small" }) {
  if (e == null || e === "") return /* @__PURE__ */ r(ke, { label: "—", size: t });
  const i = String(e).toLowerCase();
  return /* @__PURE__ */ r(
    ke,
    {
      label: String(e).replace(/_/g, " "),
      size: t,
      color: Ie[i] || "default",
      variant: Ie[i] ? "filled" : "outlined",
      sx: { textTransform: "capitalize" }
    }
  );
}
function Et({ open: e, title: t, message: i, confirmLabel: n = "Confirm", danger: a, onConfirm: o, onClose: l, loading: c }) {
  return /* @__PURE__ */ f(B, { open: e, onClose: c ? void 0 : l, maxWidth: "xs", fullWidth: !0, children: [
    /* @__PURE__ */ r(ie, { children: t }),
    /* @__PURE__ */ r(Q, { children: /* @__PURE__ */ r(at, { children: i }) }),
    /* @__PURE__ */ f(X, { sx: { px: 3, pb: 2 }, children: [
      /* @__PURE__ */ r(D, { onClick: l, disabled: c, children: "Cancel" }),
      /* @__PURE__ */ r(D, { onClick: o, disabled: c, variant: "contained", color: a ? "error" : "primary", children: c ? /* @__PURE__ */ r(M, { size: 20 }) : n })
    ] })
  ] });
}
function _t({ onRefresh: e }) {
  const [t, i] = k(!1);
  return /* @__PURE__ */ f(pt, { children: [
    /* @__PURE__ */ r(oe, { title: "Refresh", children: /* @__PURE__ */ r(j, { size: "small", onClick: () => {
      i(!0), e();
    }, sx: { ml: 1 }, children: /* @__PURE__ */ r(
      ht,
      {
        fontSize: "small",
        onAnimationEnd: () => i(!1),
        sx: {
          animation: t ? "gridRefreshSpin 0.6s ease" : "none",
          "@keyframes gridRefreshSpin": { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } }
        }
      }
    ) }) }),
    /* @__PURE__ */ r(mt, {})
  ] });
}
function Pi({ model: e }) {
  var Se;
  const t = e.api, i = e.getGridColumns(), n = e.customFilters ?? [], a = i.filter((u) => u.headerFilter && u.lookupKey).map((u) => u.lookupKey), o = Array.from(/* @__PURE__ */ new Set([...e.combos ?? [], ...a])).join(","), l = e.height ?? 620, c = [5, 10, 20, 50, 100], s = Object.fromEntries(n.map((u) => [u.field, u.defaultValue ?? ""])), d = ue(), m = Re(), p = _(), { list: h, deleteOne: g } = he(), v = () => d.invalidateQueries({ queryKey: [t] }), b = e.editable, y = e.deletable ?? e.editable, [x, w] = k(s), [A, L] = k({ items: [] }), [F, $] = k(0), [R, U] = k(e.limit ?? 50), [P, ne] = k(null), [We, be] = k(!1), qe = async () => {
    if (P) {
      be(!0);
      try {
        await g(t, P.id), p.success(`${e.title} deleted`), ne(null), v();
      } catch (u) {
        p.error(u);
      } finally {
        be(!1);
      }
    }
  }, Ke = (u, I) => {
    w((N) => ({ ...N, [u]: I })), $(0);
  }, re = i.filter((u) => u.headerFilter && (u.lookupKey || u.type === "boolean")).map((u) => ({
    type: "select",
    field: u.field,
    label: u.headerName,
    __boolean: u.type === "boolean",
    optionsFromCombo: u.lookupKey || void 0,
    options: u.type === "boolean" ? [{ value: "true", label: "Yes" }, { value: "false", label: "No" }] : []
  })), Ge = [...n, ...re], Ue = (u) => {
    const I = A.items.find((N) => N.field === u);
    return I ? String(I.value) : "";
  }, He = {
    ...x,
    ...Object.fromEntries(re.map((u) => [u.field, Ue(u.field)]))
  }, Be = (u, I) => {
    const N = re.find((W) => W.field === u);
    if (!N) return Ke(u, I);
    L((W) => {
      const J = W.items.filter((et) => et.field !== u);
      return I !== "" && J.push({ field: u, operator: "is", value: N.__boolean ? I === "true" : I }), { items: J };
    }), $(0);
  }, ye = (A.items || []).filter((u) => u.value !== void 0 && u.value !== "" || ["isEmpty", "isNotEmpty"].includes(u.operator)).map((u) => {
    var W;
    const I = (W = i.find((J) => J.field === u.field)) == null ? void 0 : W.type, N = I === "number" ? "number" : I === "boolean" ? "boolean" : I === "date" ? "date" : "string";
    return { fieldName: u.field, operator: u.operator, value: u.value, type: N };
  }), ae = ye.length ? JSON.stringify(ye) : "", { data: V, isLoading: Qe, isFetching: Xe, error: Z } = pe({
    queryKey: [t, x, ae, F, R],
    queryFn: async () => {
      const u = { page: F + 1, limit: R };
      return Object.entries(x).forEach(([I, N]) => {
        N && (u[I] = N);
      }), ae && (u.filters = ae), o && (u.combos = o), h(t, u);
    },
    keepPreviousData: !0
  }), ve = (V == null ? void 0 : V.data) ?? [], Ze = ((Se = V == null ? void 0 : V.pagination) == null ? void 0 : Se.total) ?? ve.length, xe = (V == null ? void 0 : V.combos) ?? {}, Y = e.rowActions, Ce = (b || y || Y) && {
    field: "__actions__",
    headerName: "Actions",
    width: Y ? 150 : 110,
    sortable: !1,
    filterable: !1,
    disableColumnMenu: !0,
    align: "center",
    headerAlign: "center",
    renderCell: ({ row: u }) => /* @__PURE__ */ f(z, { direction: "row", spacing: 0.5, children: [
      Y && /* @__PURE__ */ r(Y, { row: u, onRefresh: v }),
      b && /* @__PURE__ */ r(oe, { title: "Edit", children: /* @__PURE__ */ r(j, { size: "small", onClick: (I) => {
        I.stopPropagation(), m(`/${t}/${u.id}`);
      }, children: /* @__PURE__ */ r(gt, { fontSize: "small" }) }) }),
      y && /* @__PURE__ */ r(oe, { title: "Delete", children: /* @__PURE__ */ r(j, { size: "small", color: "error", onClick: (I) => {
        I.stopPropagation(), ne(u);
      }, children: /* @__PURE__ */ r(bt, { fontSize: "small" }) }) })
    ] })
  }, Ye = (u) => u.headerFilter === !1 ? { ...u, filterable: !1 } : u.headerFilter && u.lookupKey ? { ...u, type: "singleSelect", valueOptions: (xe[u.lookupKey] || []).map((I) => I.value) } : u, we = i.map(Ye), Je = Ce ? [...we, Ce] : we;
  return /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ r(
      Rt,
      {
        title: e.title,
        subtitle: e.subtitle,
        action: (e.gridActions || e.creatable) && /* @__PURE__ */ f(z, { direction: "row", spacing: 1, children: [
          e.gridActions && /* @__PURE__ */ r(e.gridActions, { onRefresh: v }),
          e.creatable && /* @__PURE__ */ f(D, { variant: "contained", startIcon: /* @__PURE__ */ r(ft, {}), onClick: () => m(`/${t}/new`), children: [
            "New ",
            e.title
          ] })
        ] })
      }
    ),
    Z && /* @__PURE__ */ r(C, { sx: { mb: 2, color: "error.main", fontSize: 14 }, children: (Z == null ? void 0 : Z.message) || "Failed to load data." }),
    /* @__PURE__ */ r(Nt, { filters: Ge, filterValues: He, onFilterChange: Be, combos: xe }),
    /* @__PURE__ */ r(
      ut,
      {
        rows: ve,
        columns: Je,
        loading: Qe || Xe,
        getRowId: (u) => u.id,
        rowCount: Ze,
        paginationMode: "server",
        paginationModel: { page: F, pageSize: R },
        pageSizeOptions: c,
        onPaginationModelChange: (u) => {
          $(u.page), U(u.pageSize);
        },
        disableRowSelectionOnClick: !0,
        filterMode: "server",
        filterModel: A,
        onFilterModelChange: (u) => {
          L(u), $(0);
        },
        slots: { footer: _t },
        slotProps: { footer: { onRefresh: v } },
        onRowDoubleClick: ({ row: u }) => m(`/${t}/${u.id}`),
        sx: {
          height: l,
          bgcolor: "background.paper",
          borderRadius: 2,
          "& .MuiDataGrid-row": { cursor: "pointer" }
        }
      }
    ),
    /* @__PURE__ */ r(
      Et,
      {
        open: !!P,
        title: `Delete ${e.title}`,
        message: `Delete "${(P == null ? void 0 : P.title) || (P == null ? void 0 : P.name) || (P == null ? void 0 : P.id)}"? This cannot be undone.`,
        confirmLabel: "Delete",
        danger: !0,
        loading: We,
        onClose: () => ne(null),
        onConfirm: qe
      }
    )
  ] });
}
function Ot({ col: e, value: t, recordId: i, readOnly: n = !1 }) {
  const a = _(), o = e.itemModel, [l, c] = k(Array.isArray(t) ? t : []), [s, d] = k(null), [m, p] = k(null), [h, g] = k(null), v = e.formLabel ?? e.headerName ?? e.field, b = o.title.toLowerCase();
  if (H(() => {
    c(Array.isArray(t) ? t : []);
  }, [t]), !i)
    return /* @__PURE__ */ f(S, { variant: "caption", color: "text.secondary", children: [
      v,
      ": save the record first to manage ",
      b,
      "s."
    ] });
  const y = (F, $) => {
    c((R) => $ === "add" ? [...R, F] : R.map((U) => U.id === F.id ? { ...U, ...F } : U)), d(null);
  }, x = async (F) => {
    if (window.confirm(`Remove ${F.name || "this " + b}?`)) {
      g(F.id);
      try {
        await e.onDelete(F.id, i), c(($) => $.filter((R) => R.id !== F.id));
      } catch ($) {
        a.error($);
      } finally {
        g(null);
      }
    }
  }, w = e.renderCard || jt, A = e.renderDetail, L = !!A;
  return /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ f(z, { direction: "row", justifyContent: "space-between", alignItems: "center", sx: { mb: 1 }, children: [
      /* @__PURE__ */ f(S, { variant: "subtitle2", children: [
        v,
        " (",
        l.length,
        ")"
      ] }),
      !n && /* @__PURE__ */ f(D, { size: "small", startIcon: /* @__PURE__ */ r(vt, {}), onClick: () => d({ mode: "add", item: null }), children: [
        "Add ",
        b
      ] })
    ] }),
    l.length === 0 && /* @__PURE__ */ f(S, { variant: "body2", color: "text.secondary", children: [
      "No ",
      b,
      "s yet."
    ] }),
    /* @__PURE__ */ r(q, { container: !0, spacing: 1.5, children: l.map((F) => /* @__PURE__ */ r(q, { item: !0, xs: e.cardXs ?? 12, sm: e.cardSm ?? 6, children: /* @__PURE__ */ r(
      ot,
      {
        variant: "outlined",
        onClick: L ? () => p(F) : void 0,
        sx: L ? { cursor: "pointer", transition: "box-shadow .15s", "&:hover": { boxShadow: 3 } } : void 0,
        children: /* @__PURE__ */ r(lt, { sx: { pb: 1, "&:last-child": { pb: 1 } }, children: /* @__PURE__ */ f(z, { direction: "row", justifyContent: "space-between", alignItems: "flex-start", children: [
          w(F),
          !n && /* @__PURE__ */ f(z, { direction: "row", children: [
            /* @__PURE__ */ r(j, { size: "small", onClick: ($) => {
              $.stopPropagation(), d({ mode: "edit", item: F });
            }, children: /* @__PURE__ */ r(xt, { fontSize: "small" }) }),
            /* @__PURE__ */ r(j, { size: "small", color: "error", disabled: h === F.id, onClick: ($) => {
              $.stopPropagation(), x(F);
            }, children: h === F.id ? /* @__PURE__ */ r(M, { size: 16 }) : /* @__PURE__ */ r(Ve, { fontSize: "small" }) })
          ] })
        ] }) })
      }
    ) }, F.id)) }),
    !n && s && /* @__PURE__ */ r(Wt, { model: o, mode: s.mode, item: s.item, parentId: i, onClose: () => d(null), onSaved: y }),
    m && /* @__PURE__ */ f(B, { open: !0, onClose: () => p(null), maxWidth: "sm", fullWidth: !0, children: [
      /* @__PURE__ */ r(ie, { children: m.name || `${o.title} #${m.id}` }),
      /* @__PURE__ */ r(Q, { dividers: !0, children: A(m) }),
      /* @__PURE__ */ r(X, { sx: { px: 3, pb: 2 }, children: /* @__PURE__ */ r(D, { onClick: () => p(null), children: "Close" }) })
    ] })
  ] });
}
function jt(e) {
  const t = [e.type, e.breed, e.age != null ? `${e.age} yr` : null, e.gender].filter(Boolean).join(" · ");
  return /* @__PURE__ */ f(z, { direction: "row", spacing: 1.5, alignItems: "center", children: [
    /* @__PURE__ */ r(De, { src: e.photoUrl || void 0, sx: { width: 40, height: 40 }, children: (e.name || "?").charAt(0) }),
    /* @__PURE__ */ f(C, { children: [
      /* @__PURE__ */ r(S, { variant: "body2", fontWeight: 600, children: e.name || `#${e.id}` }),
      t && /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", children: t })
    ] })
  ] });
}
function Wt({ model: e, mode: t, item: i, parentId: n, onClose: a, onSaved: o }) {
  const l = _(), c = t === "add", s = me({
    initialValues: e.getDefaultValues(i ?? {}),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validateOnChange: !1,
    onSubmit: async (d, { setSubmitting: m }) => {
      try {
        const p = await e.save(e.serialize(d), { isNew: c, parentId: n });
        o((p == null ? void 0 : p.data) ?? p, t);
      } catch (p) {
        l.error(p);
      } finally {
        m(!1);
      }
    }
  });
  return /* @__PURE__ */ f(B, { open: !0, onClose: a, maxWidth: "sm", fullWidth: !0, children: [
    /* @__PURE__ */ r(ie, { children: c ? `Add ${e.title.toLowerCase()}` : `Edit ${e.title.toLowerCase()}` }),
    /* @__PURE__ */ r(Q, { dividers: !0, children: /* @__PURE__ */ r(
      ge,
      {
        model: e,
        values: s.values,
        errors: s.errors,
        touched: s.touched,
        showAllErrors: s.submitCount > 0,
        onChange: (d, m) => s.setFieldValue(d, m),
        onBlur: (d) => s.setFieldTouched(d, !0)
      }
    ) }),
    /* @__PURE__ */ f(X, { sx: { px: 3, pb: 2 }, children: [
      /* @__PURE__ */ r(D, { onClick: a, disabled: s.isSubmitting, children: "Cancel" }),
      /* @__PURE__ */ r(D, { variant: "contained", onClick: s.submitForm, disabled: s.isSubmitting, children: s.isSubmitting ? /* @__PURE__ */ r(M, { size: 18 }) : "Save" })
    ] })
  ] });
}
function qt({ col: e, value: t, onChange: i, label: n, disabled: a, height: o = 160 }) {
  const l = _(), c = At(), [s, d] = k(!1), m = async (p) => {
    var g, v;
    const h = (g = p.target.files) == null ? void 0 : g[0];
    if (p.target.value = "", !!h) {
      d(!0);
      try {
        const b = new FormData();
        b.append((e == null ? void 0 : e.uploadField) ?? "photo", h);
        const y = await c(b, e), x = ((v = y == null ? void 0 : y.data) == null ? void 0 : v.url) || (y == null ? void 0 : y.url) || (typeof y == "string" ? y : null);
        if (!x) throw new Error("Upload failed");
        i(x), l.success("Image uploaded");
      } catch (b) {
        l.error(b);
      } finally {
        d(!1);
      }
    }
  };
  return /* @__PURE__ */ f(C, { children: [
    n && /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 0.5 }, children: n }),
    t ? /* @__PURE__ */ f(C, { sx: { position: "relative", display: "inline-block", maxWidth: "100%" }, children: [
      /* @__PURE__ */ r(
        C,
        {
          component: "img",
          src: t,
          alt: "",
          sx: { maxWidth: "100%", maxHeight: o, borderRadius: 1.5, display: "block", objectFit: "cover", border: "1px solid", borderColor: "divider" }
        }
      ),
      !a && /* @__PURE__ */ r(
        j,
        {
          size: "small",
          onClick: () => i(""),
          sx: { position: "absolute", top: 4, right: 4, bgcolor: "rgba(0,0,0,0.55)", color: "#fff", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" } },
          children: /* @__PURE__ */ r(Ve, { fontSize: "small" })
        }
      )
    ] }) : /* @__PURE__ */ f(
      D,
      {
        component: "label",
        variant: "outlined",
        startIcon: s ? /* @__PURE__ */ r(M, { size: 16 }) : /* @__PURE__ */ r(Ct, {}),
        disabled: a || s,
        sx: { textTransform: "none" },
        children: [
          s ? "Uploading…" : "Upload image",
          /* @__PURE__ */ r("input", { hidden: !0, type: "file", accept: "image/*", onChange: m, disabled: a })
        ]
      }
    ),
    t && !a && /* @__PURE__ */ r(z, { direction: "row", sx: { mt: 0.5 }, children: /* @__PURE__ */ f(D, { component: "label", size: "small", sx: { textTransform: "none" }, disabled: s, children: [
      "Replace",
      /* @__PURE__ */ r("input", { hidden: !0, type: "file", accept: "image/*", onChange: m, disabled: a })
    ] }) })
  ] });
}
async function Kt(e, t) {
  const i = await new Promise((l, c) => {
    const s = new Image();
    s.crossOrigin = "anonymous", s.onload = () => l(s), s.onerror = c, s.src = e;
  }), n = document.createElement("canvas");
  n.width = Math.round(t.width), n.height = Math.round(t.height), n.getContext("2d").drawImage(
    i,
    t.x,
    t.y,
    t.width,
    t.height,
    0,
    0,
    t.width,
    t.height
  );
  const o = await new Promise((l) => n.toBlob(l, "image/jpeg", 0.9));
  return new File([o], "upload.jpg", { type: "image/jpeg" });
}
function Gt({ src: e, aspect: t = 1, onCancel: i, onCropped: n }) {
  const [a, o] = k({ x: 0, y: 0 }), [l, c] = k(1), [s, d] = k(null), [m, p] = k(!1), h = $e((v, b) => d(b), []);
  return /* @__PURE__ */ f(B, { open: !0, onClose: m ? void 0 : i, maxWidth: "sm", fullWidth: !0, children: [
    /* @__PURE__ */ f(Q, { sx: { p: 0 }, children: [
      /* @__PURE__ */ r(C, { sx: { position: "relative", width: "100%", height: 380, bgcolor: "#111" }, children: /* @__PURE__ */ r(
        kt,
        {
          image: e,
          crop: a,
          zoom: l,
          aspect: t,
          onCropChange: o,
          onZoomChange: c,
          onCropComplete: h,
          objectFit: "contain"
        }
      ) }),
      /* @__PURE__ */ f(z, { direction: "row", spacing: 2, alignItems: "center", sx: { px: 3, py: 2 }, children: [
        /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", children: "Zoom" }),
        /* @__PURE__ */ r(st, { min: 1, max: 3, step: 0.05, value: l, onChange: (v, b) => c(b) })
      ] })
    ] }),
    /* @__PURE__ */ f(X, { sx: { px: 3, pb: 2 }, children: [
      /* @__PURE__ */ r(D, { onClick: i, disabled: m, children: "Cancel" }),
      /* @__PURE__ */ r(D, { variant: "contained", onClick: async () => {
        if (s) {
          p(!0);
          try {
            n(await Kt(e, s));
          } finally {
            p(!1);
          }
        }
      }, disabled: m || !s, children: m ? /* @__PURE__ */ r(M, { size: 20 }) : "Crop & upload" })
    ] })
  ] });
}
const Ut = { email: "email", number: "number", date: "date", datetime: "datetime-local" }, Ht = /* @__PURE__ */ new Set(["date", "datetime"]);
function Bt({ col: e, value: t, label: i, disabled: n, recordId: a, onChange: o }) {
  const l = _(), [c, s] = k(!1), [d, m] = k(null), p = e.imageVariant || "avatar", h = e.aspect ?? (p === "cover" ? 16 / 6 : 1), g = (x) => {
    var A;
    const w = (A = x.target.files) == null ? void 0 : A[0];
    if (x.target.value = "", !!w) {
      if (!a) {
        l.error("Save the record first, then upload a photo.");
        return;
      }
      if (!e.upload) {
        l.error("No upload handler configured.");
        return;
      }
      m(URL.createObjectURL(w));
    }
  }, v = async (x) => {
    m(null), s(!0);
    try {
      const w = await e.upload(x, a);
      o(e.field, w), l.success("Photo uploaded");
    } catch (w) {
      l.error(w);
    } finally {
      s(!1);
    }
  }, b = /* @__PURE__ */ r("input", { hidden: !0, type: "file", accept: "image/*", disabled: n, onChange: g }), y = d && /* @__PURE__ */ r(Gt, { src: d, aspect: h, onCancel: () => m(null), onCropped: v });
  return p === "cover" ? /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 1 }, children: i }),
    /* @__PURE__ */ f(C, { component: "label", sx: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      aspectRatio: "16 / 6",
      borderRadius: 2,
      border: "1px dashed",
      borderColor: "divider",
      overflow: "hidden",
      position: "relative",
      bgcolor: "action.hover",
      cursor: n ? "default" : "pointer",
      backgroundImage: t ? `url(${t})` : "none",
      backgroundSize: "cover",
      backgroundPosition: "center",
      transition: "border-color .15s",
      "&:hover": { borderColor: n ? "divider" : "primary.main" }
    }, children: [
      c ? /* @__PURE__ */ r(M, { size: 22 }) : !t && /* @__PURE__ */ f(z, { alignItems: "center", spacing: 0.5, sx: { color: "text.disabled" }, children: [
        /* @__PURE__ */ r(le, {}),
        /* @__PURE__ */ r(S, { variant: "caption", children: "Upload cover" })
      ] }),
      b
    ] }),
    y
  ] }) : /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 1 }, children: i }),
    /* @__PURE__ */ f(C, { component: "label", sx: { display: "inline-flex", position: "relative", cursor: n ? "default" : "pointer" }, children: [
      /* @__PURE__ */ r(
        De,
        {
          src: t || void 0,
          variant: "rounded",
          sx: { width: 96, height: 96, bgcolor: "action.hover", color: "text.disabled", border: "1px solid", borderColor: "divider" }
        }
      ),
      !n && /* @__PURE__ */ r(C, { sx: {
        position: "absolute",
        right: -6,
        bottom: -6,
        width: 30,
        height: 30,
        borderRadius: "50%",
        bgcolor: "primary.main",
        color: "#1E1E1E",
        display: "grid",
        placeItems: "center",
        border: "2px solid #fff"
      }, children: c ? /* @__PURE__ */ r(M, { size: 14 }) : /* @__PURE__ */ r(le, { sx: { fontSize: 16 } }) }),
      b
    ] }),
    y
  ] });
}
function Qt({ col: e, value: t, label: i, disabled: n, recordId: a, onChange: o }) {
  const l = _(), [c, s] = k(!1), d = Array.isArray(t) ? t : [], m = async (h) => {
    const g = Array.from(h.target.files || []);
    if (h.target.value = "", !g.length) return;
    if (!a) {
      l.error("Save the record first, then add photos.");
      return;
    }
    if (!e.upload) {
      l.error("No upload handler configured.");
      return;
    }
    s(!0);
    const v = [];
    let b = 0;
    for (const y of g)
      try {
        const x = await e.upload(y, a);
        v.push({ id: (x == null ? void 0 : x.id) ?? `tmp-${v.length}-${Date.now()}`, imageUrl: (x == null ? void 0 : x.url) ?? x });
      } catch {
        b += 1;
      }
    s(!1), v.length && o(e.field, [...d, ...v]), b ? l.error(`${v.length} of ${g.length} uploaded, ${b} failed`) : l.success(g.length > 1 ? `${v.length} photos uploaded` : "Photo uploaded");
  }, p = async (h) => {
    if (e.onDelete)
      try {
        await e.onDelete(h.id, a), o(e.field, d.filter((g) => g.id !== h.id)), l.success("Photo removed");
      } catch (g) {
        l.error(g);
      }
  };
  return /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ f(z, { direction: "row", alignItems: "center", justifyContent: "space-between", sx: { mb: 1 }, children: [
      /* @__PURE__ */ f(S, { variant: "caption", color: "text.secondary", children: [
        i,
        " (",
        d.length,
        ")"
      ] }),
      !n && /* @__PURE__ */ f(C, { component: "label", sx: { cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 0.5, color: "primary.main" }, children: [
        c ? /* @__PURE__ */ r(M, { size: 14 }) : /* @__PURE__ */ r(le, { sx: { fontSize: 18 } }),
        /* @__PURE__ */ r(S, { variant: "caption", fontWeight: 600, children: "Add photos" }),
        /* @__PURE__ */ r("input", { hidden: !0, type: "file", accept: "image/*", multiple: !0, disabled: c, onChange: m })
      ] })
    ] }),
    d.length === 0 && /* @__PURE__ */ r(S, { variant: "caption", color: "text.disabled", children: "No photos yet — you can select several at once." }),
    /* @__PURE__ */ r(C, { sx: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 1 }, children: d.map((h) => /* @__PURE__ */ r(C, { sx: {
      position: "relative",
      pt: "100%",
      borderRadius: 1.5,
      overflow: "hidden",
      border: "1px solid",
      borderColor: "divider",
      backgroundImage: `url(${h.imageUrl})`,
      backgroundSize: "cover",
      backgroundPosition: "center"
    }, children: !n && /* @__PURE__ */ r(C, { component: "button", type: "button", onClick: () => p(h), "aria-label": "Remove photo", sx: {
      position: "absolute",
      top: 3,
      right: 3,
      width: 22,
      height: 22,
      borderRadius: "50%",
      border: 0,
      cursor: "pointer",
      display: "grid",
      placeItems: "center",
      bgcolor: "rgba(0,0,0,0.55)",
      color: "#fff",
      "&:hover": { bgcolor: "rgba(0,0,0,0.8)" }
    }, children: /* @__PURE__ */ r(St, { sx: { fontSize: 14 } }) }) }, h.id)) })
  ] });
}
const Xt = (e) => {
  const t = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(e ?? "").trim());
  if (!t) return "";
  let i = Number(t[1]);
  const n = t[3].toUpperCase();
  return n === "PM" && i !== 12 && (i += 12), n === "AM" && i === 12 && (i = 0), `${String(i).padStart(2, "0")}:${t[2]}`;
}, Zt = (e) => {
  const t = /^(\d{2}):(\d{2})$/.exec(String(e ?? "").trim());
  if (!t) return "";
  const i = Number(t[1]), n = i < 12 ? "AM" : "PM";
  return `${i === 0 ? 12 : i > 12 ? i - 12 : i}:${t[2]} ${n}`;
}, K = /* @__PURE__ */ new Map();
function Yt({ col: e, value: t, onChange: i, onBlur: n, label: a, disabled: o, error: l }) {
  const c = _(), s = je(), d = e.lookupKey, m = `${d}:${e.useCode ? "code" : "value"}`, [p, h] = k(() => K.get(m) ?? null);
  H(() => {
    if (!d || K.has(m)) return;
    let x = !0;
    return Promise.resolve(s(d, { limit: 200 })).then((w) => {
      const A = ((w == null ? void 0 : w.data) ?? w ?? []).map((L) => ({ value: e.useCode ? L.code : L.value, label: L.value })).filter((L) => L.value != null && L.value !== "");
      K.set(m, A), x && h(A);
    }).catch((w) => {
      x && (h([]), c.error(w));
    }), () => {
      x = !1;
    };
  }, [m]);
  const g = p === null, v = p ?? [], b = t && !v.some((x) => x.value === t);
  return /* @__PURE__ */ f(ce, { size: "small", fullWidth: !0, error: !!l, disabled: o || g, children: [
    /* @__PURE__ */ r(Te, { children: a }),
    /* @__PURE__ */ r(
      Le,
      {
        value: t ?? "",
        label: a,
        onChange: (x) => i(e.field, x.target.value),
        onBlur: () => n == null ? void 0 : n(e.field),
        children: [...b ? [{ value: t, label: t }] : [], ...v].map((x) => /* @__PURE__ */ r(ee, { value: x.value, children: x.label }, x.value))
      }
    ),
    /* @__PURE__ */ r(de, { children: l ?? (g ? "Loading…" : b ? "Not in the current list — kept as-is" : " ") })
  ] });
}
function Jt({ col: e, value: t, onChange: i, label: n, disabled: a, error: o }) {
  const l = _(), c = je(), s = e.lookupKey, d = `${s}:${e.useCode ? "code" : "value"}`, [m, p] = k(() => K.get(d) ?? null);
  H(() => {
    if (!s || K.has(d)) return;
    let b = !0;
    return Promise.resolve(c(s, { limit: 200 })).then((y) => {
      const x = ((y == null ? void 0 : y.data) ?? y ?? []).map((w) => ({ value: e.useCode ? w.code : w.value, label: w.value })).filter((w) => w.value != null && w.value !== "");
      K.set(d, x), b && p(x);
    }).catch((y) => {
      b && (p([]), l.error(y));
    }), () => {
      b = !1;
    };
  }, [d]);
  const h = Array.isArray(t) ? t : [], g = m ?? [], v = (b) => {
    i(e.field, h.includes(b) ? h.filter((y) => y !== b) : [...h, b]);
  };
  return /* @__PURE__ */ f(ce, { component: "fieldset", error: !!o, disabled: a, sx: { width: "100%" }, children: [
    /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 0.5 }, children: n }),
    m === null && /* @__PURE__ */ r(S, { variant: "caption", color: "text.disabled", children: "Loading…" }),
    m !== null && g.length === 0 && /* @__PURE__ */ f(S, { variant: "caption", color: "text.disabled", children: [
      "No options configured — add values under Lookups → ",
      s,
      "."
    ] }),
    /* @__PURE__ */ r(C, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, columnGap: 2 }, children: g.map((b) => /* @__PURE__ */ r(
      Pe,
      {
        label: b.label,
        control: /* @__PURE__ */ r(
          Me,
          {
            size: "small",
            checked: h.includes(b.value),
            disabled: a,
            onChange: () => v(b.value)
          }
        )
      },
      b.value
    )) }),
    /* @__PURE__ */ r(de, { children: o ?? e.helperText ?? " " })
  ] });
}
function ei({ col: e, values: t, label: i }) {
  const [n, a] = k(null), [o, l] = k(!1), [c, s] = k(null);
  return /* @__PURE__ */ f(C, { children: [
    /* @__PURE__ */ f(z, { direction: "row", alignItems: "center", spacing: 1, sx: { mb: 1 }, children: [
      /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", children: i }),
      /* @__PURE__ */ r(C, { component: "button", type: "button", onClick: async () => {
        l(!0), s(null);
        try {
          a(await e.preview(t));
        } catch (m) {
          s((m == null ? void 0 : m.message) ?? "Preview failed");
        } finally {
          l(!1);
        }
      }, disabled: o, sx: {
        border: 0,
        background: "none",
        cursor: "pointer",
        p: 0,
        color: "primary.main",
        font: "inherit",
        fontSize: 12,
        fontWeight: 600
      }, children: o ? "Rendering…" : n ? "Refresh" : "Show preview" })
    ] }),
    c && /* @__PURE__ */ r(S, { variant: "caption", color: "error", children: c }),
    n && /* @__PURE__ */ f(C, { sx: { border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }, children: [
      /* @__PURE__ */ f(C, { sx: { px: 2, py: 1, bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider" }, children: [
        /* @__PURE__ */ r(S, { variant: "caption", color: "text.secondary", children: "Subject" }),
        /* @__PURE__ */ r(S, { variant: "body2", fontWeight: 600, children: n.subject })
      ] }),
      /* @__PURE__ */ r(
        C,
        {
          sx: { p: 2, bgcolor: "#fff", color: "#000", overflowX: "auto" },
          dangerouslySetInnerHTML: { __html: n.html }
        }
      )
    ] }),
    !n && !o && !c && /* @__PURE__ */ r(S, { variant: "caption", color: "text.disabled", children: "Renders the subject and body above against sample data — nothing is sent." })
  ] });
}
const ti = {
  time: (e, t, i, n, a, o, l) => /* @__PURE__ */ r(
    te,
    {
      size: "small",
      fullWidth: !0,
      label: a,
      type: "time",
      value: Xt(t),
      disabled: o,
      InputLabelProps: { shrink: !0 },
      onChange: (c) => i(e.field, Zt(c.target.value)),
      onBlur: () => n == null ? void 0 : n(e.field),
      error: !!l,
      helperText: l ?? " "
    }
  ),
  boolean: (e, t, i, n, a, o) => /* @__PURE__ */ r(
    Pe,
    {
      label: a,
      control: /* @__PURE__ */ r(
        Me,
        {
          checked: !!t,
          disabled: o,
          onChange: (l) => i(e.field, l.target.checked),
          onBlur: () => n == null ? void 0 : n(e.field)
        }
      )
    }
  ),
  select: (e, t, i, n, a, o, l) => /* @__PURE__ */ f(ce, { size: "small", fullWidth: !0, error: !!l, disabled: o, children: [
    /* @__PURE__ */ r(Te, { children: a }),
    /* @__PURE__ */ r(
      Le,
      {
        value: t ?? "",
        label: a,
        onChange: (c) => i(e.field, c.target.value),
        onBlur: () => n == null ? void 0 : n(e.field),
        children: (e.options ?? []).map((c) => /* @__PURE__ */ r(ee, { value: c.value, children: c.label }, c.value))
      }
    ),
    /* @__PURE__ */ r(de, { children: l ?? " " })
  ] })
}, ii = (e, t, i, n, a, o, l) => /* @__PURE__ */ r(
  te,
  {
    size: "small",
    fullWidth: !0,
    label: a,
    type: Ut[e.type] ?? "text",
    value: t ?? "",
    disabled: o,
    multiline: e.type === "textarea",
    rows: e.type === "textarea" ? e.rows ?? 3 : void 0,
    inputProps: e.type === "number" ? { step: e.step ?? "any" } : void 0,
    InputLabelProps: Ht.has(e.type) ? { shrink: !0 } : void 0,
    onChange: (c) => i(e.field, c.target.value),
    onBlur: () => n == null ? void 0 : n(e.field),
    error: !!l,
    helperText: l ?? " "
  }
);
function ni({ col: e, value: t, values: i, onChange: n, onBlur: a, error: o, recordId: l, readOnly: c }) {
  const s = e.formLabel ?? e.headerName ?? e.field, d = !!e.readOnly || !!c, m = Dt(e.type);
  return m ? /* @__PURE__ */ r(
    m,
    {
      col: e,
      value: t,
      values: i,
      onChange: n,
      onBlur: a,
      label: s,
      disabled: d,
      readOnly: d,
      error: o,
      recordId: l
    }
  ) : e.type === "image" ? /* @__PURE__ */ r(Bt, { col: e, value: t, label: s, disabled: d, recordId: l, onChange: n }) : e.type === "lookup" ? /* @__PURE__ */ r(Yt, { col: e, value: t, onChange: n, onBlur: a, label: s, disabled: d, error: o }) : e.type === "multilookup" ? /* @__PURE__ */ r(Jt, { col: e, value: t, onChange: n, label: s, disabled: d, error: o }) : e.type === "preview" ? /* @__PURE__ */ r(ei, { col: e, values: i, label: s }) : e.type === "gallery" ? /* @__PURE__ */ r(Qt, { col: e, value: t, label: s, disabled: d, recordId: l, onChange: n }) : e.type === "collection" ? /* @__PURE__ */ r(Ot, { col: e, value: t, recordId: l, readOnly: d }) : e.type === "imageUpload" ? /* @__PURE__ */ r(qt, { col: e, value: t, onChange: (h) => n(e.field, h), label: s, disabled: d }) : (ti[e.type] ?? ii)(e, t, n, a, s, d, o);
}
function ge({ model: e, values: t, errors: i, touched: n = {}, showAllErrors: a = !1, onChange: o, onBlur: l, readOnly: c = !1 }) {
  const s = e.getFormSections(), d = s.length === 1 && s[0].section === "Details", m = e.sectionSpan || {}, p = (g) => typeof g.showIf == "function" ? g.showIf(t) : !0, h = (g) => /* @__PURE__ */ r(q, { container: !0, spacing: 2.5, children: g.filter(p).map((v) => {
    const b = a || n[v.field] ? i[v.field] ?? null : null;
    return /* @__PURE__ */ r(q, { item: !0, xs: v.formXs ?? 12, sm: v.formSm ?? 6, children: /* @__PURE__ */ r(ni, { col: v, value: t[v.field], values: t, onChange: o, onBlur: l, error: b, recordId: t.id, readOnly: c }) }, v.field);
  }) });
  return d ? /* @__PURE__ */ r(C, { sx: { pt: 0.5 }, children: h(s[0].fields) }) : /* @__PURE__ */ r(q, { container: !0, spacing: 2.5, alignItems: "stretch", children: s.map(({ section: g, fields: v }) => /* @__PURE__ */ r(q, { item: !0, xs: 12, md: m[g] ?? 12, children: /* @__PURE__ */ f(Ne, { elevation: 0, sx: { borderRadius: 3, border: "1px solid", borderColor: "divider", height: "100%", overflow: "hidden" }, children: [
    /* @__PURE__ */ r(S, { variant: "subtitle1", fontWeight: 700, sx: { px: 3, py: 2 }, children: g }),
    /* @__PURE__ */ r(ct, {}),
    /* @__PURE__ */ r(C, { sx: { p: 3 }, children: h(v) })
  ] }) }, g)) });
}
function Mi({ model: e }) {
  const { id: t } = dt(), i = Re(), n = ue(), { load: a, save: o } = he(), l = t === "new", c = `/${e.api}`, { data: s, isLoading: d, refetch: m } = pe({
    queryKey: [e.api, "detail", t],
    queryFn: () => a(e.api, t).then((y) => (y == null ? void 0 : y.data) ?? y),
    enabled: !l
  }), p = l ? {} : s ?? {}, h = me({
    initialValues: e.getDefaultValues(p),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validate: e.validateFn ?? void 0,
    validateOnChange: !1,
    onSubmit: async (y, { setSubmitting: x, setFieldError: w }) => {
      try {
        e.save ? await e.save(e.serialize(y), { isNew: l, raw: y }) : await o(e.api, e.serialize(y)), n.invalidateQueries({ queryKey: [e.api] }), i(c);
      } catch (A) {
        w("_form", (A == null ? void 0 : A.message) ?? "Save failed");
      } finally {
        x(!1);
      }
    }
  });
  if (!(l || !d && String(h.values.id ?? "") === String(p.id ?? ""))) return /* @__PURE__ */ r(Vt, {});
  const v = e.formActions, b = e.headerActions;
  return /* @__PURE__ */ f(C, { sx: { width: "100%", pb: 6 }, children: [
    /* @__PURE__ */ f(
      z,
      {
        direction: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.5,
        sx: { position: "sticky", top: { xs: 56, sm: 64 }, zIndex: 2, bgcolor: "background.default", py: 2, mb: 1 },
        children: [
          /* @__PURE__ */ f(z, { direction: "row", alignItems: "center", spacing: 1, sx: { minWidth: 0 }, children: [
            /* @__PURE__ */ r(j, { onClick: () => i(c), size: "small", children: /* @__PURE__ */ r(wt, {}) }),
            /* @__PURE__ */ r(S, { variant: "h5", noWrap: !0, children: l ? `New ${e.title}` : e.getDialogTitle(p) })
          ] }),
          /* @__PURE__ */ f(z, { direction: "row", spacing: 1, alignItems: "center", children: [
            v && /* @__PURE__ */ r(v, { row: p, onClose: () => i(c), onRefresh: m }),
            /* @__PURE__ */ r(D, { onClick: () => i(c), disabled: h.isSubmitting, children: "Cancel" }),
            e.editable && /* @__PURE__ */ r(D, { variant: "contained", onClick: h.submitForm, disabled: h.isSubmitting, sx: { minWidth: 96 }, children: h.isSubmitting ? /* @__PURE__ */ r(M, { size: 20 }) : "Save" })
          ] })
        ]
      }
    ),
    h.errors._form && /* @__PURE__ */ r(se, { severity: "error", sx: { mb: 2 }, children: h.errors._form }),
    !l && b && /* @__PURE__ */ r(Ne, { elevation: 0, sx: { p: 2, mb: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }, children: /* @__PURE__ */ r(b, { row: p, onRefresh: m }) }),
    /* @__PURE__ */ r(
      ge,
      {
        model: e,
        values: h.values,
        errors: h.errors,
        touched: h.touched,
        showAllErrors: h.submitCount > 0,
        onChange: (y, x) => h.setFieldValue(y, x),
        onBlur: (y) => h.setFieldTouched(y, !0),
        readOnly: !e.editable
      }
    )
  ] });
}
function Ni({ model: e, row: t, onClose: i, onRefresh: n }) {
  const a = ue(), { load: o, save: l } = he(), c = e.loadDetail && !!(t != null && t.id), { data: s, isLoading: d } = pe({
    queryKey: [e.api, "detail", t == null ? void 0 : t.id],
    queryFn: () => o(e.api, t.id).then((g) => (g == null ? void 0 : g.data) ?? g),
    enabled: c
  }), m = (c ? s : null) ?? t ?? {}, p = me({
    initialValues: e.getDefaultValues(m),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validate: e.validateFn ?? void 0,
    validateOnChange: !1,
    validateOnBlur: !0,
    onSubmit: async (g, { setSubmitting: v, setFieldError: b }) => {
      try {
        const y = g.id == null;
        e.save ? await e.save(e.serialize(g), { isNew: y, raw: g }) : await l(e.api, e.serialize(g)), await a.invalidateQueries({ queryKey: [e.api] }), i();
      } catch (y) {
        const x = (y == null ? void 0 : y.message) ?? "Save failed";
        b("_form", x);
      } finally {
        v(!1);
      }
    }
  });
  if (!t) return null;
  const h = e.formActions;
  return /* @__PURE__ */ f(
    B,
    {
      open: !!t,
      onClose: i,
      maxWidth: "md",
      fullWidth: !0,
      PaperProps: { sx: { borderRadius: 3 } },
      children: [
        /* @__PURE__ */ r(ie, { sx: { fontWeight: 700 }, children: e.getDialogTitle(m) }),
        /* @__PURE__ */ r(Q, { dividers: !0, sx: { bgcolor: "background.default" }, children: c && d ? /* @__PURE__ */ r(C, { sx: { display: "flex", justifyContent: "center", py: 4 }, children: /* @__PURE__ */ r(M, {}) }) : /* @__PURE__ */ f(tt, { children: [
          p.errors._form && /* @__PURE__ */ r(se, { severity: "error", sx: { mb: 2 }, children: p.errors._form }),
          /* @__PURE__ */ r(
            ge,
            {
              model: e,
              values: p.values,
              errors: p.errors,
              touched: p.touched,
              showAllErrors: p.submitCount > 0,
              onChange: (g, v) => p.setFieldValue(g, v),
              onBlur: (g) => p.setFieldTouched(g, !0)
            }
          )
        ] }) }),
        /* @__PURE__ */ f(X, { sx: { px: 3, py: 1.5 }, children: [
          /* @__PURE__ */ r(D, { onClick: i, disabled: p.isSubmitting, children: e.editable ? "Cancel" : "Close" }),
          e.editable && /* @__PURE__ */ r(
            D,
            {
              variant: "contained",
              onClick: p.submitForm,
              disabled: p.isSubmitting || c && d,
              startIcon: p.isSubmitting ? /* @__PURE__ */ r(M, { size: 16 }) : null,
              children: p.isSubmitting ? "Saving…" : "Save"
            }
          ),
          h && /* @__PURE__ */ r(h, { row: m, onClose: i, onRefresh: n })
        ] })
      ]
    }
  );
}
export {
  Ot as CollectionField,
  Et as ConfirmDialog,
  Gt as CropDialog,
  Ti as EmptyState,
  ni as FormField,
  Pi as GridBase,
  Nt as GridToolbar,
  qt as ImageUploadField,
  Vt as Loading,
  Ni as ModelDialog,
  ge as ModelForm,
  wi as ModelKitProvider,
  Mi as ModelPage,
  Rt as PageHeader,
  Li as StatusChip,
  Ft as ToastProvider,
  Di as UiModel,
  Fi as configureFormats,
  Si as createApiClient,
  $t as createTokenStore,
  Ai as dateOnly,
  zt as dateTime,
  Dt as getFieldComponent,
  $i as getFieldType,
  Tt as isArrayFieldType,
  Pt as isSerializedFieldType,
  Lt as isValidatedFieldType,
  It as makeCrud,
  Ii as money,
  ki as multipart,
  T as registerFieldType,
  zi as registeredFieldTypes,
  Ci as restCrud,
  he as useCrud,
  At as useImageUploader,
  je as useLookupSource,
  fe as useModelKit,
  _ as useToast
};
//# sourceMappingURL=ui-kit.js.map
