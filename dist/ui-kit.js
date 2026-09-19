import { createContext as e, useCallback as t, useContext as n, useEffect as r, useMemo as i, useState as a } from "react";
import { Alert as o, Avatar as s, Box as c, Button as l, Card as u, CardContent as d, Checkbox as f, Chip as p, CircularProgress as m, Dialog as h, DialogActions as g, DialogContent as _, DialogContentText as v, DialogTitle as y, FormControl as b, FormControlLabel as x, FormHelperText as S, Grid as C, IconButton as w, InputAdornment as T, InputLabel as E, LinearProgress as D, MenuItem as O, Paper as k, Select as A, Slider as j, Snackbar as M, Stack as N, TextField as P, Tooltip as ee, Typography as F } from "@mui/material";
import { Fragment as te, jsx as I, jsxs as L } from "react/jsx-runtime";
import R from "axios";
import * as z from "yup";
import { useLocation as ne, useNavigate as re, useParams as ie } from "react-router-dom";
import { useQuery as ae, useQueryClient as oe } from "@tanstack/react-query";
import { DataGrid as se, GridFooterContainer as ce, GridPagination as le } from "@mui/x-data-grid";
import { alpha as B, createTheme as V } from "@mui/material/styles";
import ue from "@mui/icons-material/Add";
import de from "@mui/icons-material/Refresh";
import fe from "@mui/icons-material/Edit";
import pe from "@mui/icons-material/Delete";
import me from "@mui/icons-material/Search";
import he from "@mui/icons-material/Close";
import ge from "@mui/icons-material/InboxOutlined";
import { useFormik as H } from "formik";
import { Add as _e, ArrowBack as U, CloudUpload as W, Delete as ve, Edit as ye } from "@mui/icons-material";
import G from "@mui/icons-material/PhotoCamera";
import be from "react-easy-crop";
//#region src/components/Toast.jsx
var K = e(null);
function q({ children: e }) {
	let [n, r] = a({
		open: !1,
		message: "",
		severity: "success"
	}), i = t((e, t = "success") => r({
		open: !0,
		message: e,
		severity: t
	}), []);
	return /* @__PURE__ */ L(K.Provider, {
		value: {
			success: (e) => i(e, "success"),
			error: (e) => i(typeof e == "string" ? e : e?.message || "Something went wrong", "error"),
			info: (e) => i(e, "info"),
			warning: (e) => i(e, "warning")
		},
		children: [e, /* @__PURE__ */ I(M, {
			open: n.open,
			autoHideDuration: 4e3,
			onClose: () => r((e) => ({
				...e,
				open: !1
			})),
			anchorOrigin: {
				vertical: "bottom",
				horizontal: "center"
			},
			children: /* @__PURE__ */ I(o, {
				severity: n.severity,
				variant: "filled",
				onClose: () => r((e) => ({
					...e,
					open: !1
				})),
				children: n.message
			})
		})]
	});
}
var J = () => n(K);
//#endregion
//#region src/api/crud.js
function Y({ client: e, connections: t = {} }) {
	let n = (e) => {
		let n = t[e];
		if (!n) throw Error(`[ui-kit] No connection for "${e}". Add it to the connections map on <ModelKitProvider>.`);
		return n;
	}, r = () => {
		if (!e) throw Error("[ui-kit] No axios client configured on <ModelKitProvider>.");
		return e;
	};
	return {
		list: (e, t = {}) => r().get(n(e), { params: t }),
		load: (e, t) => r().get(n(e), { params: { id: t } }),
		save: (e, { id: t, ...i } = {}) => t == null ? r().post(n(e), i) : r().put(n(e), {
			id: t,
			...i
		}),
		deleteOne: (e, t) => r().delete(n(e), { data: { id: t } })
	};
}
function xe({ client: e, connections: t = {} }) {
	let n = (e) => t[e] ?? `/${e}`;
	return {
		list: (t, r = {}) => e.get(n(t), { params: r }),
		load: (t, r) => e.get(`${n(t)}/${r}`),
		save: (t, { id: r, ...i } = {}) => r == null ? e.post(n(t), i) : e.put(`${n(t)}/${r}`, i),
		deleteOne: (t, r) => e.delete(`${n(t)}/${r}`)
	};
}
//#endregion
//#region src/context/ModelKitProvider.jsx
var Se = e(null);
function Ce({ children: e, client: t = null, connections: n = {}, crud: r = null, getLookupValues: a = null, uploadImage: o = null, toast: s = !0 }) {
	let c = i(() => ({
		crud: {
			...Y({
				client: t,
				connections: n
			}),
			...r ?? {}
		},
		getLookupValues: a,
		uploadImage: o
	}), [
		t,
		n,
		r,
		a,
		o
	]), l = /* @__PURE__ */ I(Se.Provider, {
		value: c,
		children: e
	});
	return s ? /* @__PURE__ */ I(q, { children: l }) : l;
}
function we() {
	let e = n(Se);
	if (!e) throw Error("[ui-kit] Wrap your app in <ModelKitProvider>.");
	return e;
}
function Te(e) {
	let { crud: t } = we(), n = e?.crud;
	return i(() => n ? {
		...t,
		...n
	} : t, [t, n]);
}
var Ee = (e, t) => () => Promise.reject({ message: `[ui-kit] \`${e}\` fields need \`${t}\` on <ModelKitProvider>.` });
function De() {
	let { getLookupValues: e } = we();
	return e ?? Ee("lookup/multilookup", "getLookupValues");
}
function Oe() {
	let { uploadImage: e } = we();
	return e ?? Ee("imageUpload", "uploadImage");
}
//#endregion
//#region src/api/createApiClient.js
function ke({ accessKey: e = "mk_access", refreshKey: t = "mk_refresh", extraKeys: n = [], storage: r = typeof localStorage < "u" ? localStorage : null } = {}) {
	let i = /* @__PURE__ */ new Map(), a = (e) => r ? r.getItem(e) : i.get(e) ?? null, o = (e, t) => r ? r.setItem(e, t) : i.set(e, t), s = (e) => r ? r.removeItem(e) : i.delete(e);
	return {
		get access() {
			return a(e);
		},
		get refresh() {
			return a(t);
		},
		set(n, r) {
			n && o(e, n), r && o(t, r);
		},
		clear() {
			[
				e,
				t,
				...n
			].forEach(s);
		}
	};
}
function Ae({ baseURL: e = "", timeout: t = 2e4, tokens: n = ke(), refresh: r = {
	url: null,
	buildBody: (e) => ({ refreshToken: e }),
	pick: (e) => e?.data ?? e
}, onUnauthorized: i = null, sendTimezone: a = !0, headers: o = {} } = {}) {
	let s = R.create({
		baseURL: e,
		timeout: t,
		headers: o
	});
	return s.interceptors.request.use((e) => {
		let t = n.access;
		if (t && (e.headers.Authorization = `Bearer ${t}`), a) {
			let t = Intl.DateTimeFormat().resolvedOptions().timeZone;
			t && (e.headers["X-Timezone"] = t);
		}
		return e;
	}), s.interceptors.response.use((e) => e.data, async (e) => {
		let t = e.config;
		if (e.response?.status === 401 && t && !t._retried && r?.url && n.refresh) {
			t._retried = !0;
			try {
				let { data: e } = await R.post(r.url, r.buildBody(n.refresh)), i = r.pick(e);
				return n.set(i.accessToken, i.refreshToken), t.headers.Authorization = `Bearer ${i.accessToken}`, s(t);
			} catch {
				return n.clear(), i?.(), Promise.reject({ message: "Session expired. Please sign in again." });
			}
		}
		return e.response?.status === 401 && !r?.url && (n.clear(), i?.()), e.response?.data?.error ? Promise.reject(e.response.data.error) : e.code === "ECONNABORTED" ? Promise.reject({ message: "Request timed out. Check your connection." }) : Promise.reject({ message: e.message || "Network error" });
	}), s;
}
var je = {
	headers: { "Content-Type": "multipart/form-data" },
	timeout: 12e4,
	transformRequest: (e) => e
}, X = {
	locale: "en-IN",
	currency: "INR"
};
function Me({ locale: e, currency: t } = {}) {
	e && (X.locale = e), t && (X.currency = t);
}
var Ne = (e) => new Intl.NumberFormat(X.locale, {
	style: "currency",
	currency: X.currency,
	maximumFractionDigits: 2
}).format(Number(e || 0)), Pe = (e) => e ? new Date(e).toLocaleString(X.locale, {
	dateStyle: "medium",
	timeStyle: "short"
}) : "—", Fe = (e) => e ? new Date(e).toLocaleDateString(X.locale, { dateStyle: "medium" }) : "—", Z = /* @__PURE__ */ new Map();
function Q(e, t = {}) {
	if (!e) throw Error("[ui-kit] registerFieldType needs a type name.");
	return Z.set(e, {
		component: t.component ?? null,
		arrayValue: t.arrayValue ?? !1,
		validate: t.validate ?? !0,
		serialize: t.serialize ?? !0
	}), Z.get(e);
}
var Ie = (e) => Z.get(e) ?? null, Le = (e) => Z.get(e)?.component ?? null, Re = (e) => Z.get(e)?.arrayValue === !0, ze = (e) => Z.get(e)?.validate !== !1, Be = (e) => Z.get(e)?.serialize !== !1, Ve = () => Array.from(Z.keys());
Q("boolean", {}), Q("number", {}), Q("date", {}), Q("datetime", {}), Q("time", {}), Q("email", {}), Q("textarea", {}), Q("select", {}), Q("lookup", {}), Q("multilookup", { arrayValue: !0 }), Q("imageUpload", {}), Q("image", { validate: !1 }), Q("gallery", {
	arrayValue: !0,
	validate: !1,
	serialize: !1
}), Q("collection", {
	arrayValue: !0,
	validate: !1,
	serialize: !1
}), Q("preview", {
	validate: !1,
	serialize: !1
});
//#endregion
//#region src/model/UiModel.js
var He = class {
	constructor(e) {
		let { api: t, title: n = "", subtitle: r = "", columns: i = [], customFilters: a = [], gridActions: o = null, formActions: s = null, rowActions: c = null, dialogTitle: l = null, editable: u = !0, creatable: d, loadDetail: f = !1, validateFn: p = null, save: m = null, crud: h = null, sectionSpan: g = {}, headerActions: _ = null, limit: v = 50, height: y = 620, timestamps: b = !0, deletable: x, combos: S = [], labelFields: C = [
			"name",
			"title",
			"subject",
			"label"
		] } = e;
		Object.assign(this, {
			api: t,
			title: n,
			subtitle: r,
			columns: i,
			customFilters: a,
			gridActions: o,
			formActions: s,
			rowActions: c,
			dialogTitle: l,
			editable: u,
			loadDetail: f,
			validateFn: p,
			save: m,
			crud: h,
			sectionSpan: g,
			headerActions: _,
			limit: v,
			height: y,
			timestamps: b,
			combos: S,
			labelFields: C
		}), this.creatable = d ?? u, this.deletable = x ?? u;
	}
	_timestampColumns(e) {
		if (!this.timestamps) return [];
		let t = new Set(e.map((e) => e.field)), n = (e, t) => ({
			field: e,
			headerName: t,
			width: 165,
			readOnly: !0,
			hideInForm: !0,
			type: "date",
			filterable: !1,
			valueGetter: (e) => e ? new Date(e) : null,
			valueFormatter: (e) => e ? Pe(e) : "—"
		});
		return [...t.has("createdAt") ? [] : [n("createdAt", "Created On")], ...t.has("updatedAt") ? [] : [n("updatedAt", "Modified On")]];
	}
	getGridColumns() {
		let e = this.columns.filter((e) => !e.hideInGrid);
		return [...e, ...this._timestampColumns(e)];
	}
	getFormFields() {
		return this.columns.filter((e) => e.field !== "__actions__" && !e.hideInForm);
	}
	getFormSections() {
		let e = [], t = /* @__PURE__ */ new Map();
		for (let n of this.getFormFields()) {
			let r = n.section || "Details";
			t.has(r) || (t.set(r, []), e.push(r)), t.get(r).push(n);
		}
		return e.map((e) => ({
			section: e,
			fields: t.get(e)
		}));
	}
	getDefaultValues(e = {}) {
		let t = {};
		e.id != null && (t.id = e.id);
		for (let n of this.getFormFields()) {
			let r = (n.formValue ? n.formValue(e) : e[n.field]) ?? n.defaultValue;
			if (Re(n.type)) {
				t[n.field] = Array.isArray(r) ? r : [];
				continue;
			}
			switch (n.type) {
				case "boolean":
					t[n.field] = r ?? !1;
					break;
				case "number":
					t[n.field] = r == null ? "" : String(r);
					break;
				case "date": {
					let e = r ? new Date(r) : null;
					t[n.field] = e && !isNaN(e) ? e.toISOString().slice(0, 10) : "";
					break;
				}
				case "datetime": {
					let e = r ? new Date(r) : null;
					t[n.field] = e && !isNaN(e) ? e.toISOString().slice(0, 16) : "";
					break;
				}
				default: t[n.field] = r == null ? "" : String(r);
			}
		}
		return t;
	}
	getValidationSchema() {
		let e = {};
		for (let t of this.getFormFields()) {
			if (t.readOnly || !ze(t.type)) continue;
			let n = t.formLabel ?? t.headerName ?? t.field, r;
			if (Re(t.type)) {
				r = z.array(), t.required && (r = r.min(1, `Select at least one ${n.toLowerCase()}`)), e[t.field] = r.label(n);
				continue;
			}
			switch (t.type) {
				case "boolean":
					r = z.boolean();
					break;
				case "number":
					r = z.number().transform((e, t) => t === "" ? void 0 : Number(t)).typeError(`${n} must be a number`), t.min != null && (r = r.min(t.min, `Minimum value is ${t.min}`)), t.max != null && (r = r.max(t.max, `Maximum value is ${t.max}`));
					break;
				case "email":
					r = z.string().email("Invalid email address"), t.minLength != null && (r = r.min(t.minLength, `Minimum ${t.minLength} characters`)), t.maxLength != null && (r = r.max(t.maxLength, `Maximum ${t.maxLength} characters`));
					break;
				default: r = z.string(), t.minLength != null && (r = r.min(t.minLength, `Minimum ${t.minLength} characters`)), t.maxLength != null && (r = r.max(t.maxLength, `Maximum ${t.maxLength} characters`)), t.pattern && (r = r.matches(t.pattern, t.patternMessage ?? "Invalid format"));
			}
			r = r.label(n), t.required && t.showIf ? r = r.nullable().optional().test("required-when-visible", `${n} is required`, function(e) {
				return !t.showIf(this.parent) || e != null && e !== "";
			}) : t.required ? r = r.required(`${n} is required`) : t.type !== "boolean" && (r = r.nullable().optional()), e[t.field] = r;
		}
		return z.object(e);
	}
	getFieldValue(e, t) {
		if (e.formValue) return e.formValue(t);
		let n = t[e.field];
		return e.valueGetter ? e.valueGetter(n) : e.valueFormatter ? e.valueFormatter(n) : n ?? "—";
	}
	getDialogTitle(e) {
		if (this.dialogTitle) return this.dialogTitle(e);
		let t = this.labelFields.map((t) => e?.[t]).find((e) => e != null && e !== "") ?? (e?.id ? `#${e.id}` : "");
		return `${this.title}${t ? ": " + t : ""}`;
	}
	serialize(e) {
		let t = {};
		e.id != null && (t.id = e.id);
		for (let n of this.getFormFields()) {
			if (n.readOnly || !Be(n.type)) continue;
			let r = e[n.field];
			n.type === "number" && (r = r === "" ? null : Number(r)), t[n.field] = r;
		}
		return t;
	}
};
//#endregion
//#region src/components/GridToolbar.jsx
function Ue({ filter: e, value: t, onChange: n }) {
	let [i, o] = a(t ?? "");
	return r(() => {
		o(t ?? "");
	}, [t]), r(() => {
		let r = setTimeout(() => {
			i !== (t ?? "") && n(e.field, i);
		}, 350);
		return () => clearTimeout(r);
	}, [i]), /* @__PURE__ */ I(P, {
		size: "small",
		placeholder: e.placeholder ?? "Search…",
		value: i,
		onChange: (e) => o(e.target.value),
		sx: {
			minWidth: 260,
			flexGrow: {
				xs: 1,
				sm: 0
			}
		},
		slotProps: { input: {
			startAdornment: /* @__PURE__ */ I(T, {
				position: "start",
				children: /* @__PURE__ */ I(me, { sx: {
					fontSize: 18,
					color: "text.disabled"
				} })
			}),
			endAdornment: i ? /* @__PURE__ */ I(T, {
				position: "end",
				children: /* @__PURE__ */ I(w, {
					size: "small",
					onClick: () => o(""),
					edge: "end",
					children: /* @__PURE__ */ I(he, { sx: { fontSize: 15 } })
				})
			}) : null
		} }
	});
}
function We({ filters: e = [], filterValues: t = {}, onFilterChange: n, onClear: r, combos: i = {} }) {
	if (!e.length) return null;
	let a = e.some((e) => {
		let n = t[e.field];
		return n != null && n !== "";
	});
	return /* @__PURE__ */ L(N, {
		direction: "row",
		spacing: 1.25,
		useFlexGap: !0,
		sx: {
			flexWrap: "wrap",
			alignItems: "center",
			px: 2,
			py: 1.75,
			borderBottom: "1px solid",
			borderColor: "divider"
		},
		children: [e.map((e) => {
			if (e.type === "search") return /* @__PURE__ */ I(Ue, {
				filter: e,
				value: t[e.field],
				onChange: n
			}, e.field);
			if (e.type === "select") {
				let r = e.optionsFromCombo ? (i[e.optionsFromCombo] || []).map((e) => ({
					value: e.value,
					label: e.value
				})) : e.options;
				return /* @__PURE__ */ L(P, {
					select: !0,
					size: "small",
					label: e.label,
					value: t[e.field] ?? "",
					onChange: (t) => n(e.field, t.target.value),
					sx: { minWidth: e.minWidth ?? 160 },
					children: [/* @__PURE__ */ I(O, {
						value: "",
						children: "All"
					}), r.map((e) => /* @__PURE__ */ I(O, {
						value: e.value,
						children: e.label
					}, e.value))]
				}, e.field);
			}
			return null;
		}), a && r && /* @__PURE__ */ I(l, {
			size: "small",
			color: "inherit",
			onClick: r,
			sx: {
				color: "text.secondary",
				ml: "auto"
			},
			children: "Clear filters"
		})]
	});
}
//#endregion
//#region src/components/ui.jsx
function Ge({ title: e, subtitle: t, action: n }) {
	return /* @__PURE__ */ L(N, {
		direction: {
			xs: "column",
			sm: "row"
		},
		sx: {
			alignItems: {
				xs: "stretch",
				sm: "center"
			},
			justifyContent: "space-between",
			gap: 2,
			mb: 2.5
		},
		children: [/* @__PURE__ */ L(c, {
			sx: { minWidth: 0 },
			children: [/* @__PURE__ */ I(F, {
				variant: "h5",
				sx: {
					fontWeight: 700,
					letterSpacing: "-0.02em"
				},
				children: e
			}), t && /* @__PURE__ */ I(F, {
				variant: "body2",
				sx: {
					color: "text.secondary",
					mt: .25
				},
				children: t
			})]
		}), n]
	});
}
function Ke({ label: e = "Loading…" }) {
	return /* @__PURE__ */ L(c, {
		sx: {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			gap: 2,
			py: 10
		},
		children: [/* @__PURE__ */ I(m, {
			size: 26,
			thickness: 4
		}), /* @__PURE__ */ I(F, {
			variant: "body2",
			sx: { color: "text.secondary" },
			children: e
		})]
	});
}
function qe({ message: e = "Nothing here yet.", hint: t }) {
	return /* @__PURE__ */ L(N, {
		spacing: 1,
		sx: {
			alignItems: "center",
			justifyContent: "center",
			py: 6,
			px: 3,
			textAlign: "center"
		},
		children: [
			/* @__PURE__ */ I(c, {
				sx: (e) => ({
					width: 44,
					height: 44,
					borderRadius: "50%",
					display: "grid",
					placeItems: "center",
					bgcolor: B(e.palette.text.primary, .05),
					color: "text.disabled"
				}),
				children: /* @__PURE__ */ I(ge, { fontSize: "small" })
			}),
			/* @__PURE__ */ I(F, {
				variant: "body2",
				sx: { fontWeight: 600 },
				children: e
			}),
			t && /* @__PURE__ */ I(F, {
				variant: "caption",
				sx: { color: "text.secondary" },
				children: t
			})
		]
	});
}
var Je = {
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
function Ye({ value: e, size: t = "small" }) {
	if (e == null || e === "") return /* @__PURE__ */ I(F, {
		variant: "body2",
		sx: { color: "text.disabled" },
		children: "—"
	});
	let n = Je[String(e).toLowerCase()] || "default";
	return /* @__PURE__ */ I(p, {
		size: t,
		label: String(e).replace(/_/g, " "),
		sx: (e) => {
			let t = n === "default" ? e.palette.text.secondary : e.palette[n].main;
			return {
				textTransform: "capitalize",
				fontWeight: 600,
				border: "1px solid",
				borderColor: B(t, .22),
				bgcolor: B(t, .1),
				color: e.palette.mode === "dark" ? t : B(t, .95),
				"& .MuiChip-label": { px: 1 }
			};
		}
	});
}
function Xe({ open: e, title: t, message: n, confirmLabel: r = "Confirm", danger: i, onConfirm: a, onClose: o, loading: s }) {
	return /* @__PURE__ */ L(h, {
		open: e,
		onClose: s ? void 0 : o,
		maxWidth: "xs",
		fullWidth: !0,
		slotProps: { paper: { sx: {
			borderRadius: 3,
			p: .5
		} } },
		children: [
			/* @__PURE__ */ I(y, {
				sx: {
					fontWeight: 700,
					pb: 1
				},
				children: t
			}),
			/* @__PURE__ */ I(_, { children: /* @__PURE__ */ I(v, {
				sx: { fontSize: 14 },
				children: n
			}) }),
			/* @__PURE__ */ L(g, {
				sx: {
					px: 3,
					pb: 2.5,
					gap: 1
				},
				children: [/* @__PURE__ */ I(l, {
					onClick: o,
					disabled: s,
					color: "inherit",
					children: "Cancel"
				}), /* @__PURE__ */ I(l, {
					onClick: a,
					disabled: s,
					variant: "contained",
					color: i ? "error" : "primary",
					sx: { minWidth: 96 },
					children: s ? /* @__PURE__ */ I(m, {
						size: 18,
						color: "inherit"
					}) : r
				})]
			})
		]
	});
}
//#endregion
//#region src/components/GridBase.jsx
function Ze({ onRefresh: e, rowCount: t, label: n }) {
	let [r, i] = a(!1);
	return /* @__PURE__ */ L(ce, {
		sx: {
			px: 1,
			borderTop: "1px solid",
			borderColor: "divider"
		},
		children: [/* @__PURE__ */ L(N, {
			direction: "row",
			spacing: .5,
			sx: {
				alignItems: "center",
				pl: 1
			},
			children: [/* @__PURE__ */ I(ee, {
				title: "Refresh",
				children: /* @__PURE__ */ I(w, {
					size: "small",
					onClick: () => {
						i(!0), e();
					},
					children: /* @__PURE__ */ I(de, {
						fontSize: "small",
						onAnimationEnd: () => i(!1),
						sx: {
							animation: r ? "gridRefreshSpin 0.6s ease" : "none",
							"@keyframes gridRefreshSpin": {
								from: { transform: "rotate(0deg)" },
								to: { transform: "rotate(360deg)" }
							}
						}
					})
				})
			}), /* @__PURE__ */ L(F, {
				variant: "caption",
				sx: { color: "text.secondary" },
				children: [
					t,
					" ",
					n,
					t === 1 ? "" : "s"
				]
			})]
		}), /* @__PURE__ */ I(le, {})]
	});
}
function Qe() {
	return /* @__PURE__ */ I(D, { sx: { height: 2 } });
}
function $e({ model: e, basePath: t, onOpen: n, onNew: r }) {
	let i = e.api, o = e.getGridColumns(), s = e.customFilters ?? [], u = o.filter((e) => e.headerFilter && e.lookupKey).map((e) => e.lookupKey), d = Array.from(/* @__PURE__ */ new Set([...e.combos ?? [], ...u])).join(","), f = e.height ?? 620, p = [
		5,
		10,
		20,
		50,
		100
	], m = Object.fromEntries(s.map((e) => [e.field, e.defaultValue ?? ""])), h = oe(), g = re(), _ = J(), { list: v, deleteOne: y } = Te(e), b = () => h.invalidateQueries({ queryKey: [i] }), x = (t ?? `/${i}`).replace(/\/+$/, ""), S = n ?? ((e) => g(`${x}/${e.id}`)), C = r ?? (() => g(`${x}/new`)), T = e.editable, E = e.deletable ?? e.editable, [D, O] = a(m), [A, j] = a({ items: [] }), [M, P] = a(0), [F, te] = a(e.limit ?? 50), [R, z] = a(null), [ne, ie] = a(!1), ce = async () => {
		if (R) {
			ie(!0);
			try {
				await y(i, R.id), _.success(`${e.title} deleted`), z(null), b();
			} catch (e) {
				_.error(e);
			} finally {
				ie(!1);
			}
		}
	}, le = (e, t) => {
		O((n) => ({
			...n,
			[e]: t
		})), P(0);
	}, V = o.filter((e) => e.headerFilter && (e.lookupKey || e.type === "boolean")).map((e) => ({
		type: "select",
		field: e.field,
		label: e.headerName,
		__boolean: e.type === "boolean",
		optionsFromCombo: e.lookupKey || void 0,
		options: e.type === "boolean" ? [{
			value: "true",
			label: "Yes"
		}, {
			value: "false",
			label: "No"
		}] : []
	})), de = [...s, ...V], me = (e) => {
		let t = A.items.find((t) => t.field === e);
		return t ? String(t.value) : "";
	}, he = {
		...D,
		...Object.fromEntries(V.map((e) => [e.field, me(e.field)]))
	}, ge = (e, t) => {
		let n = V.find((t) => t.field === e);
		if (!n) return le(e, t);
		j((r) => {
			let i = r.items.filter((t) => t.field !== e);
			return t !== "" && i.push({
				field: e,
				operator: "is",
				value: n.__boolean ? t === "true" : t
			}), { items: i };
		}), P(0);
	}, H = () => {
		O(m), j({ items: [] }), P(0);
	}, _e = (A.items || []).filter((e) => e.value !== void 0 && e.value !== "" || ["isEmpty", "isNotEmpty"].includes(e.operator)).map((e) => {
		let t = o.find((t) => t.field === e.field)?.type, n = t === "number" ? "number" : t === "boolean" ? "boolean" : t === "date" ? "date" : "string";
		return {
			fieldName: e.field,
			operator: e.operator,
			value: e.value,
			type: n
		};
	}), U = _e.length ? JSON.stringify(_e) : "", { data: W, isLoading: ve, isFetching: ye, error: G } = ae({
		queryKey: [
			i,
			D,
			U,
			M,
			F
		],
		queryFn: async () => {
			let e = {
				page: M + 1,
				limit: F
			};
			return Object.entries(D).forEach(([t, n]) => {
				n && (e[t] = n);
			}), U && (e.filters = U), d && (e.combos = d), v(i, e);
		},
		keepPreviousData: !0
	}), be = W?.data ?? [], K = W?.pagination?.total ?? be.length, q = W?.combos ?? {}, Y = e.rowActions, xe = (T || E || Y) && {
		field: "__actions__",
		headerName: "",
		width: Y ? 150 : 96,
		sortable: !1,
		filterable: !1,
		disableColumnMenu: !0,
		align: "right",
		headerAlign: "right",
		renderCell: ({ row: e }) => /* @__PURE__ */ L(N, {
			direction: "row",
			spacing: .25,
			className: "rowActions",
			sx: {
				justifyContent: "flex-end",
				width: "100%"
			},
			children: [
				Y && /* @__PURE__ */ I(Y, {
					row: e,
					onRefresh: b
				}),
				T && /* @__PURE__ */ I(ee, {
					title: "Edit",
					children: /* @__PURE__ */ I(w, {
						size: "small",
						onClick: (t) => {
							t.stopPropagation(), S(e);
						},
						children: /* @__PURE__ */ I(fe, { sx: { fontSize: 17 } })
					})
				}),
				E && /* @__PURE__ */ I(ee, {
					title: "Delete",
					children: /* @__PURE__ */ I(w, {
						size: "small",
						color: "error",
						onClick: (t) => {
							t.stopPropagation(), z(e);
						},
						children: /* @__PURE__ */ I(pe, { sx: { fontSize: 17 } })
					})
				})
			]
		})
	}, Se = o.map((e) => e.headerFilter === !1 ? {
		...e,
		filterable: !1
	} : e.headerFilter && e.lookupKey ? {
		...e,
		type: "singleSelect",
		valueOptions: (q[e.lookupKey] || []).map((e) => e.value)
	} : e), Ce = xe ? [...Se, xe] : Se;
	return /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ I(Ge, {
			title: e.title,
			subtitle: e.subtitle,
			action: (e.gridActions || e.creatable) && /* @__PURE__ */ L(N, {
				direction: "row",
				spacing: 1,
				children: [e.gridActions && /* @__PURE__ */ I(e.gridActions, { onRefresh: b }), e.creatable && /* @__PURE__ */ L(l, {
					variant: "contained",
					startIcon: /* @__PURE__ */ I(ue, { sx: { fontSize: 18 } }),
					onClick: C,
					children: ["New ", e.title]
				})]
			})
		}),
		G && /* @__PURE__ */ I(k, {
			sx: (e) => ({
				mb: 2,
				px: 2,
				py: 1.25,
				borderRadius: 2,
				fontSize: 14,
				color: "error.main",
				bgcolor: B(e.palette.error.main, .08),
				border: "1px solid",
				borderColor: B(e.palette.error.main, .2)
			}),
			children: G?.message || "Failed to load data."
		}),
		/* @__PURE__ */ L(k, {
			sx: {
				borderRadius: 3,
				border: "1px solid",
				borderColor: "divider",
				overflow: "hidden"
			},
			children: [/* @__PURE__ */ I(We, {
				filters: de,
				filterValues: he,
				onFilterChange: ge,
				onClear: H,
				combos: q
			}), /* @__PURE__ */ I(se, {
				rows: be,
				columns: Ce,
				loading: ve || ye,
				getRowId: (e) => e.id,
				rowCount: K,
				rowHeight: 52,
				columnHeaderHeight: 44,
				paginationMode: "server",
				paginationModel: {
					page: M,
					pageSize: F
				},
				pageSizeOptions: p,
				onPaginationModelChange: (e) => {
					P(e.page), te(e.pageSize);
				},
				disableRowSelectionOnClick: !0,
				disableColumnSelector: !0,
				disableDensitySelector: !0,
				filterMode: "server",
				filterModel: A,
				onFilterModelChange: (e) => {
					j(e), P(0);
				},
				slots: {
					footer: Ze,
					loadingOverlay: Qe,
					noRowsOverlay: () => /* @__PURE__ */ I(qe, {
						message: `No ${e.title.toLowerCase()}s found`,
						hint: "Try clearing the filters, or create one."
					})
				},
				slotProps: { footer: {
					onRefresh: b,
					rowCount: K,
					label: e.title.toLowerCase()
				} },
				onRowDoubleClick: ({ row: e }) => S(e),
				sx: (e) => ({
					height: f,
					border: 0,
					"--DataGrid-overlayHeight": "240px",
					"& .MuiDataGrid-columnHeaders": {
						borderBottom: "1px solid",
						borderColor: "divider"
					},
					"& .MuiDataGrid-columnHeader": { bgcolor: e.palette.mode === "dark" ? B(e.palette.common.white, .02) : B(e.palette.text.primary, .015) },
					"& .MuiDataGrid-columnHeaderTitle": {
						fontSize: 11.5,
						fontWeight: 700,
						letterSpacing: "0.05em",
						textTransform: "uppercase",
						color: e.palette.text.secondary
					},
					"& .MuiDataGrid-columnSeparator": { display: "none" },
					"& .MuiDataGrid-cell": {
						fontSize: 14,
						borderColor: "divider"
					},
					"& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": { outline: "none" },
					"& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": { outline: "none" },
					"& .MuiDataGrid-row": { cursor: "pointer" },
					"& .MuiDataGrid-row:hover": { bgcolor: B(e.palette.primary.main, .045) },
					"& .rowActions": {
						opacity: .45,
						transition: "opacity .15s"
					},
					"& .MuiDataGrid-row:hover .rowActions": { opacity: 1 },
					"& .MuiDataGrid-footerContainer": { minHeight: 48 },
					"& .MuiDataGrid-overlayWrapperInner": {
						display: "grid",
						placeItems: "center"
					},
					"& .MuiTablePagination-root": { fontSize: 13 }
				})
			})]
		}),
		/* @__PURE__ */ I(Xe, {
			open: !!R,
			title: `Delete ${e.title}`,
			message: `Delete "${R?.title || R?.name || R?.id}"? This cannot be undone.`,
			confirmLabel: "Delete",
			danger: !0,
			loading: ne,
			onClose: () => z(null),
			onConfirm: ce
		})
	] });
}
//#endregion
//#region src/fields/CollectionField.jsx
function et({ col: e, value: t, recordId: n, readOnly: i = !1 }) {
	let o = J(), s = e.itemModel, [f, p] = a(Array.isArray(t) ? t : []), [v, b] = a(null), [x, S] = a(null), [T, E] = a(null), D = e.formLabel ?? e.headerName ?? e.field, O = s.title.toLowerCase();
	if (r(() => {
		p(Array.isArray(t) ? t : []);
	}, [t]), !n) return /* @__PURE__ */ L(F, {
		variant: "caption",
		sx: { color: "text.secondary" },
		children: [
			D,
			": save the record first to manage ",
			O,
			"s."
		]
	});
	let k = (e, t) => {
		p((n) => t === "add" ? [...n, e] : n.map((t) => t.id === e.id ? {
			...t,
			...e
		} : t)), b(null);
	}, A = async (t) => {
		if (window.confirm(`Remove ${t.name || "this " + O}?`)) {
			E(t.id);
			try {
				await e.onDelete(t.id, n), p((e) => e.filter((e) => e.id !== t.id));
			} catch (e) {
				o.error(e);
			} finally {
				E(null);
			}
		}
	}, j = e.renderCard || tt, M = e.renderDetail, P = !!M;
	return /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ L(N, {
			direction: "row",
			sx: {
				justifyContent: "space-between",
				alignItems: "center",
				mb: 1
			},
			children: [/* @__PURE__ */ L(F, {
				variant: "subtitle2",
				children: [
					D,
					" (",
					f.length,
					")"
				]
			}), !i && /* @__PURE__ */ L(l, {
				size: "small",
				startIcon: /* @__PURE__ */ I(_e, {}),
				onClick: () => b({
					mode: "add",
					item: null
				}),
				children: ["Add ", O]
			})]
		}),
		f.length === 0 && /* @__PURE__ */ L(F, {
			variant: "body2",
			sx: { color: "text.secondary" },
			children: [
				"No ",
				O,
				"s yet."
			]
		}),
		/* @__PURE__ */ I(C, {
			container: !0,
			spacing: 1.5,
			children: f.map((t) => /* @__PURE__ */ I(C, {
				size: {
					xs: e.cardXs ?? 12,
					sm: e.cardSm ?? 6
				},
				children: /* @__PURE__ */ I(u, {
					variant: "outlined",
					onClick: P ? () => S(t) : void 0,
					sx: P ? {
						cursor: "pointer",
						transition: "box-shadow .15s",
						"&:hover": { boxShadow: 3 }
					} : void 0,
					children: /* @__PURE__ */ I(d, {
						sx: {
							pb: 1,
							"&:last-child": { pb: 1 }
						},
						children: /* @__PURE__ */ L(N, {
							direction: "row",
							sx: {
								justifyContent: "space-between",
								alignItems: "flex-start"
							},
							children: [j(t), !i && /* @__PURE__ */ L(N, {
								direction: "row",
								children: [/* @__PURE__ */ I(w, {
									size: "small",
									onClick: (e) => {
										e.stopPropagation(), b({
											mode: "edit",
											item: t
										});
									},
									children: /* @__PURE__ */ I(ye, { fontSize: "small" })
								}), /* @__PURE__ */ I(w, {
									size: "small",
									color: "error",
									disabled: T === t.id,
									onClick: (e) => {
										e.stopPropagation(), A(t);
									},
									children: T === t.id ? /* @__PURE__ */ I(m, { size: 16 }) : /* @__PURE__ */ I(ve, { fontSize: "small" })
								})]
							})]
						})
					})
				})
			}, t.id))
		}),
		!i && v && /* @__PURE__ */ I(nt, {
			model: s,
			mode: v.mode,
			item: v.item,
			parentId: n,
			onClose: () => b(null),
			onSaved: k
		}),
		x && /* @__PURE__ */ L(h, {
			open: !0,
			onClose: () => S(null),
			maxWidth: "sm",
			fullWidth: !0,
			children: [
				/* @__PURE__ */ I(y, { children: x.name || `${s.title} #${x.id}` }),
				/* @__PURE__ */ I(_, {
					dividers: !0,
					children: M(x)
				}),
				/* @__PURE__ */ I(g, {
					sx: {
						px: 3,
						pb: 2
					},
					children: /* @__PURE__ */ I(l, {
						onClick: () => S(null),
						children: "Close"
					})
				})
			]
		})
	] });
}
function tt(e) {
	let t = [
		e.type,
		e.breed,
		e.age == null ? null : `${e.age} yr`,
		e.gender
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ L(N, {
		direction: "row",
		spacing: 1.5,
		sx: { alignItems: "center" },
		children: [/* @__PURE__ */ I(s, {
			src: e.photoUrl || void 0,
			sx: {
				width: 40,
				height: 40
			},
			children: (e.name || "?").charAt(0)
		}), /* @__PURE__ */ L(c, { children: [/* @__PURE__ */ I(F, {
			variant: "body2",
			sx: { fontWeight: 600 },
			children: e.name || `#${e.id}`
		}), t && /* @__PURE__ */ I(F, {
			variant: "caption",
			sx: { color: "text.secondary" },
			children: t
		})] })]
	});
}
function nt({ model: e, mode: t, item: n, parentId: r, onClose: i, onSaved: a }) {
	let o = J(), s = t === "add", c = H({
		initialValues: e.getDefaultValues(n ?? {}),
		enableReinitialize: !0,
		validationSchema: e.getValidationSchema(),
		validateOnChange: !1,
		onSubmit: async (n, { setSubmitting: i }) => {
			try {
				let i = await e.save(e.serialize(n), {
					isNew: s,
					parentId: r
				});
				a(i?.data ?? i, t);
			} catch (e) {
				o.error(e);
			} finally {
				i(!1);
			}
		}
	});
	return /* @__PURE__ */ L(h, {
		open: !0,
		onClose: i,
		maxWidth: "sm",
		fullWidth: !0,
		children: [
			/* @__PURE__ */ I(y, { children: s ? `Add ${e.title.toLowerCase()}` : `Edit ${e.title.toLowerCase()}` }),
			/* @__PURE__ */ I(_, {
				dividers: !0,
				children: /* @__PURE__ */ I(vt, {
					bare: !0,
					model: e,
					values: c.values,
					errors: c.errors,
					touched: c.touched,
					showAllErrors: c.submitCount > 0,
					onChange: (e, t) => c.setFieldValue(e, t),
					onBlur: (e) => c.setFieldTouched(e, !0)
				})
			}),
			/* @__PURE__ */ L(g, {
				sx: {
					px: 3,
					pb: 2.5,
					gap: 1
				},
				children: [/* @__PURE__ */ I(l, {
					onClick: i,
					disabled: c.isSubmitting,
					color: "inherit",
					sx: { color: "text.secondary" },
					children: "Cancel"
				}), /* @__PURE__ */ I(l, {
					variant: "contained",
					onClick: c.submitForm,
					disabled: c.isSubmitting,
					sx: { minWidth: 88 },
					children: c.isSubmitting ? /* @__PURE__ */ I(m, {
						size: 18,
						color: "inherit"
					}) : "Save"
				})]
			})
		]
	});
}
//#endregion
//#region src/fields/ImageUploadField.jsx
function rt({ col: e, value: t, onChange: n, label: r, disabled: i, height: o = 160 }) {
	let s = J(), u = Oe(), [d, f] = a(!1), p = async (t) => {
		let r = t.target.files?.[0];
		if (t.target.value = "", r) {
			f(!0);
			try {
				let t = new FormData();
				t.append(e?.uploadField ?? "photo", r);
				let i = await u(t, e), a = i?.data?.url || i?.url || (typeof i == "string" ? i : null);
				if (!a) throw Error("Upload failed");
				n(a), s.success("Image uploaded");
			} catch (e) {
				s.error(e);
			} finally {
				f(!1);
			}
		}
	};
	return /* @__PURE__ */ L(c, { children: [
		r && /* @__PURE__ */ I(F, {
			variant: "caption",
			sx: {
				color: "text.secondary",
				display: "block",
				mb: .5
			},
			children: r
		}),
		t ? /* @__PURE__ */ L(c, {
			sx: {
				position: "relative",
				display: "inline-block",
				maxWidth: "100%"
			},
			children: [/* @__PURE__ */ I(c, {
				component: "img",
				src: t,
				alt: "",
				sx: {
					maxWidth: "100%",
					maxHeight: o,
					borderRadius: 1.5,
					display: "block",
					objectFit: "cover",
					border: "1px solid",
					borderColor: "divider"
				}
			}), !i && /* @__PURE__ */ I(w, {
				size: "small",
				onClick: () => n(""),
				sx: {
					position: "absolute",
					top: 4,
					right: 4,
					bgcolor: "rgba(0,0,0,0.55)",
					color: "#fff",
					"&:hover": { bgcolor: "rgba(0,0,0,0.75)" }
				},
				children: /* @__PURE__ */ I(ve, { fontSize: "small" })
			})]
		}) : /* @__PURE__ */ L(l, {
			component: "label",
			variant: "outlined",
			startIcon: d ? /* @__PURE__ */ I(m, { size: 16 }) : /* @__PURE__ */ I(W, {}),
			disabled: i || d,
			sx: { textTransform: "none" },
			children: [d ? "Uploading…" : "Upload image", /* @__PURE__ */ I("input", {
				hidden: !0,
				type: "file",
				accept: "image/*",
				onChange: p,
				disabled: i
			})]
		}),
		t && !i && /* @__PURE__ */ I(N, {
			direction: "row",
			sx: { mt: .5 },
			children: /* @__PURE__ */ L(l, {
				component: "label",
				size: "small",
				sx: { textTransform: "none" },
				disabled: d,
				children: ["Replace", /* @__PURE__ */ I("input", {
					hidden: !0,
					type: "file",
					accept: "image/*",
					onChange: p,
					disabled: i
				})]
			})
		})
	] });
}
//#endregion
//#region src/fields/CropDialog.jsx
async function it(e, t) {
	let n = await new Promise((t, n) => {
		let r = new Image();
		r.crossOrigin = "anonymous", r.onload = () => t(r), r.onerror = n, r.src = e;
	}), r = document.createElement("canvas");
	r.width = Math.round(t.width), r.height = Math.round(t.height), r.getContext("2d").drawImage(n, t.x, t.y, t.width, t.height, 0, 0, t.width, t.height);
	let i = await new Promise((e) => r.toBlob(e, "image/jpeg", .9));
	return new File([i], "upload.jpg", { type: "image/jpeg" });
}
function at({ src: e, aspect: n = 1, onCancel: r, onCropped: i }) {
	let [o, s] = a({
		x: 0,
		y: 0
	}), [u, d] = a(1), [f, p] = a(null), [v, y] = a(!1), b = t((e, t) => p(t), []);
	return /* @__PURE__ */ L(h, {
		open: !0,
		onClose: v ? void 0 : r,
		maxWidth: "sm",
		fullWidth: !0,
		children: [/* @__PURE__ */ L(_, {
			sx: { p: 0 },
			children: [/* @__PURE__ */ I(c, {
				sx: {
					position: "relative",
					width: "100%",
					height: 380,
					bgcolor: "#111"
				},
				children: /* @__PURE__ */ I(be, {
					image: e,
					crop: o,
					zoom: u,
					aspect: n,
					onCropChange: s,
					onZoomChange: d,
					onCropComplete: b,
					objectFit: "contain"
				})
			}), /* @__PURE__ */ L(N, {
				direction: "row",
				spacing: 2,
				sx: {
					alignItems: "center",
					px: 3,
					py: 2
				},
				children: [/* @__PURE__ */ I(F, {
					variant: "caption",
					sx: { color: "text.secondary" },
					children: "Zoom"
				}), /* @__PURE__ */ I(j, {
					min: 1,
					max: 3,
					step: .05,
					value: u,
					onChange: (e, t) => d(t)
				})]
			})]
		}), /* @__PURE__ */ L(g, {
			sx: {
				px: 3,
				pb: 2
			},
			children: [/* @__PURE__ */ I(l, {
				onClick: r,
				disabled: v,
				children: "Cancel"
			}), /* @__PURE__ */ I(l, {
				variant: "contained",
				onClick: async () => {
					if (f) {
						y(!0);
						try {
							i(await it(e, f));
						} finally {
							y(!1);
						}
					}
				},
				disabled: v || !f,
				children: v ? /* @__PURE__ */ I(m, { size: 20 }) : "Crop & upload"
			})]
		})]
	});
}
//#endregion
//#region src/fields/FormField.jsx
var ot = {
	email: "email",
	number: "number",
	date: "date",
	datetime: "datetime-local"
}, st = /* @__PURE__ */ new Set(["date", "datetime"]);
function ct({ col: e, value: t, label: n, disabled: r, recordId: i, onChange: o }) {
	let l = J(), [u, d] = a(!1), [f, p] = a(null), h = e.imageVariant || "avatar", g = e.aspect ?? (h === "cover" ? 16 / 6 : 1), _ = (t) => {
		let n = t.target.files?.[0];
		if (t.target.value = "", n) {
			if (!i) {
				l.error("Save the record first, then upload a photo.");
				return;
			}
			if (!e.upload) {
				l.error("No upload handler configured.");
				return;
			}
			p(URL.createObjectURL(n));
		}
	}, v = async (t) => {
		p(null), d(!0);
		try {
			let n = await e.upload(t, i);
			o(e.field, n), l.success("Photo uploaded");
		} catch (e) {
			l.error(e);
		} finally {
			d(!1);
		}
	}, y = /* @__PURE__ */ I("input", {
		hidden: !0,
		type: "file",
		accept: "image/*",
		disabled: r,
		onChange: _
	}), b = f && /* @__PURE__ */ I(at, {
		src: f,
		aspect: g,
		onCancel: () => p(null),
		onCropped: v
	});
	return h === "cover" ? /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ I(F, {
			variant: "caption",
			sx: {
				color: "text.secondary",
				display: "block",
				mb: 1
			},
			children: n
		}),
		/* @__PURE__ */ L(c, {
			component: "label",
			sx: {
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
			},
			children: [u ? /* @__PURE__ */ I(m, { size: 22 }) : !t && /* @__PURE__ */ L(N, {
				spacing: .5,
				sx: {
					alignItems: "center",
					color: "text.disabled"
				},
				children: [/* @__PURE__ */ I(G, {}), /* @__PURE__ */ I(F, {
					variant: "caption",
					children: "Upload cover"
				})]
			}), y]
		}),
		b
	] }) : /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ I(F, {
			variant: "caption",
			sx: {
				color: "text.secondary",
				display: "block",
				mb: 1
			},
			children: n
		}),
		/* @__PURE__ */ L(c, {
			component: "label",
			sx: {
				display: "inline-flex",
				position: "relative",
				cursor: r ? "default" : "pointer"
			},
			children: [
				/* @__PURE__ */ I(s, {
					src: t || void 0,
					variant: "rounded",
					sx: {
						width: 96,
						height: 96,
						bgcolor: "action.hover",
						color: "text.disabled",
						border: "1px solid",
						borderColor: "divider"
					}
				}),
				!r && /* @__PURE__ */ I(c, {
					sx: {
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
					},
					children: u ? /* @__PURE__ */ I(m, { size: 14 }) : /* @__PURE__ */ I(G, { sx: { fontSize: 16 } })
				}),
				y
			]
		}),
		b
	] });
}
function lt({ col: e, value: t, label: n, disabled: r, recordId: i, onChange: o }) {
	let s = J(), [l, u] = a(!1), d = Array.isArray(t) ? t : [], f = async (t) => {
		let n = Array.from(t.target.files || []);
		if (t.target.value = "", !n.length) return;
		if (!i) {
			s.error("Save the record first, then add photos.");
			return;
		}
		if (!e.upload) {
			s.error("No upload handler configured.");
			return;
		}
		u(!0);
		let r = [], a = 0;
		for (let t of n) try {
			let n = await e.upload(t, i);
			r.push({
				id: n?.id ?? `tmp-${r.length}-${Date.now()}`,
				imageUrl: n?.url ?? n
			});
		} catch {
			a += 1;
		}
		u(!1), r.length && o(e.field, [...d, ...r]), a ? s.error(`${r.length} of ${n.length} uploaded, ${a} failed`) : s.success(n.length > 1 ? `${r.length} photos uploaded` : "Photo uploaded");
	}, p = async (t) => {
		if (e.onDelete) try {
			await e.onDelete(t.id, i), o(e.field, d.filter((e) => e.id !== t.id)), s.success("Photo removed");
		} catch (e) {
			s.error(e);
		}
	};
	return /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ L(N, {
			direction: "row",
			sx: {
				alignItems: "center",
				justifyContent: "space-between",
				mb: 1
			},
			children: [/* @__PURE__ */ L(F, {
				variant: "caption",
				sx: { color: "text.secondary" },
				children: [
					n,
					" (",
					d.length,
					")"
				]
			}), !r && /* @__PURE__ */ L(c, {
				component: "label",
				sx: {
					cursor: "pointer",
					display: "inline-flex",
					alignItems: "center",
					gap: .5,
					color: "primary.main"
				},
				children: [
					l ? /* @__PURE__ */ I(m, { size: 14 }) : /* @__PURE__ */ I(G, { sx: { fontSize: 18 } }),
					/* @__PURE__ */ I(F, {
						variant: "caption",
						sx: { fontWeight: 600 },
						children: "Add photos"
					}),
					/* @__PURE__ */ I("input", {
						hidden: !0,
						type: "file",
						accept: "image/*",
						multiple: !0,
						disabled: l,
						onChange: f
					})
				]
			})]
		}),
		d.length === 0 && /* @__PURE__ */ I(F, {
			variant: "caption",
			sx: { color: "text.disabled" },
			children: "No photos yet — you can select several at once."
		}),
		/* @__PURE__ */ I(c, {
			sx: {
				display: "grid",
				gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))",
				gap: 1
			},
			children: d.map((e) => /* @__PURE__ */ I(c, {
				sx: {
					position: "relative",
					pt: "100%",
					borderRadius: 1.5,
					overflow: "hidden",
					border: "1px solid",
					borderColor: "divider",
					backgroundImage: `url(${e.imageUrl})`,
					backgroundSize: "cover",
					backgroundPosition: "center"
				},
				children: !r && /* @__PURE__ */ I(c, {
					component: "button",
					type: "button",
					onClick: () => p(e),
					"aria-label": "Remove photo",
					sx: {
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
					},
					children: /* @__PURE__ */ I(he, { sx: { fontSize: 14 } })
				})
			}, e.id))
		})
	] });
}
var ut = (e) => {
	let t = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(e ?? "").trim());
	if (!t) return "";
	let n = Number(t[1]), r = t[3].toUpperCase();
	return r === "PM" && n !== 12 && (n += 12), r === "AM" && n === 12 && (n = 0), `${String(n).padStart(2, "0")}:${t[2]}`;
}, dt = (e) => {
	let t = /^(\d{2}):(\d{2})$/.exec(String(e ?? "").trim());
	if (!t) return "";
	let n = Number(t[1]), r = n < 12 ? "AM" : "PM";
	return `${n === 0 ? 12 : n > 12 ? n - 12 : n}:${t[2]} ${r}`;
}, $ = /* @__PURE__ */ new Map();
function ft({ col: e, value: t, onChange: n, onBlur: i, label: o, disabled: s, error: c }) {
	let l = J(), u = De(), d = e.lookupKey, f = `${d}:${e.useCode ? "code" : "value"}`, [p, m] = a(() => $.get(f) ?? null);
	r(() => {
		if (!d || $.has(f)) return;
		let t = !0;
		return Promise.resolve(u(d, { limit: 200 })).then((n) => {
			let r = (n?.data ?? n ?? []).map((t) => ({
				value: e.useCode ? t.code : t.value,
				label: t.value
			})).filter((e) => e.value != null && e.value !== "");
			$.set(f, r), t && m(r);
		}).catch((e) => {
			t && (m([]), l.error(e));
		}), () => {
			t = !1;
		};
	}, [f]);
	let h = p === null, g = p ?? [], _ = t && !g.some((e) => e.value === t);
	return /* @__PURE__ */ L(b, {
		size: "small",
		fullWidth: !0,
		error: !!c,
		disabled: s || h,
		children: [
			/* @__PURE__ */ I(E, { children: o }),
			/* @__PURE__ */ I(A, {
				value: t ?? "",
				label: o,
				onChange: (t) => n(e.field, t.target.value),
				onBlur: () => i?.(e.field),
				children: [..._ ? [{
					value: t,
					label: t
				}] : [], ...g].map((e) => /* @__PURE__ */ I(O, {
					value: e.value,
					children: e.label
				}, e.value))
			}),
			/* @__PURE__ */ I(S, { children: c ?? (h ? "Loading…" : _ ? "Not in the current list — kept as-is" : " ") })
		]
	});
}
function pt({ col: e, value: t, onChange: n, label: i, disabled: o, error: s }) {
	let l = J(), u = De(), d = e.lookupKey, p = `${d}:${e.useCode ? "code" : "value"}`, [m, h] = a(() => $.get(p) ?? null);
	r(() => {
		if (!d || $.has(p)) return;
		let t = !0;
		return Promise.resolve(u(d, { limit: 200 })).then((n) => {
			let r = (n?.data ?? n ?? []).map((t) => ({
				value: e.useCode ? t.code : t.value,
				label: t.value
			})).filter((e) => e.value != null && e.value !== "");
			$.set(p, r), t && h(r);
		}).catch((e) => {
			t && (h([]), l.error(e));
		}), () => {
			t = !1;
		};
	}, [p]);
	let g = Array.isArray(t) ? t : [], _ = m ?? [], v = (t) => {
		n(e.field, g.includes(t) ? g.filter((e) => e !== t) : [...g, t]);
	};
	return /* @__PURE__ */ L(b, {
		component: "fieldset",
		error: !!s,
		disabled: o,
		sx: { width: "100%" },
		children: [
			/* @__PURE__ */ I(F, {
				variant: "caption",
				sx: {
					color: "text.secondary",
					display: "block",
					mb: .5
				},
				children: i
			}),
			m === null && /* @__PURE__ */ I(F, {
				variant: "caption",
				sx: { color: "text.disabled" },
				children: "Loading…"
			}),
			m !== null && _.length === 0 && /* @__PURE__ */ L(F, {
				variant: "caption",
				sx: { color: "text.disabled" },
				children: [
					"No options configured — add values under Lookups → ",
					d,
					"."
				]
			}),
			/* @__PURE__ */ I(c, {
				sx: {
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						sm: "1fr 1fr"
					},
					columnGap: 2
				},
				children: _.map((e) => /* @__PURE__ */ I(x, {
					label: e.label,
					control: /* @__PURE__ */ I(f, {
						size: "small",
						checked: g.includes(e.value),
						disabled: o,
						onChange: () => v(e.value)
					})
				}, e.value))
			}),
			/* @__PURE__ */ I(S, { children: s ?? e.helperText ?? " " })
		]
	});
}
function mt({ col: e, values: t, label: n }) {
	let [r, i] = a(null), [o, s] = a(!1), [l, u] = a(null);
	return /* @__PURE__ */ L(c, { children: [
		/* @__PURE__ */ L(N, {
			direction: "row",
			spacing: 1,
			sx: {
				alignItems: "center",
				mb: 1
			},
			children: [/* @__PURE__ */ I(F, {
				variant: "caption",
				sx: { color: "text.secondary" },
				children: n
			}), /* @__PURE__ */ I(c, {
				component: "button",
				type: "button",
				onClick: async () => {
					s(!0), u(null);
					try {
						i(await e.preview(t));
					} catch (e) {
						u(e?.message ?? "Preview failed");
					} finally {
						s(!1);
					}
				},
				disabled: o,
				sx: {
					border: 0,
					background: "none",
					cursor: "pointer",
					p: 0,
					color: "primary.main",
					font: "inherit",
					fontSize: 12,
					fontWeight: 600
				},
				children: o ? "Rendering…" : r ? "Refresh" : "Show preview"
			})]
		}),
		l && /* @__PURE__ */ I(F, {
			variant: "caption",
			color: "error",
			children: l
		}),
		r && /* @__PURE__ */ L(c, {
			sx: {
				border: "1px solid",
				borderColor: "divider",
				borderRadius: 2,
				overflow: "hidden"
			},
			children: [/* @__PURE__ */ L(c, {
				sx: {
					px: 2,
					py: 1,
					bgcolor: "action.hover",
					borderBottom: "1px solid",
					borderColor: "divider"
				},
				children: [/* @__PURE__ */ I(F, {
					variant: "caption",
					sx: { color: "text.secondary" },
					children: "Subject"
				}), /* @__PURE__ */ I(F, {
					variant: "body2",
					sx: { fontWeight: 600 },
					children: r.subject
				})]
			}), /* @__PURE__ */ I(c, {
				sx: {
					p: 2,
					bgcolor: "#fff",
					color: "#000",
					overflowX: "auto"
				},
				dangerouslySetInnerHTML: { __html: r.html }
			})]
		}),
		!r && !o && !l && /* @__PURE__ */ I(F, {
			variant: "caption",
			sx: { color: "text.disabled" },
			children: "Renders the subject and body above against sample data — nothing is sent."
		})
	] });
}
var ht = {
	time: (e, t, n, r, i, a, o) => /* @__PURE__ */ I(P, {
		size: "small",
		fullWidth: !0,
		label: i,
		type: "time",
		value: ut(t),
		disabled: a,
		slotProps: { inputLabel: { shrink: !0 } },
		onChange: (t) => n(e.field, dt(t.target.value)),
		onBlur: () => r?.(e.field),
		error: !!o,
		helperText: o ?? " "
	}),
	boolean: (e, t, n, r, i, a) => /* @__PURE__ */ I(x, {
		label: i,
		control: /* @__PURE__ */ I(f, {
			checked: !!t,
			disabled: a,
			onChange: (t) => n(e.field, t.target.checked),
			onBlur: () => r?.(e.field)
		})
	}),
	select: (e, t, n, r, i, a, o) => /* @__PURE__ */ L(b, {
		size: "small",
		fullWidth: !0,
		error: !!o,
		disabled: a,
		children: [
			/* @__PURE__ */ I(E, { children: i }),
			/* @__PURE__ */ I(A, {
				value: t ?? "",
				label: i,
				onChange: (t) => n(e.field, t.target.value),
				onBlur: () => r?.(e.field),
				children: (e.options ?? []).map((e) => /* @__PURE__ */ I(O, {
					value: e.value,
					children: e.label
				}, e.value))
			}),
			/* @__PURE__ */ I(S, { children: o ?? " " })
		]
	})
}, gt = (e, t, n, r, i, a, o) => /* @__PURE__ */ I(P, {
	size: "small",
	fullWidth: !0,
	label: i,
	type: ot[e.type] ?? "text",
	value: t ?? "",
	disabled: a,
	multiline: e.type === "textarea",
	rows: e.type === "textarea" ? e.rows ?? 3 : void 0,
	slotProps: {
		htmlInput: e.type === "number" ? { step: e.step ?? "any" } : void 0,
		inputLabel: st.has(e.type) ? { shrink: !0 } : void 0
	},
	onChange: (t) => n(e.field, t.target.value),
	onBlur: () => r?.(e.field),
	error: !!o,
	helperText: o ?? " "
});
function _t({ col: e, value: t, values: n, onChange: r, onBlur: i, error: a, recordId: o, readOnly: s }) {
	let c = e.formLabel ?? e.headerName ?? e.field, l = !!e.readOnly || !!s, u = Le(e.type);
	return u ? /* @__PURE__ */ I(u, {
		col: e,
		value: t,
		values: n,
		onChange: r,
		onBlur: i,
		label: c,
		disabled: l,
		readOnly: l,
		error: a,
		recordId: o
	}) : e.type === "image" ? /* @__PURE__ */ I(ct, {
		col: e,
		value: t,
		label: c,
		disabled: l,
		recordId: o,
		onChange: r
	}) : e.type === "lookup" ? /* @__PURE__ */ I(ft, {
		col: e,
		value: t,
		onChange: r,
		onBlur: i,
		label: c,
		disabled: l,
		error: a
	}) : e.type === "multilookup" ? /* @__PURE__ */ I(pt, {
		col: e,
		value: t,
		onChange: r,
		label: c,
		disabled: l,
		error: a
	}) : e.type === "preview" ? /* @__PURE__ */ I(mt, {
		col: e,
		values: n,
		label: c
	}) : e.type === "gallery" ? /* @__PURE__ */ I(lt, {
		col: e,
		value: t,
		label: c,
		disabled: l,
		recordId: o,
		onChange: r
	}) : e.type === "collection" ? /* @__PURE__ */ I(et, {
		col: e,
		value: t,
		recordId: o,
		readOnly: l
	}) : e.type === "imageUpload" ? /* @__PURE__ */ I(rt, {
		col: e,
		value: t,
		onChange: (t) => r(e.field, t),
		label: c,
		disabled: l
	}) : (ht[e.type] ?? gt)(e, t, r, i, c, l, a);
}
//#endregion
//#region src/components/ModelForm.jsx
function vt({ model: e, values: t, errors: n, touched: r = {}, showAllErrors: i = !1, onChange: a, onBlur: o, readOnly: s = !1, bare: l = !1 }) {
	let u = e.getFormSections(), d = u.length === 1 && u[0].section === "Details", f = e.sectionSpan || {}, p = (e) => typeof e.showIf != "function" || e.showIf(t), m = (e) => /* @__PURE__ */ I(C, {
		container: !0,
		spacing: 2.5,
		children: e.filter(p).map((e) => {
			let c = i || r[e.field] ? n[e.field] ?? null : null;
			return /* @__PURE__ */ I(C, {
				size: {
					xs: e.formXs ?? 12,
					sm: e.formSm ?? 6
				},
				children: /* @__PURE__ */ I(_t, {
					col: e,
					value: t[e.field],
					values: t,
					onChange: a,
					onBlur: o,
					error: c,
					recordId: t.id,
					readOnly: s
				})
			}, e.field);
		})
	});
	return l ? /* @__PURE__ */ I(c, {
		sx: { pt: .5 },
		children: u.map(({ section: e, fields: t }) => /* @__PURE__ */ L(c, {
			sx: { mb: 2 },
			children: [!d && /* @__PURE__ */ I(F, {
				variant: "overline",
				sx: {
					color: "text.secondary",
					fontWeight: 700,
					letterSpacing: "0.06em",
					display: "block",
					mb: .5
				},
				children: e
			}), m(t)]
		}, e))
	}) : /* @__PURE__ */ I(C, {
		container: !0,
		spacing: 2.5,
		sx: { alignItems: "stretch" },
		children: u.map(({ section: e, fields: t }) => /* @__PURE__ */ I(C, {
			size: {
				xs: 12,
				md: f[e] ?? 12
			},
			children: /* @__PURE__ */ L(k, {
				sx: {
					borderRadius: 3,
					border: "1px solid",
					borderColor: "divider",
					height: "100%",
					overflow: "hidden"
				},
				children: [!d && /* @__PURE__ */ I(c, {
					sx: (e) => ({
						px: 3,
						py: 1.75,
						borderBottom: "1px solid",
						borderColor: "divider",
						bgcolor: e.palette.mode === "dark" ? B(e.palette.common.white, .02) : B(e.palette.text.primary, .015)
					}),
					children: /* @__PURE__ */ I(F, {
						variant: "subtitle2",
						sx: {
							fontWeight: 700,
							letterSpacing: "-0.01em"
						},
						children: e
					})
				}), /* @__PURE__ */ I(c, {
					sx: { p: 3 },
					children: m(t)
				})]
			})
		}, e))
	});
}
//#endregion
//#region src/components/ModelPage.jsx
function yt({ model: e, id: t, basePath: n, onClose: r }) {
	let i = ie(), a = t ?? i.id, s = re(), u = oe(), { load: d, save: f } = Te(e), p = a === "new", h = (n ?? `/${e.api}`).replace(/\/+$/, ""), g = r ?? (() => s(h)), { data: _, isLoading: v, refetch: y } = ae({
		queryKey: [
			e.api,
			"detail",
			a
		],
		queryFn: () => d(e.api, a).then((e) => e?.data ?? e),
		enabled: !p
	}), b = p ? {} : _ ?? {}, x = H({
		initialValues: e.getDefaultValues(b),
		enableReinitialize: !0,
		validationSchema: e.getValidationSchema(),
		validate: e.validateFn ?? void 0,
		validateOnChange: !1,
		onSubmit: async (t, { setSubmitting: n, setFieldError: r }) => {
			try {
				e.save ? await e.save(e.serialize(t), {
					isNew: p,
					raw: t
				}) : await f(e.api, e.serialize(t)), u.invalidateQueries({ queryKey: [e.api] }), g();
			} catch (e) {
				r("_form", e?.message ?? "Save failed");
			} finally {
				n(!1);
			}
		}
	});
	if (!(p || !v && String(x.values.id ?? "") === String(b.id ?? ""))) return /* @__PURE__ */ I(Ke, {});
	let S = e.formActions, C = e.headerActions;
	return /* @__PURE__ */ L(c, {
		sx: {
			width: "100%",
			pb: 6
		},
		children: [
			/* @__PURE__ */ L(N, {
				direction: "row",
				sx: (e) => ({
					alignItems: "center",
					justifyContent: "space-between",
					flexWrap: "wrap",
					gap: 1.5,
					position: "sticky",
					top: {
						xs: 56,
						sm: 64
					},
					zIndex: 2,
					py: 2,
					mb: 2.5,
					borderBottom: "1px solid",
					borderColor: "divider",
					bgcolor: B(e.palette.background.default, .85),
					backdropFilter: "blur(8px)"
				}),
				children: [/* @__PURE__ */ L(N, {
					direction: "row",
					spacing: 1.5,
					sx: {
						alignItems: "center",
						minWidth: 0
					},
					children: [/* @__PURE__ */ I(w, {
						onClick: g,
						size: "small",
						sx: {
							border: "1px solid",
							borderColor: "divider",
							borderRadius: 2
						},
						children: /* @__PURE__ */ I(U, { sx: { fontSize: 18 } })
					}), /* @__PURE__ */ L(c, {
						sx: { minWidth: 0 },
						children: [/* @__PURE__ */ I(F, {
							variant: "caption",
							sx: {
								color: "text.secondary",
								display: "block",
								lineHeight: 1.2
							},
							children: e.title
						}), /* @__PURE__ */ I(F, {
							variant: "h6",
							noWrap: !0,
							sx: {
								fontWeight: 700,
								letterSpacing: "-0.02em"
							},
							children: p ? `New ${e.title}` : e.getDialogTitle(b)
						})]
					})]
				}), /* @__PURE__ */ L(N, {
					direction: "row",
					spacing: 1,
					sx: { alignItems: "center" },
					children: [
						S && /* @__PURE__ */ I(S, {
							row: b,
							onClose: g,
							onRefresh: y
						}),
						/* @__PURE__ */ I(l, {
							onClick: g,
							disabled: x.isSubmitting,
							color: "inherit",
							sx: { color: "text.secondary" },
							children: "Cancel"
						}),
						e.editable && /* @__PURE__ */ I(l, {
							variant: "contained",
							onClick: x.submitForm,
							disabled: x.isSubmitting,
							sx: { minWidth: 96 },
							children: x.isSubmitting ? /* @__PURE__ */ I(m, {
								size: 18,
								color: "inherit"
							}) : "Save"
						})
					]
				})]
			}),
			x.errors._form && /* @__PURE__ */ I(o, {
				severity: "error",
				sx: { mb: 2.5 },
				children: x.errors._form
			}),
			!p && C && /* @__PURE__ */ I(k, {
				sx: {
					p: 2,
					mb: 2.5,
					borderRadius: 3,
					border: "1px solid",
					borderColor: "divider"
				},
				children: /* @__PURE__ */ I(C, {
					row: b,
					onRefresh: y
				})
			}),
			/* @__PURE__ */ I(vt, {
				model: e,
				values: x.values,
				errors: x.errors,
				touched: x.touched,
				showAllErrors: x.submitCount > 0,
				onChange: (e, t) => x.setFieldValue(e, t),
				onBlur: (e) => x.setFieldTouched(e, !0),
				readOnly: !e.editable
			})
		]
	});
}
//#endregion
//#region src/components/ModelScreen.jsx
function bt({ model: e, mode: t }) {
	let n = ie()["*"];
	return (t ?? (n === void 0 ? "state" : "url")) === "url" ? /* @__PURE__ */ I(xt, {
		model: e,
		splat: n ?? ""
	}) : /* @__PURE__ */ I(St, { model: e });
}
function xt({ model: e, splat: t }) {
	let { pathname: n } = ne(), r = (t ? n.slice(0, n.length - t.length) : n).replace(/\/+$/, ""), i = t.split("/")[0] || null;
	return i ? /* @__PURE__ */ I(yt, {
		model: e,
		id: i,
		basePath: r
	}) : /* @__PURE__ */ I($e, {
		model: e,
		basePath: r
	});
}
function St({ model: e }) {
	let [t, n] = a(null);
	return t ? /* @__PURE__ */ I(yt, {
		model: e,
		id: t,
		onClose: () => n(null)
	}) : /* @__PURE__ */ I($e, {
		model: e,
		onOpen: (e) => n(String(e.id)),
		onNew: () => n("new")
	});
}
//#endregion
//#region src/components/ModelDialog.jsx
function Ct({ model: e, row: t, onClose: n, onRefresh: r }) {
	let i = oe(), { load: a, save: s } = Te(e), u = e.loadDetail && !!t?.id, { data: d, isLoading: f } = ae({
		queryKey: [
			e.api,
			"detail",
			t?.id
		],
		queryFn: () => a(e.api, t.id).then((e) => e?.data ?? e),
		enabled: u
	}), p = (u ? d : null) ?? t ?? {}, v = H({
		initialValues: e.getDefaultValues(p),
		enableReinitialize: !0,
		validationSchema: e.getValidationSchema(),
		validate: e.validateFn ?? void 0,
		validateOnChange: !1,
		validateOnBlur: !0,
		onSubmit: async (t, { setSubmitting: r, setFieldError: a }) => {
			try {
				let r = t.id == null;
				e.save ? await e.save(e.serialize(t), {
					isNew: r,
					raw: t
				}) : await s(e.api, e.serialize(t)), await i.invalidateQueries({ queryKey: [e.api] }), n();
			} catch (e) {
				a("_form", e?.message ?? "Save failed");
			} finally {
				r(!1);
			}
		}
	});
	if (!t) return null;
	let b = e.formActions;
	return /* @__PURE__ */ L(h, {
		open: !!t,
		onClose: n,
		maxWidth: "md",
		fullWidth: !0,
		slotProps: { paper: { sx: { borderRadius: 3 } } },
		children: [
			/* @__PURE__ */ I(y, {
				sx: {
					fontWeight: 700,
					letterSpacing: "-0.01em"
				},
				children: e.getDialogTitle(p)
			}),
			/* @__PURE__ */ I(_, {
				dividers: !0,
				sx: { bgcolor: "background.default" },
				children: u && f ? /* @__PURE__ */ I(c, {
					sx: {
						display: "flex",
						justifyContent: "center",
						py: 4
					},
					children: /* @__PURE__ */ I(m, { size: 26 })
				}) : /* @__PURE__ */ L(te, { children: [v.errors._form && /* @__PURE__ */ I(o, {
					severity: "error",
					sx: { mb: 2 },
					children: v.errors._form
				}), /* @__PURE__ */ I(vt, {
					bare: !0,
					model: e,
					values: v.values,
					errors: v.errors,
					touched: v.touched,
					showAllErrors: v.submitCount > 0,
					onChange: (e, t) => v.setFieldValue(e, t),
					onBlur: (e) => v.setFieldTouched(e, !0)
				})] })
			}),
			/* @__PURE__ */ L(g, {
				sx: {
					px: 3,
					py: 2,
					gap: 1
				},
				children: [
					/* @__PURE__ */ I(l, {
						onClick: n,
						disabled: v.isSubmitting,
						color: "inherit",
						sx: { color: "text.secondary" },
						children: e.editable ? "Cancel" : "Close"
					}),
					e.editable && /* @__PURE__ */ I(l, {
						variant: "contained",
						onClick: v.submitForm,
						disabled: v.isSubmitting || u && f,
						sx: { minWidth: 96 },
						children: v.isSubmitting ? /* @__PURE__ */ I(m, {
							size: 18,
							color: "inherit"
						}) : "Save"
					}),
					b && /* @__PURE__ */ I(b, {
						row: p,
						onClose: n,
						onRefresh: r
					})
				]
			})
		]
	});
}
//#endregion
//#region src/theme.js
var wt = "\"Inter\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", sans-serif";
function Tt(e = {}) {
	let { mode: t = "light", primary: n = "#4F46E5", radius: r = 10, fontFamily: i = wt, ...a } = e, o = t === "dark", s = o ? "rgba(255,255,255,0.10)" : "rgba(17,24,39,0.08)";
	return V({
		palette: {
			mode: t,
			primary: { main: n },
			success: { main: o ? "#4ADE80" : "#16A34A" },
			warning: { main: o ? "#FBBF24" : "#D97706" },
			error: { main: o ? "#F87171" : "#DC2626" },
			info: { main: o ? "#60A5FA" : "#2563EB" },
			divider: s,
			background: {
				default: o ? "#0B0D12" : "#F6F7F9",
				paper: o ? "#12151C" : "#FFFFFF"
			},
			text: o ? {
				primary: "#E7E9EE",
				secondary: "#9AA3B2",
				disabled: "#5C6474"
			} : {
				primary: "#111827",
				secondary: "#6B7280",
				disabled: "#9CA3AF"
			}
		},
		shape: { borderRadius: r },
		typography: {
			fontFamily: i,
			h4: {
				fontWeight: 700,
				letterSpacing: "-0.02em"
			},
			h5: {
				fontWeight: 700,
				letterSpacing: "-0.02em"
			},
			h6: {
				fontWeight: 650,
				letterSpacing: "-0.01em"
			},
			subtitle1: { fontWeight: 600 },
			subtitle2: { fontWeight: 600 },
			button: {
				textTransform: "none",
				fontWeight: 600
			}
		},
		components: {
			MuiPaper: {
				defaultProps: { elevation: 0 },
				styleOverrides: { root: { backgroundImage: "none" } }
			},
			MuiButton: {
				defaultProps: { disableElevation: !0 },
				styleOverrides: {
					root: {
						borderRadius: 8,
						paddingInline: 14,
						minHeight: 36
					},
					sizeSmall: {
						minHeight: 32,
						paddingInline: 12
					}
				}
			},
			MuiIconButton: { styleOverrides: { root: { borderRadius: 8 } } },
			MuiTextField: { defaultProps: { size: "small" } },
			MuiOutlinedInput: { styleOverrides: {
				root: {
					borderRadius: 8,
					backgroundColor: o ? "rgba(255,255,255,0.02)" : "#FFFFFF",
					"& fieldset": { borderColor: s },
					"&:hover fieldset": { borderColor: B(n, .45) }
				},
				input: { "&::placeholder": { opacity: .7 } }
			} },
			MuiChip: { styleOverrides: { root: {
				fontWeight: 600,
				borderRadius: 7
			} } },
			MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
			MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
			MuiTooltip: { styleOverrides: { tooltip: {
				fontSize: 12,
				borderRadius: 7,
				paddingBlock: 6
			} } },
			MuiMenu: { styleOverrides: { paper: {
				borderRadius: 10,
				border: `1px solid ${s}`
			} } }
		}
	}, a);
}
//#endregion
export { et as CollectionField, Xe as ConfirmDialog, at as CropDialog, qe as EmptyState, _t as FormField, $e as GridBase, We as GridToolbar, rt as ImageUploadField, Ke as Loading, Ct as ModelDialog, vt as ModelForm, Ce as ModelKitProvider, yt as ModelPage, bt as ModelScreen, Ge as PageHeader, Ye as StatusChip, q as ToastProvider, He as UiModel, Me as configureFormats, Ae as createApiClient, ke as createTokenStore, Tt as createUiKitTheme, Fe as dateOnly, Pe as dateTime, Le as getFieldComponent, Ie as getFieldType, Re as isArrayFieldType, Be as isSerializedFieldType, ze as isValidatedFieldType, Y as makeCrud, Ne as money, je as multipart, Q as registerFieldType, Ve as registeredFieldTypes, xe as restCrud, Te as useCrud, Oe as useImageUploader, De as useLookupSource, we as useModelKit, J as useToast };

//# sourceMappingURL=ui-kit.js.map