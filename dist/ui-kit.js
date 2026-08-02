import { jsxs as p, jsx as n, Fragment as ht } from "react/jsx-runtime";
import { createContext as Re, useState as k, useCallback as Le, useContext as Oe, useMemo as We, useEffect as Q } from "react";
import { Snackbar as mt, Alert as fe, Stack as D, TextField as ne, MenuItem as ie, Button as T, InputAdornment as $e, IconButton as V, Dialog as X, DialogTitle as oe, DialogContent as Z, DialogContentText as ft, DialogActions as Y, CircularProgress as W, Box as w, Typography as S, Chip as gt, Paper as re, Tooltip as he, LinearProgress as bt, Grid as K, Card as yt, CardContent as xt, Avatar as Ne, Slider as vt, FormControl as ge, InputLabel as Ee, Select as Ve, FormHelperText as be, FormControlLabel as _e, Checkbox as je } from "@mui/material";
import Pe from "axios";
import * as G from "yup";
import { useNavigate as Ge, useParams as qe, useLocation as Ct } from "react-router-dom";
import { useQueryClient as ye, useQuery as xe } from "@tanstack/react-query";
import { DataGrid as wt, GridFooterContainer as St, GridPagination as Ft } from "@mui/x-data-grid";
import { alpha as P, createTheme as kt } from "@mui/material/styles";
import It from "@mui/icons-material/Add";
import At from "@mui/icons-material/Refresh";
import Dt from "@mui/icons-material/Edit";
import zt from "@mui/icons-material/Delete";
import Mt from "@mui/icons-material/Search";
import Ke from "@mui/icons-material/Close";
import Tt from "@mui/icons-material/InboxOutlined";
import { useFormik as ve } from "formik";
import { Add as $t, Edit as Pt, Delete as Be, CloudUpload as Rt, ArrowBack as Lt } from "@mui/icons-material";
import me from "@mui/icons-material/PhotoCamera";
import Ot from "react-easy-crop";
const He = Re(null);
function Wt({ children: e }) {
  const [t, i] = k({ open: !1, message: "", severity: "success" }), r = Le((a, l = "success") => i({ open: !0, message: a, severity: l }), []), o = {
    success: (a) => r(a, "success"),
    error: (a) => r(typeof a == "string" ? a : (a == null ? void 0 : a.message) || "Something went wrong", "error"),
    info: (a) => r(a, "info"),
    warning: (a) => r(a, "warning")
  };
  return /* @__PURE__ */ p(He.Provider, { value: o, children: [
    e,
    /* @__PURE__ */ n(
      mt,
      {
        open: t.open,
        autoHideDuration: 4e3,
        onClose: () => i((a) => ({ ...a, open: !1 })),
        anchorOrigin: { vertical: "bottom", horizontal: "center" },
        children: /* @__PURE__ */ n(fe, { severity: t.severity, variant: "filled", onClose: () => i((a) => ({ ...a, open: !1 })), children: t.message })
      }
    )
  ] });
}
const j = () => Oe(He);
function Nt({ client: e, connections: t = {} }) {
  const i = (o) => {
    const a = t[o];
    if (!a)
      throw new Error(`[ui-kit] No connection for "${o}". Add it to the connections map on <ModelKitProvider>.`);
    return a;
  }, r = () => {
    if (!e) throw new Error("[ui-kit] No axios client configured on <ModelKitProvider>.");
    return e;
  };
  return {
    list: (o, a = {}) => r().get(i(o), { params: a }),
    load: (o, a) => r().get(i(o), { params: { id: a } }),
    save: (o, { id: a, ...l } = {}) => a != null ? r().put(i(o), { id: a, ...l }) : r().post(i(o), l),
    deleteOne: (o, a) => r().delete(i(o), { data: { id: a } })
  };
}
function _i({ client: e, connections: t = {} }) {
  const i = (r) => t[r] ?? `/${r}`;
  return {
    list: (r, o = {}) => e.get(i(r), { params: o }),
    load: (r, o) => e.get(`${i(r)}/${o}`),
    save: (r, { id: o, ...a } = {}) => o != null ? e.put(`${i(r)}/${o}`, a) : e.post(i(r), a),
    deleteOne: (r, o) => e.delete(`${i(r)}/${o}`)
  };
}
const Ue = Re(null);
function ji({
  children: e,
  client: t = null,
  connections: i = {},
  crud: r = null,
  getLookupValues: o = null,
  uploadImage: a = null,
  toast: l = !0
}) {
  const d = We(() => ({
    // The framework's convention is always the base; a caller-supplied `crud`
    // overrides method by method, so `{ save }` alone keeps the default list,
    // load and deleteOne. Everything is resolved lazily, so a screen that never
    // hits the network works without a client at all.
    crud: { ...Nt({ client: t, connections: i }), ...r ?? {} },
    getLookupValues: o,
    uploadImage: a
  }), [t, i, r, o, a]), s = /* @__PURE__ */ n(Ue.Provider, { value: d, children: e });
  return l ? /* @__PURE__ */ n(Wt, { children: s }) : s;
}
function Ce() {
  const e = Oe(Ue);
  if (!e) throw new Error("[ui-kit] Wrap your app in <ModelKitProvider>.");
  return e;
}
function we(e) {
  const { crud: t } = Ce(), i = e == null ? void 0 : e.crud;
  return We(() => i ? { ...t, ...i } : t, [t, i]);
}
const Qe = (e, t) => () => Promise.reject({ message: `[ui-kit] \`${e}\` fields need \`${t}\` on <ModelKitProvider>.` });
function Xe() {
  const { getLookupValues: e } = Ce();
  return e ?? Qe("lookup/multilookup", "getLookupValues");
}
function Et() {
  const { uploadImage: e } = Ce();
  return e ?? Qe("imageUpload", "uploadImage");
}
function Vt({
  accessKey: e = "mk_access",
  refreshKey: t = "mk_refresh",
  extraKeys: i = [],
  storage: r = typeof localStorage < "u" ? localStorage : null
} = {}) {
  const o = /* @__PURE__ */ new Map(), a = (s) => r ? r.getItem(s) : o.get(s) ?? null, l = (s, u) => r ? r.setItem(s, u) : o.set(s, u), d = (s) => r ? r.removeItem(s) : o.delete(s);
  return {
    get access() {
      return a(e);
    },
    get refresh() {
      return a(t);
    },
    set(s, u) {
      s && l(e, s), u && l(t, u);
    },
    clear() {
      [e, t, ...i].forEach(d);
    }
  };
}
function Gi({
  baseURL: e = "",
  timeout: t = 2e4,
  tokens: i = Vt(),
  // Set to null to disable the refresh-and-retry behaviour entirely.
  refresh: r = { url: null, buildBody: (d) => ({ refreshToken: d }), pick: (d) => (d == null ? void 0 : d.data) ?? d },
  onUnauthorized: o = null,
  // Sent so the backend can render dates in the operator's zone. Set false to skip.
  sendTimezone: a = !0,
  headers: l = {}
} = {}) {
  const d = Pe.create({ baseURL: e, timeout: t, headers: l });
  return d.interceptors.request.use((s) => {
    const u = i.access;
    if (u && (s.headers.Authorization = `Bearer ${u}`), a) {
      const h = Intl.DateTimeFormat().resolvedOptions().timeZone;
      h && (s.headers["X-Timezone"] = h);
    }
    return s;
  }), d.interceptors.response.use(
    (s) => s.data,
    async (s) => {
      var h, f, x, b;
      const u = s.config;
      if (((h = s.response) == null ? void 0 : h.status) === 401 && u && !u._retried && (r != null && r.url) && i.refresh) {
        u._retried = !0;
        try {
          const { data: v } = await Pe.post(r.url, r.buildBody(i.refresh)), m = r.pick(v);
          return i.set(m.accessToken, m.refreshToken), u.headers.Authorization = `Bearer ${m.accessToken}`, d(u);
        } catch {
          return i.clear(), o == null || o(), Promise.reject({ message: "Session expired. Please sign in again." });
        }
      }
      return ((f = s.response) == null ? void 0 : f.status) === 401 && !(r != null && r.url) && (i.clear(), o == null || o()), (b = (x = s.response) == null ? void 0 : x.data) != null && b.error ? Promise.reject(s.response.data.error) : s.code === "ECONNABORTED" ? Promise.reject({ message: "Request timed out. Check your connection." }) : Promise.reject({ message: s.message || "Network error" });
    }
  ), d;
}
const qi = {
  headers: { "Content-Type": "multipart/form-data" },
  timeout: 12e4,
  transformRequest: (e) => e
}, H = { locale: "en-IN", currency: "INR" };
function Ki({ locale: e, currency: t } = {}) {
  e && (H.locale = e), t && (H.currency = t);
}
const Bi = (e) => new Intl.NumberFormat(H.locale, {
  style: "currency",
  currency: H.currency,
  maximumFractionDigits: 2
}).format(Number(e || 0)), _t = (e) => e ? new Date(e).toLocaleString(H.locale, { dateStyle: "medium", timeStyle: "short" }) : "—", Hi = (e) => e ? new Date(e).toLocaleDateString(H.locale, { dateStyle: "medium" }) : "—", _ = /* @__PURE__ */ new Map();
function $(e, t = {}) {
  if (!e) throw new Error("[ui-kit] registerFieldType needs a type name.");
  return _.set(e, {
    component: t.component ?? null,
    arrayValue: t.arrayValue ?? !1,
    validate: t.validate ?? !0,
    serialize: t.serialize ?? !0
  }), _.get(e);
}
const Ui = (e) => _.get(e) ?? null, jt = (e) => {
  var t;
  return ((t = _.get(e)) == null ? void 0 : t.component) ?? null;
}, Gt = (e) => {
  var t;
  return ((t = _.get(e)) == null ? void 0 : t.arrayValue) === !0;
}, qt = (e) => {
  var t;
  return ((t = _.get(e)) == null ? void 0 : t.validate) !== !1;
}, Kt = (e) => {
  var t;
  return ((t = _.get(e)) == null ? void 0 : t.serialize) !== !1;
}, Qi = () => Array.from(_.keys());
$("boolean", {});
$("number", {});
$("date", {});
$("datetime", {});
$("time", {});
$("email", {});
$("textarea", {});
$("select", {});
$("lookup", {});
$("multilookup", { arrayValue: !0 });
$("imageUpload", {});
$("image", { validate: !1 });
$("gallery", { arrayValue: !0, validate: !1, serialize: !1 });
$("collection", { arrayValue: !0, validate: !1, serialize: !1 });
$("preview", { validate: !1, serialize: !1 });
class Xi {
  constructor(t) {
    const {
      api: i,
      title: r = "",
      subtitle: o = "",
      columns: a = [],
      customFilters: l = [],
      gridActions: d = null,
      formActions: s = null,
      rowActions: u = null,
      dialogTitle: h = null,
      editable: f = !0,
      creatable: x,
      loadDetail: b = !1,
      validateFn: v = null,
      save: m = null,
      crud: y = null,
      sectionSpan: g = {},
      headerActions: F = null,
      limit: z = 50,
      height: M = 620,
      timestamps: C = !0,
      deletable: A,
      combos: R = [],
      labelFields: L = ["name", "title", "subject", "label"]
    } = t;
    Object.assign(this, {
      api: i,
      title: r,
      subtitle: o,
      columns: a,
      customFilters: l,
      gridActions: d,
      formActions: s,
      rowActions: u,
      dialogTitle: h,
      editable: f,
      loadDetail: b,
      validateFn: v,
      save: m,
      crud: y,
      sectionSpan: g,
      headerActions: F,
      limit: z,
      height: M,
      timestamps: C,
      combos: R,
      labelFields: L
    }), this.creatable = x ?? f, this.deletable = A ?? f;
  }
  // Created On / Modified On, appended rather than repeated in every model. A
  // model declaring either field keeps its own; `timestamps: false` opts out.
  _timestampColumns(t) {
    if (!this.timestamps) return [];
    const i = new Set(t.map((o) => o.field)), r = (o, a) => ({
      field: o,
      headerName: a,
      width: 165,
      readOnly: !0,
      hideInForm: !0,
      type: "date",
      filterable: !1,
      valueGetter: (l) => l ? new Date(l) : null,
      valueFormatter: (l) => l ? _t(l) : "—"
    });
    return [
      ...i.has("createdAt") ? [] : [r("createdAt", "Created On")],
      ...i.has("updatedAt") ? [] : [r("updatedAt", "Modified On")]
    ];
  }
  getGridColumns() {
    const t = this.columns.filter((i) => !i.hideInGrid);
    return [...t, ...this._timestampColumns(t)];
  }
  getFormFields() {
    return this.columns.filter((t) => t.field !== "__actions__" && !t.hideInForm);
  }
  getFormSections() {
    const t = [], i = /* @__PURE__ */ new Map();
    for (const r of this.getFormFields()) {
      const o = r.section || "Details";
      i.has(o) || (i.set(o, []), t.push(o)), i.get(o).push(r);
    }
    return t.map((r) => ({ section: r, fields: i.get(r) }));
  }
  getDefaultValues(t = {}) {
    const i = {};
    t.id != null && (i.id = t.id);
    for (const r of this.getFormFields()) {
      const o = r.formValue ? r.formValue(t) : t[r.field], a = o ?? r.defaultValue;
      if (Gt(r.type)) {
        i[r.field] = Array.isArray(a) ? a : [];
        continue;
      }
      switch (r.type) {
        case "boolean":
          i[r.field] = a ?? !1;
          break;
        case "number":
          i[r.field] = a != null ? String(a) : "";
          break;
        case "date": {
          const l = a ? new Date(a) : null;
          i[r.field] = l && !isNaN(l) ? l.toISOString().slice(0, 10) : "";
          break;
        }
        case "datetime": {
          const l = a ? new Date(a) : null;
          i[r.field] = l && !isNaN(l) ? l.toISOString().slice(0, 16) : "";
          break;
        }
        default:
          i[r.field] = a != null ? String(a) : "";
      }
    }
    return i;
  }
  getValidationSchema() {
    const t = {};
    for (const i of this.getFormFields()) {
      if (i.readOnly || !qt(i.type)) continue;
      const r = i.formLabel ?? i.headerName ?? i.field;
      let o;
      switch (i.type) {
        case "boolean":
          o = G.boolean();
          break;
        case "multilookup":
          o = G.array().of(G.string()), i.required && (o = o.min(1, `Select at least one ${r.toLowerCase()}`)), t[i.field] = o.label(r);
          continue;
        case "number":
          o = G.number().transform((a, l) => l === "" ? void 0 : Number(l)).typeError(`${r} must be a number`), i.min != null && (o = o.min(i.min, `Minimum value is ${i.min}`)), i.max != null && (o = o.max(i.max, `Maximum value is ${i.max}`));
          break;
        case "email":
          o = G.string().email("Invalid email address"), i.minLength != null && (o = o.min(i.minLength, `Minimum ${i.minLength} characters`)), i.maxLength != null && (o = o.max(i.maxLength, `Maximum ${i.maxLength} characters`));
          break;
        default:
          o = G.string(), i.minLength != null && (o = o.min(i.minLength, `Minimum ${i.minLength} characters`)), i.maxLength != null && (o = o.max(i.maxLength, `Maximum ${i.maxLength} characters`)), i.pattern && (o = o.matches(i.pattern, i.patternMessage ?? "Invalid format"));
      }
      o = o.label(r), i.required && i.showIf ? o = o.nullable().optional().test(
        "required-when-visible",
        `${r} is required`,
        function(a) {
          return !i.showIf(this.parent) || a != null && a !== "";
        }
      ) : i.required ? o = o.required(`${r} is required`) : i.type !== "boolean" && (o = o.nullable().optional()), t[i.field] = o;
    }
    return G.object(t);
  }
  getFieldValue(t, i) {
    if (t.formValue) return t.formValue(i);
    const r = i[t.field];
    return t.valueGetter ? t.valueGetter(r) : t.valueFormatter ? t.valueFormatter(r) : r ?? "—";
  }
  getDialogTitle(t) {
    if (this.dialogTitle) return this.dialogTitle(t);
    const r = this.labelFields.map((o) => t == null ? void 0 : t[o]).find((o) => o != null && o !== "") ?? (t != null && t.id ? `#${t.id}` : "");
    return `${this.title}${r ? ": " + r : ""}`;
  }
  serialize(t) {
    const i = {};
    t.id != null && (i.id = t.id);
    for (const r of this.getFormFields()) {
      if (r.readOnly || !Kt(r.type)) continue;
      let o = t[r.field];
      r.type === "number" && (o = o === "" ? null : Number(o)), i[r.field] = o;
    }
    return i;
  }
}
function Bt({ filter: e, value: t, onChange: i }) {
  const [r, o] = k(t ?? "");
  return Q(() => {
    o(t ?? "");
  }, [t]), Q(() => {
    const a = setTimeout(() => {
      r !== (t ?? "") && i(e.field, r);
    }, 350);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ n(
    ne,
    {
      size: "small",
      placeholder: e.placeholder ?? "Search…",
      value: r,
      onChange: (a) => o(a.target.value),
      InputProps: {
        startAdornment: /* @__PURE__ */ n($e, { position: "start", children: /* @__PURE__ */ n(Mt, { sx: { fontSize: 18, color: "text.disabled" } }) }),
        endAdornment: r ? /* @__PURE__ */ n($e, { position: "end", children: /* @__PURE__ */ n(V, { size: "small", onClick: () => o(""), edge: "end", children: /* @__PURE__ */ n(Ke, { sx: { fontSize: 15 } }) }) }) : null
      },
      sx: { minWidth: 260, flexGrow: { xs: 1, sm: 0 } }
    }
  );
}
function Ht({ filters: e = [], filterValues: t = {}, onFilterChange: i, onClear: r, combos: o = {} }) {
  if (!e.length) return null;
  const a = e.some((l) => {
    const d = t[l.field];
    return d != null && d !== "";
  });
  return /* @__PURE__ */ p(
    D,
    {
      direction: "row",
      spacing: 1.25,
      flexWrap: "wrap",
      useFlexGap: !0,
      alignItems: "center",
      sx: { px: 2, py: 1.75, borderBottom: "1px solid", borderColor: "divider" },
      children: [
        e.map((l) => {
          if (l.type === "search")
            return /* @__PURE__ */ n(Bt, { filter: l, value: t[l.field], onChange: i }, l.field);
          if (l.type === "select") {
            const d = l.optionsFromCombo ? (o[l.optionsFromCombo] || []).map((s) => ({ value: s.value, label: s.value })) : l.options;
            return /* @__PURE__ */ p(
              ne,
              {
                select: !0,
                size: "small",
                label: l.label,
                value: t[l.field] ?? "",
                onChange: (s) => i(l.field, s.target.value),
                sx: { minWidth: l.minWidth ?? 160 },
                children: [
                  /* @__PURE__ */ n(ie, { value: "", children: "All" }),
                  d.map((s) => /* @__PURE__ */ n(ie, { value: s.value, children: s.label }, s.value))
                ]
              },
              l.field
            );
          }
          return null;
        }),
        a && r && /* @__PURE__ */ n(T, { size: "small", color: "inherit", onClick: r, sx: { color: "text.secondary", ml: "auto" }, children: "Clear filters" })
      ]
    }
  );
}
function Ut({ title: e, subtitle: t, action: i }) {
  return /* @__PURE__ */ p(
    D,
    {
      direction: { xs: "column", sm: "row" },
      alignItems: { xs: "stretch", sm: "center" },
      justifyContent: "space-between",
      gap: 2,
      sx: { mb: 2.5 },
      children: [
        /* @__PURE__ */ p(w, { sx: { minWidth: 0 }, children: [
          /* @__PURE__ */ n(S, { variant: "h5", sx: { fontWeight: 700, letterSpacing: "-0.02em" }, children: e }),
          t && /* @__PURE__ */ n(S, { variant: "body2", color: "text.secondary", sx: { mt: 0.25 }, children: t })
        ] }),
        i
      ]
    }
  );
}
function Qt({ label: e = "Loading…" }) {
  return /* @__PURE__ */ p(w, { sx: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 10 }, children: [
    /* @__PURE__ */ n(W, { size: 26, thickness: 4 }),
    /* @__PURE__ */ n(S, { variant: "body2", color: "text.secondary", children: e })
  ] });
}
function Xt({ message: e = "Nothing here yet.", hint: t }) {
  return /* @__PURE__ */ p(D, { alignItems: "center", justifyContent: "center", spacing: 1, sx: { py: 6, px: 3, textAlign: "center" }, children: [
    /* @__PURE__ */ n(
      w,
      {
        sx: (i) => ({
          width: 44,
          height: 44,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          bgcolor: P(i.palette.text.primary, 0.05),
          color: "text.disabled"
        }),
        children: /* @__PURE__ */ n(Tt, { fontSize: "small" })
      }
    ),
    /* @__PURE__ */ n(S, { variant: "body2", sx: { fontWeight: 600 }, children: e }),
    t && /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", children: t })
  ] });
}
const Zt = {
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
function Zi({ value: e, size: t = "small" }) {
  if (e == null || e === "") return /* @__PURE__ */ n(S, { variant: "body2", color: "text.disabled", children: "—" });
  const i = String(e).toLowerCase(), r = Zt[i] || "default";
  return /* @__PURE__ */ n(
    gt,
    {
      size: t,
      label: String(e).replace(/_/g, " "),
      sx: (o) => {
        const a = r === "default" ? o.palette.text.secondary : o.palette[r].main;
        return {
          textTransform: "capitalize",
          fontWeight: 600,
          border: "1px solid",
          borderColor: P(a, 0.22),
          bgcolor: P(a, 0.1),
          color: o.palette.mode === "dark" ? a : P(a, 0.95),
          "& .MuiChip-label": { px: 1 }
        };
      }
    }
  );
}
function Yt({ open: e, title: t, message: i, confirmLabel: r = "Confirm", danger: o, onConfirm: a, onClose: l, loading: d }) {
  return /* @__PURE__ */ p(
    X,
    {
      open: e,
      onClose: d ? void 0 : l,
      maxWidth: "xs",
      fullWidth: !0,
      PaperProps: { sx: { borderRadius: 3, p: 0.5 } },
      children: [
        /* @__PURE__ */ n(oe, { sx: { fontWeight: 700, pb: 1 }, children: t }),
        /* @__PURE__ */ n(Z, { children: /* @__PURE__ */ n(ft, { sx: { fontSize: 14 }, children: i }) }),
        /* @__PURE__ */ p(Y, { sx: { px: 3, pb: 2.5, gap: 1 }, children: [
          /* @__PURE__ */ n(T, { onClick: l, disabled: d, color: "inherit", children: "Cancel" }),
          /* @__PURE__ */ n(
            T,
            {
              onClick: a,
              disabled: d,
              variant: "contained",
              color: o ? "error" : "primary",
              sx: { minWidth: 96 },
              children: d ? /* @__PURE__ */ n(W, { size: 18, color: "inherit" }) : r
            }
          )
        ] })
      ]
    }
  );
}
function Jt({ onRefresh: e, rowCount: t, label: i }) {
  const [r, o] = k(!1);
  return /* @__PURE__ */ p(St, { sx: { px: 1, borderTop: "1px solid", borderColor: "divider" }, children: [
    /* @__PURE__ */ p(D, { direction: "row", alignItems: "center", spacing: 0.5, sx: { pl: 1 }, children: [
      /* @__PURE__ */ n(he, { title: "Refresh", children: /* @__PURE__ */ n(V, { size: "small", onClick: () => {
        o(!0), e();
      }, children: /* @__PURE__ */ n(
        At,
        {
          fontSize: "small",
          onAnimationEnd: () => o(!1),
          sx: {
            animation: r ? "gridRefreshSpin 0.6s ease" : "none",
            "@keyframes gridRefreshSpin": { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } }
          }
        }
      ) }) }),
      /* @__PURE__ */ p(S, { variant: "caption", color: "text.secondary", children: [
        t,
        " ",
        i,
        t === 1 ? "" : "s"
      ] })
    ] }),
    /* @__PURE__ */ n(Ft, {})
  ] });
}
function ei() {
  return /* @__PURE__ */ n(bt, { sx: { height: 2 } });
}
function Ze({ model: e, basePath: t, onOpen: i, onNew: r }) {
  var Te;
  const o = e.api, a = e.getGridColumns(), l = e.customFilters ?? [], d = a.filter((c) => c.headerFilter && c.lookupKey).map((c) => c.lookupKey), s = Array.from(/* @__PURE__ */ new Set([...e.combos ?? [], ...d])).join(","), u = e.height ?? 620, h = [5, 10, 20, 50, 100], f = Object.fromEntries(l.map((c) => [c.field, c.defaultValue ?? ""])), x = ye(), b = Ge(), v = j(), { list: m, deleteOne: y } = we(e), g = () => x.invalidateQueries({ queryKey: [o] }), F = (t ?? `/${o}`).replace(/\/+$/, ""), z = i ?? ((c) => b(`${F}/${c.id}`)), M = r ?? (() => b(`${F}/new`)), C = e.editable, A = e.deletable ?? e.editable, [R, L] = k(f), [ae, le] = k({ items: [] }), [se, U] = k(0), [de, Je] = k(e.limit ?? 50), [O, ce] = k(null), [et, Fe] = k(!1), tt = async () => {
    if (O) {
      Fe(!0);
      try {
        await y(o, O.id), v.success(`${e.title} deleted`), ce(null), g();
      } catch (c) {
        v.error(c);
      } finally {
        Fe(!1);
      }
    }
  }, it = (c, I) => {
    L((N) => ({ ...N, [c]: I })), U(0);
  }, ue = a.filter((c) => c.headerFilter && (c.lookupKey || c.type === "boolean")).map((c) => ({
    type: "select",
    field: c.field,
    label: c.headerName,
    __boolean: c.type === "boolean",
    optionsFromCombo: c.lookupKey || void 0,
    options: c.type === "boolean" ? [{ value: "true", label: "Yes" }, { value: "false", label: "No" }] : []
  })), rt = [...l, ...ue], nt = (c) => {
    const I = ae.items.find((N) => N.field === c);
    return I ? String(I.value) : "";
  }, ot = {
    ...R,
    ...Object.fromEntries(ue.map((c) => [c.field, nt(c.field)]))
  }, at = (c, I) => {
    const N = ue.find((q) => q.field === c);
    if (!N) return it(c, I);
    le((q) => {
      const te = q.items.filter((pt) => pt.field !== c);
      return I !== "" && te.push({ field: c, operator: "is", value: N.__boolean ? I === "true" : I }), { items: te };
    }), U(0);
  }, lt = () => {
    L(f), le({ items: [] }), U(0);
  }, ke = (ae.items || []).filter((c) => c.value !== void 0 && c.value !== "" || ["isEmpty", "isNotEmpty"].includes(c.operator)).map((c) => {
    var q;
    const I = (q = a.find((te) => te.field === c.field)) == null ? void 0 : q.type, N = I === "number" ? "number" : I === "boolean" ? "boolean" : I === "date" ? "date" : "string";
    return { fieldName: c.field, operator: c.operator, value: c.value, type: N };
  }), pe = ke.length ? JSON.stringify(ke) : "", { data: E, isLoading: st, isFetching: dt, error: J } = xe({
    queryKey: [o, R, pe, se, de],
    queryFn: async () => {
      const c = { page: se + 1, limit: de };
      return Object.entries(R).forEach(([I, N]) => {
        N && (c[I] = N);
      }), pe && (c.filters = pe), s && (c.combos = s), m(o, c);
    },
    keepPreviousData: !0
  }), Ie = (E == null ? void 0 : E.data) ?? [], Ae = ((Te = E == null ? void 0 : E.pagination) == null ? void 0 : Te.total) ?? Ie.length, De = (E == null ? void 0 : E.combos) ?? {}, ee = e.rowActions, ze = (C || A || ee) && {
    field: "__actions__",
    headerName: "",
    width: ee ? 150 : 96,
    sortable: !1,
    filterable: !1,
    disableColumnMenu: !0,
    align: "right",
    headerAlign: "right",
    renderCell: ({ row: c }) => (
      // Model-supplied buttons come first — they are the row's primary verb, with
      // edit/delete as the generic fallbacks.
      /* @__PURE__ */ p(D, { direction: "row", spacing: 0.25, className: "rowActions", justifyContent: "flex-end", sx: { width: "100%" }, children: [
        ee && /* @__PURE__ */ n(ee, { row: c, onRefresh: g }),
        C && /* @__PURE__ */ n(he, { title: "Edit", children: /* @__PURE__ */ n(V, { size: "small", onClick: (I) => {
          I.stopPropagation(), z(c);
        }, children: /* @__PURE__ */ n(Dt, { sx: { fontSize: 17 } }) }) }),
        A && /* @__PURE__ */ n(he, { title: "Delete", children: /* @__PURE__ */ n(V, { size: "small", color: "error", onClick: (I) => {
          I.stopPropagation(), ce(c);
        }, children: /* @__PURE__ */ n(zt, { sx: { fontSize: 17 } }) }) })
      ] })
    )
  }, ct = (c) => c.headerFilter === !1 ? { ...c, filterable: !1 } : c.headerFilter && c.lookupKey ? { ...c, type: "singleSelect", valueOptions: (De[c.lookupKey] || []).map((I) => I.value) } : c, Me = a.map(ct), ut = ze ? [...Me, ze] : Me;
  return /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ n(
      Ut,
      {
        title: e.title,
        subtitle: e.subtitle,
        action: (e.gridActions || e.creatable) && /* @__PURE__ */ p(D, { direction: "row", spacing: 1, children: [
          e.gridActions && /* @__PURE__ */ n(e.gridActions, { onRefresh: g }),
          e.creatable && /* @__PURE__ */ p(T, { variant: "contained", startIcon: /* @__PURE__ */ n(It, { sx: { fontSize: 18 } }), onClick: M, children: [
            "New ",
            e.title
          ] })
        ] })
      }
    ),
    J && /* @__PURE__ */ n(re, { sx: (c) => ({
      mb: 2,
      px: 2,
      py: 1.25,
      borderRadius: 2,
      fontSize: 14,
      color: "error.main",
      bgcolor: P(c.palette.error.main, 0.08),
      border: "1px solid",
      borderColor: P(c.palette.error.main, 0.2)
    }), children: (J == null ? void 0 : J.message) || "Failed to load data." }),
    /* @__PURE__ */ p(re, { sx: { borderRadius: 3, border: "1px solid", borderColor: "divider", overflow: "hidden" }, children: [
      /* @__PURE__ */ n(
        Ht,
        {
          filters: rt,
          filterValues: ot,
          onFilterChange: at,
          onClear: lt,
          combos: De
        }
      ),
      /* @__PURE__ */ n(
        wt,
        {
          rows: Ie,
          columns: ut,
          loading: st || dt,
          getRowId: (c) => c.id,
          rowCount: Ae,
          rowHeight: 52,
          columnHeaderHeight: 44,
          paginationMode: "server",
          paginationModel: { page: se, pageSize: de },
          pageSizeOptions: h,
          onPaginationModelChange: (c) => {
            U(c.page), Je(c.pageSize);
          },
          disableRowSelectionOnClick: !0,
          disableColumnSelector: !0,
          disableDensitySelector: !0,
          filterMode: "server",
          filterModel: ae,
          onFilterModelChange: (c) => {
            le(c), U(0);
          },
          slots: {
            footer: Jt,
            loadingOverlay: ei,
            noRowsOverlay: () => /* @__PURE__ */ n(Xt, { message: `No ${e.title.toLowerCase()}s found`, hint: "Try clearing the filters, or create one." })
          },
          slotProps: { footer: { onRefresh: g, rowCount: Ae, label: e.title.toLowerCase() } },
          onRowDoubleClick: ({ row: c }) => z(c),
          sx: (c) => ({
            height: u,
            border: 0,
            "--DataGrid-overlayHeight": "240px",
            "& .MuiDataGrid-columnHeaders": { borderBottom: "1px solid", borderColor: "divider" },
            "& .MuiDataGrid-columnHeader": {
              bgcolor: c.palette.mode === "dark" ? P(c.palette.common.white, 0.02) : P(c.palette.text.primary, 0.015)
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              fontSize: 11.5,
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: c.palette.text.secondary
            },
            "& .MuiDataGrid-columnSeparator": { display: "none" },
            "& .MuiDataGrid-cell": { fontSize: 14, borderColor: "divider" },
            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": { outline: "none" },
            "& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": { outline: "none" },
            "& .MuiDataGrid-row": { cursor: "pointer" },
            "& .MuiDataGrid-row:hover": { bgcolor: P(c.palette.primary.main, 0.045) },
            // Row actions stay reachable on touch but recede until the row is hovered.
            "& .rowActions": { opacity: 0.45, transition: "opacity .15s" },
            "& .MuiDataGrid-row:hover .rowActions": { opacity: 1 },
            "& .MuiDataGrid-footerContainer": { minHeight: 48 },
            "& .MuiDataGrid-overlayWrapperInner": { display: "grid", placeItems: "center" },
            "& .MuiTablePagination-root": { fontSize: 13 }
          })
        }
      )
    ] }),
    /* @__PURE__ */ n(
      Yt,
      {
        open: !!O,
        title: `Delete ${e.title}`,
        message: `Delete "${(O == null ? void 0 : O.title) || (O == null ? void 0 : O.name) || (O == null ? void 0 : O.id)}"? This cannot be undone.`,
        confirmLabel: "Delete",
        danger: !0,
        loading: et,
        onClose: () => ce(null),
        onConfirm: tt
      }
    )
  ] });
}
function ti({ col: e, value: t, recordId: i, readOnly: r = !1 }) {
  const o = j(), a = e.itemModel, [l, d] = k(Array.isArray(t) ? t : []), [s, u] = k(null), [h, f] = k(null), [x, b] = k(null), v = e.formLabel ?? e.headerName ?? e.field, m = a.title.toLowerCase();
  if (Q(() => {
    d(Array.isArray(t) ? t : []);
  }, [t]), !i)
    return /* @__PURE__ */ p(S, { variant: "caption", color: "text.secondary", children: [
      v,
      ": save the record first to manage ",
      m,
      "s."
    ] });
  const y = (C, A) => {
    d((R) => A === "add" ? [...R, C] : R.map((L) => L.id === C.id ? { ...L, ...C } : L)), u(null);
  }, g = async (C) => {
    if (window.confirm(`Remove ${C.name || "this " + m}?`)) {
      b(C.id);
      try {
        await e.onDelete(C.id, i), d((A) => A.filter((R) => R.id !== C.id));
      } catch (A) {
        o.error(A);
      } finally {
        b(null);
      }
    }
  }, F = e.renderCard || ii, z = e.renderDetail, M = !!z;
  return /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ p(D, { direction: "row", justifyContent: "space-between", alignItems: "center", sx: { mb: 1 }, children: [
      /* @__PURE__ */ p(S, { variant: "subtitle2", children: [
        v,
        " (",
        l.length,
        ")"
      ] }),
      !r && /* @__PURE__ */ p(T, { size: "small", startIcon: /* @__PURE__ */ n($t, {}), onClick: () => u({ mode: "add", item: null }), children: [
        "Add ",
        m
      ] })
    ] }),
    l.length === 0 && /* @__PURE__ */ p(S, { variant: "body2", color: "text.secondary", children: [
      "No ",
      m,
      "s yet."
    ] }),
    /* @__PURE__ */ n(K, { container: !0, spacing: 1.5, children: l.map((C) => /* @__PURE__ */ n(K, { item: !0, xs: e.cardXs ?? 12, sm: e.cardSm ?? 6, children: /* @__PURE__ */ n(
      yt,
      {
        variant: "outlined",
        onClick: M ? () => f(C) : void 0,
        sx: M ? { cursor: "pointer", transition: "box-shadow .15s", "&:hover": { boxShadow: 3 } } : void 0,
        children: /* @__PURE__ */ n(xt, { sx: { pb: 1, "&:last-child": { pb: 1 } }, children: /* @__PURE__ */ p(D, { direction: "row", justifyContent: "space-between", alignItems: "flex-start", children: [
          F(C),
          !r && /* @__PURE__ */ p(D, { direction: "row", children: [
            /* @__PURE__ */ n(V, { size: "small", onClick: (A) => {
              A.stopPropagation(), u({ mode: "edit", item: C });
            }, children: /* @__PURE__ */ n(Pt, { fontSize: "small" }) }),
            /* @__PURE__ */ n(V, { size: "small", color: "error", disabled: x === C.id, onClick: (A) => {
              A.stopPropagation(), g(C);
            }, children: x === C.id ? /* @__PURE__ */ n(W, { size: 16 }) : /* @__PURE__ */ n(Be, { fontSize: "small" }) })
          ] })
        ] }) })
      }
    ) }, C.id)) }),
    !r && s && /* @__PURE__ */ n(ri, { model: a, mode: s.mode, item: s.item, parentId: i, onClose: () => u(null), onSaved: y }),
    h && /* @__PURE__ */ p(X, { open: !0, onClose: () => f(null), maxWidth: "sm", fullWidth: !0, children: [
      /* @__PURE__ */ n(oe, { children: h.name || `${a.title} #${h.id}` }),
      /* @__PURE__ */ n(Z, { dividers: !0, children: z(h) }),
      /* @__PURE__ */ n(Y, { sx: { px: 3, pb: 2 }, children: /* @__PURE__ */ n(T, { onClick: () => f(null), children: "Close" }) })
    ] })
  ] });
}
function ii(e) {
  const t = [e.type, e.breed, e.age != null ? `${e.age} yr` : null, e.gender].filter(Boolean).join(" · ");
  return /* @__PURE__ */ p(D, { direction: "row", spacing: 1.5, alignItems: "center", children: [
    /* @__PURE__ */ n(Ne, { src: e.photoUrl || void 0, sx: { width: 40, height: 40 }, children: (e.name || "?").charAt(0) }),
    /* @__PURE__ */ p(w, { children: [
      /* @__PURE__ */ n(S, { variant: "body2", fontWeight: 600, children: e.name || `#${e.id}` }),
      t && /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", children: t })
    ] })
  ] });
}
function ri({ model: e, mode: t, item: i, parentId: r, onClose: o, onSaved: a }) {
  const l = j(), d = t === "add", s = ve({
    initialValues: e.getDefaultValues(i ?? {}),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validateOnChange: !1,
    onSubmit: async (u, { setSubmitting: h }) => {
      try {
        const f = await e.save(e.serialize(u), { isNew: d, parentId: r });
        a((f == null ? void 0 : f.data) ?? f, t);
      } catch (f) {
        l.error(f);
      } finally {
        h(!1);
      }
    }
  });
  return /* @__PURE__ */ p(X, { open: !0, onClose: o, maxWidth: "sm", fullWidth: !0, children: [
    /* @__PURE__ */ n(oe, { children: d ? `Add ${e.title.toLowerCase()}` : `Edit ${e.title.toLowerCase()}` }),
    /* @__PURE__ */ n(Z, { dividers: !0, children: /* @__PURE__ */ n(
      Se,
      {
        bare: !0,
        model: e,
        values: s.values,
        errors: s.errors,
        touched: s.touched,
        showAllErrors: s.submitCount > 0,
        onChange: (u, h) => s.setFieldValue(u, h),
        onBlur: (u) => s.setFieldTouched(u, !0)
      }
    ) }),
    /* @__PURE__ */ p(Y, { sx: { px: 3, pb: 2.5, gap: 1 }, children: [
      /* @__PURE__ */ n(T, { onClick: o, disabled: s.isSubmitting, color: "inherit", sx: { color: "text.secondary" }, children: "Cancel" }),
      /* @__PURE__ */ n(T, { variant: "contained", onClick: s.submitForm, disabled: s.isSubmitting, sx: { minWidth: 88 }, children: s.isSubmitting ? /* @__PURE__ */ n(W, { size: 18, color: "inherit" }) : "Save" })
    ] })
  ] });
}
function ni({ col: e, value: t, onChange: i, label: r, disabled: o, height: a = 160 }) {
  const l = j(), d = Et(), [s, u] = k(!1), h = async (f) => {
    var b, v;
    const x = (b = f.target.files) == null ? void 0 : b[0];
    if (f.target.value = "", !!x) {
      u(!0);
      try {
        const m = new FormData();
        m.append((e == null ? void 0 : e.uploadField) ?? "photo", x);
        const y = await d(m, e), g = ((v = y == null ? void 0 : y.data) == null ? void 0 : v.url) || (y == null ? void 0 : y.url) || (typeof y == "string" ? y : null);
        if (!g) throw new Error("Upload failed");
        i(g), l.success("Image uploaded");
      } catch (m) {
        l.error(m);
      } finally {
        u(!1);
      }
    }
  };
  return /* @__PURE__ */ p(w, { children: [
    r && /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 0.5 }, children: r }),
    t ? /* @__PURE__ */ p(w, { sx: { position: "relative", display: "inline-block", maxWidth: "100%" }, children: [
      /* @__PURE__ */ n(
        w,
        {
          component: "img",
          src: t,
          alt: "",
          sx: { maxWidth: "100%", maxHeight: a, borderRadius: 1.5, display: "block", objectFit: "cover", border: "1px solid", borderColor: "divider" }
        }
      ),
      !o && /* @__PURE__ */ n(
        V,
        {
          size: "small",
          onClick: () => i(""),
          sx: { position: "absolute", top: 4, right: 4, bgcolor: "rgba(0,0,0,0.55)", color: "#fff", "&:hover": { bgcolor: "rgba(0,0,0,0.75)" } },
          children: /* @__PURE__ */ n(Be, { fontSize: "small" })
        }
      )
    ] }) : /* @__PURE__ */ p(
      T,
      {
        component: "label",
        variant: "outlined",
        startIcon: s ? /* @__PURE__ */ n(W, { size: 16 }) : /* @__PURE__ */ n(Rt, {}),
        disabled: o || s,
        sx: { textTransform: "none" },
        children: [
          s ? "Uploading…" : "Upload image",
          /* @__PURE__ */ n("input", { hidden: !0, type: "file", accept: "image/*", onChange: h, disabled: o })
        ]
      }
    ),
    t && !o && /* @__PURE__ */ n(D, { direction: "row", sx: { mt: 0.5 }, children: /* @__PURE__ */ p(T, { component: "label", size: "small", sx: { textTransform: "none" }, disabled: s, children: [
      "Replace",
      /* @__PURE__ */ n("input", { hidden: !0, type: "file", accept: "image/*", onChange: h, disabled: o })
    ] }) })
  ] });
}
async function oi(e, t) {
  const i = await new Promise((l, d) => {
    const s = new Image();
    s.crossOrigin = "anonymous", s.onload = () => l(s), s.onerror = d, s.src = e;
  }), r = document.createElement("canvas");
  r.width = Math.round(t.width), r.height = Math.round(t.height), r.getContext("2d").drawImage(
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
  const a = await new Promise((l) => r.toBlob(l, "image/jpeg", 0.9));
  return new File([a], "upload.jpg", { type: "image/jpeg" });
}
function ai({ src: e, aspect: t = 1, onCancel: i, onCropped: r }) {
  const [o, a] = k({ x: 0, y: 0 }), [l, d] = k(1), [s, u] = k(null), [h, f] = k(!1), x = Le((v, m) => u(m), []);
  return /* @__PURE__ */ p(X, { open: !0, onClose: h ? void 0 : i, maxWidth: "sm", fullWidth: !0, children: [
    /* @__PURE__ */ p(Z, { sx: { p: 0 }, children: [
      /* @__PURE__ */ n(w, { sx: { position: "relative", width: "100%", height: 380, bgcolor: "#111" }, children: /* @__PURE__ */ n(
        Ot,
        {
          image: e,
          crop: o,
          zoom: l,
          aspect: t,
          onCropChange: a,
          onZoomChange: d,
          onCropComplete: x,
          objectFit: "contain"
        }
      ) }),
      /* @__PURE__ */ p(D, { direction: "row", spacing: 2, alignItems: "center", sx: { px: 3, py: 2 }, children: [
        /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", children: "Zoom" }),
        /* @__PURE__ */ n(vt, { min: 1, max: 3, step: 0.05, value: l, onChange: (v, m) => d(m) })
      ] })
    ] }),
    /* @__PURE__ */ p(Y, { sx: { px: 3, pb: 2 }, children: [
      /* @__PURE__ */ n(T, { onClick: i, disabled: h, children: "Cancel" }),
      /* @__PURE__ */ n(T, { variant: "contained", onClick: async () => {
        if (s) {
          f(!0);
          try {
            r(await oi(e, s));
          } finally {
            f(!1);
          }
        }
      }, disabled: h || !s, children: h ? /* @__PURE__ */ n(W, { size: 20 }) : "Crop & upload" })
    ] })
  ] });
}
const li = { email: "email", number: "number", date: "date", datetime: "datetime-local" }, si = /* @__PURE__ */ new Set(["date", "datetime"]);
function di({ col: e, value: t, label: i, disabled: r, recordId: o, onChange: a }) {
  const l = j(), [d, s] = k(!1), [u, h] = k(null), f = e.imageVariant || "avatar", x = e.aspect ?? (f === "cover" ? 16 / 6 : 1), b = (g) => {
    var z;
    const F = (z = g.target.files) == null ? void 0 : z[0];
    if (g.target.value = "", !!F) {
      if (!o) {
        l.error("Save the record first, then upload a photo.");
        return;
      }
      if (!e.upload) {
        l.error("No upload handler configured.");
        return;
      }
      h(URL.createObjectURL(F));
    }
  }, v = async (g) => {
    h(null), s(!0);
    try {
      const F = await e.upload(g, o);
      a(e.field, F), l.success("Photo uploaded");
    } catch (F) {
      l.error(F);
    } finally {
      s(!1);
    }
  }, m = /* @__PURE__ */ n("input", { hidden: !0, type: "file", accept: "image/*", disabled: r, onChange: b }), y = u && /* @__PURE__ */ n(ai, { src: u, aspect: x, onCancel: () => h(null), onCropped: v });
  return f === "cover" ? /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 1 }, children: i }),
    /* @__PURE__ */ p(w, { component: "label", sx: {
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
      cursor: r ? "default" : "pointer",
      backgroundImage: t ? `url(${t})` : "none",
      backgroundSize: "cover",
      backgroundPosition: "center",
      transition: "border-color .15s",
      "&:hover": { borderColor: r ? "divider" : "primary.main" }
    }, children: [
      d ? /* @__PURE__ */ n(W, { size: 22 }) : !t && /* @__PURE__ */ p(D, { alignItems: "center", spacing: 0.5, sx: { color: "text.disabled" }, children: [
        /* @__PURE__ */ n(me, {}),
        /* @__PURE__ */ n(S, { variant: "caption", children: "Upload cover" })
      ] }),
      m
    ] }),
    y
  ] }) : /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 1 }, children: i }),
    /* @__PURE__ */ p(w, { component: "label", sx: { display: "inline-flex", position: "relative", cursor: r ? "default" : "pointer" }, children: [
      /* @__PURE__ */ n(
        Ne,
        {
          src: t || void 0,
          variant: "rounded",
          sx: { width: 96, height: 96, bgcolor: "action.hover", color: "text.disabled", border: "1px solid", borderColor: "divider" }
        }
      ),
      !r && /* @__PURE__ */ n(w, { sx: {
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
      }, children: d ? /* @__PURE__ */ n(W, { size: 14 }) : /* @__PURE__ */ n(me, { sx: { fontSize: 16 } }) }),
      m
    ] }),
    y
  ] });
}
function ci({ col: e, value: t, label: i, disabled: r, recordId: o, onChange: a }) {
  const l = j(), [d, s] = k(!1), u = Array.isArray(t) ? t : [], h = async (x) => {
    const b = Array.from(x.target.files || []);
    if (x.target.value = "", !b.length) return;
    if (!o) {
      l.error("Save the record first, then add photos.");
      return;
    }
    if (!e.upload) {
      l.error("No upload handler configured.");
      return;
    }
    s(!0);
    const v = [];
    let m = 0;
    for (const y of b)
      try {
        const g = await e.upload(y, o);
        v.push({ id: (g == null ? void 0 : g.id) ?? `tmp-${v.length}-${Date.now()}`, imageUrl: (g == null ? void 0 : g.url) ?? g });
      } catch {
        m += 1;
      }
    s(!1), v.length && a(e.field, [...u, ...v]), m ? l.error(`${v.length} of ${b.length} uploaded, ${m} failed`) : l.success(b.length > 1 ? `${v.length} photos uploaded` : "Photo uploaded");
  }, f = async (x) => {
    if (e.onDelete)
      try {
        await e.onDelete(x.id, o), a(e.field, u.filter((b) => b.id !== x.id)), l.success("Photo removed");
      } catch (b) {
        l.error(b);
      }
  };
  return /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ p(D, { direction: "row", alignItems: "center", justifyContent: "space-between", sx: { mb: 1 }, children: [
      /* @__PURE__ */ p(S, { variant: "caption", color: "text.secondary", children: [
        i,
        " (",
        u.length,
        ")"
      ] }),
      !r && /* @__PURE__ */ p(w, { component: "label", sx: { cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 0.5, color: "primary.main" }, children: [
        d ? /* @__PURE__ */ n(W, { size: 14 }) : /* @__PURE__ */ n(me, { sx: { fontSize: 18 } }),
        /* @__PURE__ */ n(S, { variant: "caption", fontWeight: 600, children: "Add photos" }),
        /* @__PURE__ */ n("input", { hidden: !0, type: "file", accept: "image/*", multiple: !0, disabled: d, onChange: h })
      ] })
    ] }),
    u.length === 0 && /* @__PURE__ */ n(S, { variant: "caption", color: "text.disabled", children: "No photos yet — you can select several at once." }),
    /* @__PURE__ */ n(w, { sx: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 1 }, children: u.map((x) => /* @__PURE__ */ n(w, { sx: {
      position: "relative",
      pt: "100%",
      borderRadius: 1.5,
      overflow: "hidden",
      border: "1px solid",
      borderColor: "divider",
      backgroundImage: `url(${x.imageUrl})`,
      backgroundSize: "cover",
      backgroundPosition: "center"
    }, children: !r && /* @__PURE__ */ n(w, { component: "button", type: "button", onClick: () => f(x), "aria-label": "Remove photo", sx: {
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
    }, children: /* @__PURE__ */ n(Ke, { sx: { fontSize: 14 } }) }) }, x.id)) })
  ] });
}
const ui = (e) => {
  const t = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(e ?? "").trim());
  if (!t) return "";
  let i = Number(t[1]);
  const r = t[3].toUpperCase();
  return r === "PM" && i !== 12 && (i += 12), r === "AM" && i === 12 && (i = 0), `${String(i).padStart(2, "0")}:${t[2]}`;
}, pi = (e) => {
  const t = /^(\d{2}):(\d{2})$/.exec(String(e ?? "").trim());
  if (!t) return "";
  const i = Number(t[1]), r = i < 12 ? "AM" : "PM";
  return `${i === 0 ? 12 : i > 12 ? i - 12 : i}:${t[2]} ${r}`;
}, B = /* @__PURE__ */ new Map();
function hi({ col: e, value: t, onChange: i, onBlur: r, label: o, disabled: a, error: l }) {
  const d = j(), s = Xe(), u = e.lookupKey, h = `${u}:${e.useCode ? "code" : "value"}`, [f, x] = k(() => B.get(h) ?? null);
  Q(() => {
    if (!u || B.has(h)) return;
    let g = !0;
    return Promise.resolve(s(u, { limit: 200 })).then((F) => {
      const z = ((F == null ? void 0 : F.data) ?? F ?? []).map((M) => ({ value: e.useCode ? M.code : M.value, label: M.value })).filter((M) => M.value != null && M.value !== "");
      B.set(h, z), g && x(z);
    }).catch((F) => {
      g && (x([]), d.error(F));
    }), () => {
      g = !1;
    };
  }, [h]);
  const b = f === null, v = f ?? [], m = t && !v.some((g) => g.value === t);
  return /* @__PURE__ */ p(ge, { size: "small", fullWidth: !0, error: !!l, disabled: a || b, children: [
    /* @__PURE__ */ n(Ee, { children: o }),
    /* @__PURE__ */ n(
      Ve,
      {
        value: t ?? "",
        label: o,
        onChange: (g) => i(e.field, g.target.value),
        onBlur: () => r == null ? void 0 : r(e.field),
        children: [...m ? [{ value: t, label: t }] : [], ...v].map((g) => /* @__PURE__ */ n(ie, { value: g.value, children: g.label }, g.value))
      }
    ),
    /* @__PURE__ */ n(be, { children: l ?? (b ? "Loading…" : m ? "Not in the current list — kept as-is" : " ") })
  ] });
}
function mi({ col: e, value: t, onChange: i, label: r, disabled: o, error: a }) {
  const l = j(), d = Xe(), s = e.lookupKey, u = `${s}:${e.useCode ? "code" : "value"}`, [h, f] = k(() => B.get(u) ?? null);
  Q(() => {
    if (!s || B.has(u)) return;
    let m = !0;
    return Promise.resolve(d(s, { limit: 200 })).then((y) => {
      const g = ((y == null ? void 0 : y.data) ?? y ?? []).map((F) => ({ value: e.useCode ? F.code : F.value, label: F.value })).filter((F) => F.value != null && F.value !== "");
      B.set(u, g), m && f(g);
    }).catch((y) => {
      m && (f([]), l.error(y));
    }), () => {
      m = !1;
    };
  }, [u]);
  const x = Array.isArray(t) ? t : [], b = h ?? [], v = (m) => {
    i(e.field, x.includes(m) ? x.filter((y) => y !== m) : [...x, m]);
  };
  return /* @__PURE__ */ p(ge, { component: "fieldset", error: !!a, disabled: o, sx: { width: "100%" }, children: [
    /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 0.5 }, children: r }),
    h === null && /* @__PURE__ */ n(S, { variant: "caption", color: "text.disabled", children: "Loading…" }),
    h !== null && b.length === 0 && /* @__PURE__ */ p(S, { variant: "caption", color: "text.disabled", children: [
      "No options configured — add values under Lookups → ",
      s,
      "."
    ] }),
    /* @__PURE__ */ n(w, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, columnGap: 2 }, children: b.map((m) => /* @__PURE__ */ n(
      _e,
      {
        label: m.label,
        control: /* @__PURE__ */ n(
          je,
          {
            size: "small",
            checked: x.includes(m.value),
            disabled: o,
            onChange: () => v(m.value)
          }
        )
      },
      m.value
    )) }),
    /* @__PURE__ */ n(be, { children: a ?? e.helperText ?? " " })
  ] });
}
function fi({ col: e, values: t, label: i }) {
  const [r, o] = k(null), [a, l] = k(!1), [d, s] = k(null);
  return /* @__PURE__ */ p(w, { children: [
    /* @__PURE__ */ p(D, { direction: "row", alignItems: "center", spacing: 1, sx: { mb: 1 }, children: [
      /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", children: i }),
      /* @__PURE__ */ n(w, { component: "button", type: "button", onClick: async () => {
        l(!0), s(null);
        try {
          o(await e.preview(t));
        } catch (h) {
          s((h == null ? void 0 : h.message) ?? "Preview failed");
        } finally {
          l(!1);
        }
      }, disabled: a, sx: {
        border: 0,
        background: "none",
        cursor: "pointer",
        p: 0,
        color: "primary.main",
        font: "inherit",
        fontSize: 12,
        fontWeight: 600
      }, children: a ? "Rendering…" : r ? "Refresh" : "Show preview" })
    ] }),
    d && /* @__PURE__ */ n(S, { variant: "caption", color: "error", children: d }),
    r && /* @__PURE__ */ p(w, { sx: { border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }, children: [
      /* @__PURE__ */ p(w, { sx: { px: 2, py: 1, bgcolor: "action.hover", borderBottom: "1px solid", borderColor: "divider" }, children: [
        /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", children: "Subject" }),
        /* @__PURE__ */ n(S, { variant: "body2", fontWeight: 600, children: r.subject })
      ] }),
      /* @__PURE__ */ n(
        w,
        {
          sx: { p: 2, bgcolor: "#fff", color: "#000", overflowX: "auto" },
          dangerouslySetInnerHTML: { __html: r.html }
        }
      )
    ] }),
    !r && !a && !d && /* @__PURE__ */ n(S, { variant: "caption", color: "text.disabled", children: "Renders the subject and body above against sample data — nothing is sent." })
  ] });
}
const gi = {
  time: (e, t, i, r, o, a, l) => /* @__PURE__ */ n(
    ne,
    {
      size: "small",
      fullWidth: !0,
      label: o,
      type: "time",
      value: ui(t),
      disabled: a,
      InputLabelProps: { shrink: !0 },
      onChange: (d) => i(e.field, pi(d.target.value)),
      onBlur: () => r == null ? void 0 : r(e.field),
      error: !!l,
      helperText: l ?? " "
    }
  ),
  boolean: (e, t, i, r, o, a) => /* @__PURE__ */ n(
    _e,
    {
      label: o,
      control: /* @__PURE__ */ n(
        je,
        {
          checked: !!t,
          disabled: a,
          onChange: (l) => i(e.field, l.target.checked),
          onBlur: () => r == null ? void 0 : r(e.field)
        }
      )
    }
  ),
  select: (e, t, i, r, o, a, l) => /* @__PURE__ */ p(ge, { size: "small", fullWidth: !0, error: !!l, disabled: a, children: [
    /* @__PURE__ */ n(Ee, { children: o }),
    /* @__PURE__ */ n(
      Ve,
      {
        value: t ?? "",
        label: o,
        onChange: (d) => i(e.field, d.target.value),
        onBlur: () => r == null ? void 0 : r(e.field),
        children: (e.options ?? []).map((d) => /* @__PURE__ */ n(ie, { value: d.value, children: d.label }, d.value))
      }
    ),
    /* @__PURE__ */ n(be, { children: l ?? " " })
  ] })
}, bi = (e, t, i, r, o, a, l) => /* @__PURE__ */ n(
  ne,
  {
    size: "small",
    fullWidth: !0,
    label: o,
    type: li[e.type] ?? "text",
    value: t ?? "",
    disabled: a,
    multiline: e.type === "textarea",
    rows: e.type === "textarea" ? e.rows ?? 3 : void 0,
    inputProps: e.type === "number" ? { step: e.step ?? "any" } : void 0,
    InputLabelProps: si.has(e.type) ? { shrink: !0 } : void 0,
    onChange: (d) => i(e.field, d.target.value),
    onBlur: () => r == null ? void 0 : r(e.field),
    error: !!l,
    helperText: l ?? " "
  }
);
function yi({ col: e, value: t, values: i, onChange: r, onBlur: o, error: a, recordId: l, readOnly: d }) {
  const s = e.formLabel ?? e.headerName ?? e.field, u = !!e.readOnly || !!d, h = jt(e.type);
  return h ? /* @__PURE__ */ n(
    h,
    {
      col: e,
      value: t,
      values: i,
      onChange: r,
      onBlur: o,
      label: s,
      disabled: u,
      readOnly: u,
      error: a,
      recordId: l
    }
  ) : e.type === "image" ? /* @__PURE__ */ n(di, { col: e, value: t, label: s, disabled: u, recordId: l, onChange: r }) : e.type === "lookup" ? /* @__PURE__ */ n(hi, { col: e, value: t, onChange: r, onBlur: o, label: s, disabled: u, error: a }) : e.type === "multilookup" ? /* @__PURE__ */ n(mi, { col: e, value: t, onChange: r, label: s, disabled: u, error: a }) : e.type === "preview" ? /* @__PURE__ */ n(fi, { col: e, values: i, label: s }) : e.type === "gallery" ? /* @__PURE__ */ n(ci, { col: e, value: t, label: s, disabled: u, recordId: l, onChange: r }) : e.type === "collection" ? /* @__PURE__ */ n(ti, { col: e, value: t, recordId: l, readOnly: u }) : e.type === "imageUpload" ? /* @__PURE__ */ n(ni, { col: e, value: t, onChange: (x) => r(e.field, x), label: s, disabled: u }) : (gi[e.type] ?? bi)(e, t, r, o, s, u, a);
}
function Se({
  model: e,
  values: t,
  errors: i,
  touched: r = {},
  showAllErrors: o = !1,
  onChange: a,
  onBlur: l,
  readOnly: d = !1,
  bare: s = !1
}) {
  const u = e.getFormSections(), h = u.length === 1 && u[0].section === "Details", f = e.sectionSpan || {}, x = (v) => typeof v.showIf == "function" ? v.showIf(t) : !0, b = (v) => /* @__PURE__ */ n(K, { container: !0, spacing: 2.5, children: v.filter(x).map((m) => {
    const y = o || r[m.field] ? i[m.field] ?? null : null;
    return /* @__PURE__ */ n(K, { item: !0, xs: m.formXs ?? 12, sm: m.formSm ?? 6, children: /* @__PURE__ */ n(yi, { col: m, value: t[m.field], values: t, onChange: a, onBlur: l, error: y, recordId: t.id, readOnly: d }) }, m.field);
  }) });
  return s ? /* @__PURE__ */ n(w, { sx: { pt: 0.5 }, children: u.map(({ section: v, fields: m }) => /* @__PURE__ */ p(w, { sx: { mb: 2 }, children: [
    !h && /* @__PURE__ */ n(
      S,
      {
        variant: "overline",
        color: "text.secondary",
        sx: { fontWeight: 700, letterSpacing: "0.06em", display: "block", mb: 0.5 },
        children: v
      }
    ),
    b(m)
  ] }, v)) }) : /* @__PURE__ */ n(K, { container: !0, spacing: 2.5, alignItems: "stretch", children: u.map(({ section: v, fields: m }) => /* @__PURE__ */ n(K, { item: !0, xs: 12, md: f[v] ?? 12, children: /* @__PURE__ */ p(re, { sx: { borderRadius: 3, border: "1px solid", borderColor: "divider", height: "100%", overflow: "hidden" }, children: [
    !h && /* @__PURE__ */ n(w, { sx: (y) => ({
      px: 3,
      py: 1.75,
      borderBottom: "1px solid",
      borderColor: "divider",
      bgcolor: y.palette.mode === "dark" ? P(y.palette.common.white, 0.02) : P(y.palette.text.primary, 0.015)
    }), children: /* @__PURE__ */ n(S, { variant: "subtitle2", sx: { fontWeight: 700, letterSpacing: "-0.01em" }, children: v }) }),
    /* @__PURE__ */ n(w, { sx: { p: 3 }, children: b(m) })
  ] }) }, v)) });
}
function Ye({ model: e, id: t, basePath: i, onClose: r }) {
  const o = qe(), a = t ?? o.id, l = Ge(), d = ye(), { load: s, save: u } = we(e), h = a === "new", f = (i ?? `/${e.api}`).replace(/\/+$/, ""), x = r ?? (() => l(f)), { data: b, isLoading: v, refetch: m } = xe({
    queryKey: [e.api, "detail", a],
    queryFn: () => s(e.api, a).then((C) => (C == null ? void 0 : C.data) ?? C),
    enabled: !h
  }), y = h ? {} : b ?? {}, g = ve({
    initialValues: e.getDefaultValues(y),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validate: e.validateFn ?? void 0,
    validateOnChange: !1,
    onSubmit: async (C, { setSubmitting: A, setFieldError: R }) => {
      try {
        e.save ? await e.save(e.serialize(C), { isNew: h, raw: C }) : await u(e.api, e.serialize(C)), d.invalidateQueries({ queryKey: [e.api] }), x();
      } catch (L) {
        R("_form", (L == null ? void 0 : L.message) ?? "Save failed");
      } finally {
        A(!1);
      }
    }
  });
  if (!(h || !v && String(g.values.id ?? "") === String(y.id ?? ""))) return /* @__PURE__ */ n(Qt, {});
  const z = e.formActions, M = e.headerActions;
  return /* @__PURE__ */ p(w, { sx: { width: "100%", pb: 6 }, children: [
    /* @__PURE__ */ p(
      D,
      {
        direction: "row",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1.5,
        sx: (C) => ({
          position: "sticky",
          top: { xs: 56, sm: 64 },
          zIndex: 2,
          py: 2,
          mb: 2.5,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: P(C.palette.background.default, 0.85),
          backdropFilter: "blur(8px)"
        }),
        children: [
          /* @__PURE__ */ p(D, { direction: "row", alignItems: "center", spacing: 1.5, sx: { minWidth: 0 }, children: [
            /* @__PURE__ */ n(
              V,
              {
                onClick: x,
                size: "small",
                sx: { border: "1px solid", borderColor: "divider", borderRadius: 2 },
                children: /* @__PURE__ */ n(Lt, { sx: { fontSize: 18 } })
              }
            ),
            /* @__PURE__ */ p(w, { sx: { minWidth: 0 }, children: [
              /* @__PURE__ */ n(S, { variant: "caption", color: "text.secondary", sx: { display: "block", lineHeight: 1.2 }, children: e.title }),
              /* @__PURE__ */ n(S, { variant: "h6", noWrap: !0, sx: { fontWeight: 700, letterSpacing: "-0.02em" }, children: h ? `New ${e.title}` : e.getDialogTitle(y) })
            ] })
          ] }),
          /* @__PURE__ */ p(D, { direction: "row", spacing: 1, alignItems: "center", children: [
            z && /* @__PURE__ */ n(z, { row: y, onClose: x, onRefresh: m }),
            /* @__PURE__ */ n(
              T,
              {
                onClick: x,
                disabled: g.isSubmitting,
                color: "inherit",
                sx: { color: "text.secondary" },
                children: "Cancel"
              }
            ),
            e.editable && /* @__PURE__ */ n(T, { variant: "contained", onClick: g.submitForm, disabled: g.isSubmitting, sx: { minWidth: 96 }, children: g.isSubmitting ? /* @__PURE__ */ n(W, { size: 18, color: "inherit" }) : "Save" })
          ] })
        ]
      }
    ),
    g.errors._form && /* @__PURE__ */ n(fe, { severity: "error", sx: { mb: 2.5 }, children: g.errors._form }),
    !h && M && /* @__PURE__ */ n(re, { sx: { p: 2, mb: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }, children: /* @__PURE__ */ n(M, { row: y, onRefresh: m }) }),
    /* @__PURE__ */ n(
      Se,
      {
        model: e,
        values: g.values,
        errors: g.errors,
        touched: g.touched,
        showAllErrors: g.submitCount > 0,
        onChange: (C, A) => g.setFieldValue(C, A),
        onBlur: (C) => g.setFieldTouched(C, !0),
        readOnly: !e.editable
      }
    )
  ] });
}
function Yi({ model: e, mode: t }) {
  const i = qe()["*"];
  return (t ?? (i === void 0 ? "state" : "url")) === "url" ? /* @__PURE__ */ n(xi, { model: e, splat: i ?? "" }) : /* @__PURE__ */ n(vi, { model: e });
}
function xi({ model: e, splat: t }) {
  const { pathname: i } = Ct(), r = (t ? i.slice(0, i.length - t.length) : i).replace(/\/+$/, ""), o = t.split("/")[0] || null;
  return o ? /* @__PURE__ */ n(Ye, { model: e, id: o, basePath: r }) : /* @__PURE__ */ n(Ze, { model: e, basePath: r });
}
function vi({ model: e }) {
  const [t, i] = k(null);
  return t ? /* @__PURE__ */ n(Ye, { model: e, id: t, onClose: () => i(null) }) : /* @__PURE__ */ n(
    Ze,
    {
      model: e,
      onOpen: (o) => i(String(o.id)),
      onNew: () => i("new")
    }
  );
}
function Ji({ model: e, row: t, onClose: i, onRefresh: r }) {
  const o = ye(), { load: a, save: l } = we(e), d = e.loadDetail && !!(t != null && t.id), { data: s, isLoading: u } = xe({
    queryKey: [e.api, "detail", t == null ? void 0 : t.id],
    queryFn: () => a(e.api, t.id).then((b) => (b == null ? void 0 : b.data) ?? b),
    enabled: d
  }), h = (d ? s : null) ?? t ?? {}, f = ve({
    initialValues: e.getDefaultValues(h),
    enableReinitialize: !0,
    validationSchema: e.getValidationSchema(),
    validate: e.validateFn ?? void 0,
    validateOnChange: !1,
    validateOnBlur: !0,
    onSubmit: async (b, { setSubmitting: v, setFieldError: m }) => {
      try {
        const y = b.id == null;
        e.save ? await e.save(e.serialize(b), { isNew: y, raw: b }) : await l(e.api, e.serialize(b)), await o.invalidateQueries({ queryKey: [e.api] }), i();
      } catch (y) {
        m("_form", (y == null ? void 0 : y.message) ?? "Save failed");
      } finally {
        v(!1);
      }
    }
  });
  if (!t) return null;
  const x = e.formActions;
  return /* @__PURE__ */ p(
    X,
    {
      open: !!t,
      onClose: i,
      maxWidth: "md",
      fullWidth: !0,
      PaperProps: { sx: { borderRadius: 3 } },
      children: [
        /* @__PURE__ */ n(oe, { sx: { fontWeight: 700, letterSpacing: "-0.01em" }, children: e.getDialogTitle(h) }),
        /* @__PURE__ */ n(Z, { dividers: !0, sx: { bgcolor: "background.default" }, children: d && u ? /* @__PURE__ */ n(w, { sx: { display: "flex", justifyContent: "center", py: 4 }, children: /* @__PURE__ */ n(W, { size: 26 }) }) : /* @__PURE__ */ p(ht, { children: [
          f.errors._form && /* @__PURE__ */ n(fe, { severity: "error", sx: { mb: 2 }, children: f.errors._form }),
          /* @__PURE__ */ n(
            Se,
            {
              bare: !0,
              model: e,
              values: f.values,
              errors: f.errors,
              touched: f.touched,
              showAllErrors: f.submitCount > 0,
              onChange: (b, v) => f.setFieldValue(b, v),
              onBlur: (b) => f.setFieldTouched(b, !0)
            }
          )
        ] }) }),
        /* @__PURE__ */ p(Y, { sx: { px: 3, py: 2, gap: 1 }, children: [
          /* @__PURE__ */ n(T, { onClick: i, disabled: f.isSubmitting, color: "inherit", sx: { color: "text.secondary" }, children: e.editable ? "Cancel" : "Close" }),
          e.editable && /* @__PURE__ */ n(
            T,
            {
              variant: "contained",
              onClick: f.submitForm,
              disabled: f.isSubmitting || d && u,
              sx: { minWidth: 96 },
              children: f.isSubmitting ? /* @__PURE__ */ n(W, { size: 18, color: "inherit" }) : "Save"
            }
          ),
          x && /* @__PURE__ */ n(x, { row: h, onClose: i, onRefresh: r })
        ] })
      ]
    }
  );
}
const Ci = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
function er(e = {}) {
  const { mode: t = "light", primary: i = "#4F46E5", radius: r = 10, fontFamily: o = Ci, ...a } = e, l = t === "dark", d = l ? "rgba(255,255,255,0.10)" : "rgba(17,24,39,0.08)";
  return kt({
    palette: {
      mode: t,
      primary: { main: i },
      success: { main: l ? "#4ADE80" : "#16A34A" },
      warning: { main: l ? "#FBBF24" : "#D97706" },
      error: { main: l ? "#F87171" : "#DC2626" },
      info: { main: l ? "#60A5FA" : "#2563EB" },
      divider: d,
      background: {
        default: l ? "#0B0D12" : "#F6F7F9",
        paper: l ? "#12151C" : "#FFFFFF"
      },
      text: l ? { primary: "#E7E9EE", secondary: "#9AA3B2", disabled: "#5C6474" } : { primary: "#111827", secondary: "#6B7280", disabled: "#9CA3AF" }
    },
    shape: { borderRadius: r },
    typography: {
      fontFamily: o,
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.02em" },
      h6: { fontWeight: 650, letterSpacing: "-0.01em" },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 }
    },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: "none" } }
      },
      MuiButton: {
        defaultProps: { disableElevation: !0 },
        styleOverrides: {
          root: { borderRadius: 8, paddingInline: 14, minHeight: 36 },
          sizeSmall: { minHeight: 32, paddingInline: 12 }
        }
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
      MuiTextField: { defaultProps: { size: "small" } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: l ? "rgba(255,255,255,0.02)" : "#FFFFFF",
            "& fieldset": { borderColor: d },
            "&:hover fieldset": { borderColor: P(i, 0.45) }
          },
          input: { "&::placeholder": { opacity: 0.7 } }
        }
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 7 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiTooltip: {
        styleOverrides: { tooltip: { fontSize: 12, borderRadius: 7, paddingBlock: 6 } }
      },
      MuiMenu: { styleOverrides: { paper: { borderRadius: 10, border: `1px solid ${d}` } } }
    }
  }, a);
}
export {
  ti as CollectionField,
  Yt as ConfirmDialog,
  ai as CropDialog,
  Xt as EmptyState,
  yi as FormField,
  Ze as GridBase,
  Ht as GridToolbar,
  ni as ImageUploadField,
  Qt as Loading,
  Ji as ModelDialog,
  Se as ModelForm,
  ji as ModelKitProvider,
  Ye as ModelPage,
  Yi as ModelScreen,
  Ut as PageHeader,
  Zi as StatusChip,
  Wt as ToastProvider,
  Xi as UiModel,
  Ki as configureFormats,
  Gi as createApiClient,
  Vt as createTokenStore,
  er as createUiKitTheme,
  Hi as dateOnly,
  _t as dateTime,
  jt as getFieldComponent,
  Ui as getFieldType,
  Gt as isArrayFieldType,
  Kt as isSerializedFieldType,
  qt as isValidatedFieldType,
  Nt as makeCrud,
  Bi as money,
  qi as multipart,
  $ as registerFieldType,
  Qi as registeredFieldTypes,
  _i as restCrud,
  we as useCrud,
  Et as useImageUploader,
  Xe as useLookupSource,
  Ce as useModelKit,
  j as useToast
};
//# sourceMappingURL=ui-kit.js.map
