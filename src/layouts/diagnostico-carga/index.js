import { useCallback, useEffect, useMemo, useState } from "react";

import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import { alpha } from "@mui/material/styles";
import RefreshRounded from "@mui/icons-material/RefreshRounded";

import MDAlert from "components/MDAlert";
import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";
import { useMaterialUIController } from "context";
import Footer from "examples/Footer";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { collectCatalogColumnKeys } from "mappers/catalogosMappers";
import { sortMb52LoadCatalogNewestFirst } from "mappers/mb52PeriodoMappers";
import { mapBalanceMb5lDetailToReportTablePage } from "mappers/hechosMaterialAdminMappers";
import { pickHechoMaterialTipoKeyForReportRecalc } from "mappers/hechosMaterialAdminMappers";
import { optionalMaterialIdFromSearchText } from "mappers/trazabilidadFifoAdminMappers";
import {
  buildReportQueryParams,
  defaultReportParamValues,
  extractReportRowsForTable,
  filterReportColumnKeysForDisplay,
  getReportParamProfile,
  normalizePeriodoYyMmForApi,
  periodoQToMesAnioContable,
  periodoQToYyyyMmLastMonthOfQuarter,
} from "mappers/reportsMappers";
import { getCuentasContablesAll } from "services/catalogosService";
import {
  deleteMb52PeriodoContable,
  getMb52LoadsCatalog,
  getMb52PeriodoContable,
  putMb52PeriodoContable,
} from "services/dataLoadService";
import {
  getHechoMaterialByTipoAndId,
  getHechosMaterialCatalogoTipos,
  HECHOS_TIPO_BALANCE_MB5L,
  postComplementoPorPeriodo,
  postHechosMaterialRecalcularFifoPorPeriodo,
  postHechosMaterialRecalcularTrazabilidadPorPeriodo,
  postRecalcularConciliacion,
} from "services/hechosMaterialAdminService";
import { fetchReport, getReportViews } from "services/reportsService";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";

const filterReportViews = createFilterOptions({
  stringify: (option) => `${option.nombre} ${option.key} ${option.endpoint} ${option.descripcion}`,
});

/** @param {import("@mui/material/styles").Theme} theme */
function reportTableSx(theme) {
  const body = theme.typography.pxToRem(12);
  const head = theme.typography.pxToRem(11);
  return {
    tableLayout: "auto",
    minWidth: "max-content",
    "& .MuiTableCell-head": {
      fontSize: head,
      fontWeight: 700,
      lineHeight: 1.2,
      py: 1,
      px: 1.25,
      color: theme.palette.text.primary,
      whiteSpace: "nowrap",
      borderBottom: `2px solid ${theme.palette.divider}`,
    },
    "& .MuiTableCell-body": {
      fontSize: body,
      lineHeight: 1.45,
      py: 0.85,
      px: 1.25,
      verticalAlign: "top",
      borderBottom: `1px solid ${theme.palette.divider}`,
    },
  };
}

/** @param {{ numeroCuenta?: string; nombreCuenta?: string } | null | undefined} c */
function labelCuentaContable(c) {
  if (!c?.numeroCuenta && !c?.nombreCuenta) return "";
  const n = String(c.numeroCuenta ?? "").trim();
  const nom = String(c.nombreCuenta ?? "").trim();
  if (n && nom) return `${n} — ${nom}`;
  return n || nom;
}

/** Cabecera legible: separa camelCase / PascalCase sin partir cada letra. */
function formatReportColumnHeader(key) {
  if (!key) return "";
  return key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim();
}

/** @param {string} s */
function formatMaybeIsoDate(s) {
  if (!s) return "";
  const t = String(s).trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(t)) return t;
  try {
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return t;
    return d.toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return t;
  }
}

/** @param {string} colKey */
function getReportColumnKind(colKey) {
  const k = colKey.toLowerCase();
  if (/descripcion|mensaje|texto|observa|comentario|detalle|nota/i.test(k)) return "longText";
  if (/fecha|date|time|utc|timestamp/i.test(k)) return "date";
  if (/tipo|codigo|clave|movimiento|transaction|estado|status|material\b/i.test(k)) return "token";
  return "default";
}

function cellPreview(value) {
  if (value == null) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/** @param {{ colKey: string; raw: unknown }} props */
function ReportBodyCell({ colKey, raw }) {
  const text = cellPreview(raw);
  const kind = getReportColumnKind(colKey);

  if (kind === "longText") {
    const showTip = text.length > 72;
    return (
      <TableCell
        sx={{
          maxWidth: 380,
          minWidth: 200,
          verticalAlign: "top",
        }}
      >
        <Tooltip title={showTip ? text : ""} placement="left-start" enterDelay={350}>
          <Box
            sx={{
              display: "block",
              maxHeight: 88,
              overflowY: "auto",
              overflowX: "hidden",
              wordBreak: "break-word",
              overflowWrap: "break-word",
              scrollbarWidth: "thin",
            }}
          >
            {text || "—"}
          </Box>
        </Tooltip>
      </TableCell>
    );
  }

  if (kind === "date") {
    const display = formatMaybeIsoDate(text);
    return (
      <TableCell sx={{ whiteSpace: "nowrap", minWidth: 132, verticalAlign: "top" }}>
        <Tooltip title={text !== display ? text : ""}>
          <Box component="span" sx={{ fontFamily: "inherit" }}>
            {display || "—"}
          </Box>
        </Tooltip>
      </TableCell>
    );
  }

  if (kind === "token") {
    return (
      <TableCell sx={{ maxWidth: 240, minWidth: 104, verticalAlign: "top" }}>
        <Tooltip title={text.length > 28 ? text : ""}>
          <Box
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {text || "—"}
          </Box>
        </Tooltip>
      </TableCell>
    );
  }

  return (
    <TableCell sx={{ minWidth: 96, maxWidth: 220, verticalAlign: "top" }}>
      <Box
        sx={{
          overflowWrap: "break-word",
          wordBreak: "normal",
        }}
      >
        {text || "—"}
      </Box>
    </TableCell>
  );
}

const heroOutlinedSx = {
  color: "#fff",
  borderColor: "rgba(255,255,255,0.85)",
  fontWeight: 600,
  textTransform: "none",
  "&:hover": {
    borderColor: "#fff",
    bgcolor: "rgba(255,255,255,0.12)",
  },
  "&.Mui-disabled": {
    borderColor: "rgba(255,255,255,0.35)",
    color: "rgba(255,255,255,0.45)",
  },
};

/** Éxito conciliación / recalcular: auto-ocultar. Errores: algo más largo. */
const CONCILIACION_ALERT_SUCCESS_MS = 8000;
const CONCILIACION_ALERT_ERROR_MS = 14000;

function DiagnosticoCarga() {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;
  const { pick } = useDisenoPagina("diagnostico_carga");

  const [viewsStatus, setViewsStatus] = useState("idle");
  const [viewsError, setViewsError] = useState("");
  const [views, setViews] = useState([]);
  const [selectedView, setSelectedView] = useState(null);

  const profile = useMemo(
    () => (selectedView?.requestPath ? getReportParamProfile(selectedView.requestPath) : null),
    [selectedView]
  );

  const [paramValues, setParamValues] = useState({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [quickFilterLocal, setQuickFilterLocal] = useState("");

  const [reportStatus, setReportStatus] = useState("idle");
  const [reportError, setReportError] = useState("");
  const [reportPage, setReportPage] = useState(null);

  const [mb52LoadId, setMb52LoadId] = useState("");
  const [mb52PeriodoNuevo, setMb52PeriodoNuevo] = useState("");
  const [mb52FechaContable, setMb52FechaContable] = useState("");
  const [mb52PeriodoInfo, setMb52PeriodoInfo] = useState(null);
  const [mb52PeriodoLoading, setMb52PeriodoLoading] = useState(false);
  const [mb52ActionLoading, setMb52ActionLoading] = useState(false);
  const [mb52ActionError, setMb52ActionError] = useState("");
  const [mb52ActionMessage, setMb52ActionMessage] = useState("");
  const [mb52Catalog, setMb52Catalog] = useState([]);
  const [mb52CatalogLoading, setMb52CatalogLoading] = useState(false);
  const [mb52CatalogError, setMb52CatalogError] = useState("");
  const [mb52CatalogDialogOpen, setMb52CatalogDialogOpen] = useState(false);

  const [conciliarLoading, setConciliarLoading] = useState(false);
  const [conciliarError, setConciliarError] = useState("");
  const [conciliarSuccess, setConciliarSuccess] = useState("");
  const [conciliarCuenta, setConciliarCuenta] = useState(null);
  const [conciliarCuentaDialogOpen, setConciliarCuentaDialogOpen] = useState(false);
  const [conciliarCuentaDraft, setConciliarCuentaDraft] = useState(null);
  const [conciliarCuentasList, setConciliarCuentasList] = useState([]);
  const [conciliarCuentasLoading, setConciliarCuentasLoading] = useState(false);
  const [conciliarCuentasError, setConciliarCuentasError] = useState("");
  const [recalcConciliacionLoading, setRecalcConciliacionLoading] = useState(false);
  const [recalcConciliacionError, setRecalcConciliacionError] = useState("");
  const [recalcConciliacionSuccess, setRecalcConciliacionSuccess] = useState("");

  const [trazFifoRecalcLoading, setTrazFifoRecalcLoading] = useState(false);
  const [trazFifoRecalcError, setTrazFifoRecalcError] = useState("");
  const [trazFifoRecalcSuccess, setTrazFifoRecalcSuccess] = useState("");

  useEffect(() => {
    if (!conciliarSuccess) return undefined;
    const id = window.setTimeout(() => setConciliarSuccess(""), CONCILIACION_ALERT_SUCCESS_MS);
    return () => window.clearTimeout(id);
  }, [conciliarSuccess]);

  useEffect(() => {
    if (!recalcConciliacionSuccess) return undefined;
    const id = window.setTimeout(() => setRecalcConciliacionSuccess(""), CONCILIACION_ALERT_SUCCESS_MS);
    return () => window.clearTimeout(id);
  }, [recalcConciliacionSuccess]);

  useEffect(() => {
    if (!conciliarError) return undefined;
    const id = window.setTimeout(() => setConciliarError(""), CONCILIACION_ALERT_ERROR_MS);
    return () => window.clearTimeout(id);
  }, [conciliarError]);

  useEffect(() => {
    if (!recalcConciliacionError) return undefined;
    const id = window.setTimeout(() => setRecalcConciliacionError(""), CONCILIACION_ALERT_ERROR_MS);
    return () => window.clearTimeout(id);
  }, [recalcConciliacionError]);

  useEffect(() => {
    if (!trazFifoRecalcSuccess) return undefined;
    const id = window.setTimeout(() => setTrazFifoRecalcSuccess(""), CONCILIACION_ALERT_SUCCESS_MS);
    return () => window.clearTimeout(id);
  }, [trazFifoRecalcSuccess]);

  useEffect(() => {
    if (!trazFifoRecalcError) return undefined;
    const id = window.setTimeout(() => setTrazFifoRecalcError(""), CONCILIACION_ALERT_ERROR_MS);
    return () => window.clearTimeout(id);
  }, [trazFifoRecalcError]);

  const loadCuentasContables = useCallback(async () => {
    setConciliarCuentasLoading(true);
    setConciliarCuentasError("");
    try {
      const list = await getCuentasContablesAll();
      setConciliarCuentasList(
        list.sort((a, b) =>
          String(a.numeroCuenta).localeCompare(String(b.numeroCuenta), "es", { numeric: true })
        )
      );
    } catch (e) {
      setConciliarCuentasList([]);
      setConciliarCuentasError(
        userFacingHttpMessage(e, {
          fallback: pick(
            "reports.conciliar.error_cuentas_catalog",
            "No se pudo cargar el catálogo de cuentas contables."
          ),
        })
      );
    } finally {
      setConciliarCuentasLoading(false);
    }
  }, [pick]);

  const loadMb52Catalog = useCallback(async () => {
    setMb52CatalogLoading(true);
    setMb52CatalogError("");
    try {
      const list = await getMb52LoadsCatalog();
      setMb52Catalog(list);
    } catch (e) {
      setMb52Catalog([]);
      setMb52CatalogError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.mb52.error_catalog", "No se pudo cargar el catálogo de cargas MB52."),
        })
      );
    } finally {
      setMb52CatalogLoading(false);
    }
  }, [pick]);

  const loadViews = useCallback(async () => {
    setViewsStatus("loading");
    setViewsError("");
    try {
      const list = await getReportViews();
      setViews(list);
      setViewsStatus("success");
    } catch (e) {
      setViewsError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.error.views", "No se pudo cargar el catálogo de vistas."),
          unauthorized: pick(
            "reports.error.views_unauthorized",
            "Debe iniciar sesión para ver las vistas de informes."
          ),
        })
      );
      setViews([]);
      setViewsStatus("error");
    }
  }, [pick]);

  useEffect(() => {
    loadViews();
  }, [loadViews]);

  useEffect(() => {
    setMb52LoadId("");
    setMb52PeriodoNuevo("");
    setMb52FechaContable("");
    setMb52PeriodoInfo(null);
    setMb52PeriodoLoading(false);
    setMb52ActionLoading(false);
    setMb52ActionError("");
    setMb52ActionMessage("");
    setMb52Catalog([]);
    setMb52CatalogError("");
    setMb52CatalogLoading(false);
    setMb52CatalogDialogOpen(false);
    setConciliarLoading(false);
    setConciliarError("");
    setConciliarSuccess("");
    setConciliarCuenta(null);
    setConciliarCuentaDialogOpen(false);
    setConciliarCuentaDraft(null);
    setConciliarCuentasList([]);
    setConciliarCuentasError("");
    setConciliarCuentasLoading(false);
    setRecalcConciliacionLoading(false);
    setRecalcConciliacionError("");
    setRecalcConciliacionSuccess("");
    setTrazFifoRecalcLoading(false);
    setTrazFifoRecalcError("");
    setTrazFifoRecalcSuccess("");
    if (!selectedView || !profile) {
      setParamValues({});
      setReportPage(null);
      setPageIndex(0);
      setQuickFilterLocal("");
      return;
    }
    const defaults = defaultReportParamValues(profile);
    setParamValues(defaults);
    if (profile.id === "conciliacion") {
      setMb52PeriodoNuevo(String(defaults.periodo ?? ""));
    }
    setReportPage(null);
    setPageIndex(0);
    setQuickFilterLocal("");
    setReportStatus("idle");
    setReportError("");
  }, [selectedView, profile]);

  /** Mantiene `paramValues.periodo` (query conciliación §5.4.2) alineado con el modal MB52. */
  const setMb52PeriodoNuevoAndReportFilter = useCallback((value) => {
    const v = String(value ?? "");
    setMb52PeriodoNuevo(v);
    setParamValues((prev) => ({ ...prev, periodo: v.trim() }));
  }, []);

  const runReport = useCallback(
    async (opts = {}) => {
      if (!selectedView?.requestPath || !profile) return;
      const pi = opts.pageIndex !== undefined ? opts.pageIndex : pageIndex;
      const ps = opts.pageSize !== undefined ? opts.pageSize : pageSize;
      setReportStatus("loading");
      setReportError("");
      try {
        const codsapTrim =
          profile.id === "conciliacion" ? String(paramValues.codsap ?? "").trim() : "";

        if (profile.id === "conciliacion" && codsapTrim) {
          const periodoNorm = normalizePeriodoYyMmForApi(paramValues.periodo);
          const adminQuery = periodoNorm.length === 6 ? { periodo: periodoNorm } : {};
          const raw = await getHechoMaterialByTipoAndId(
            HECHOS_TIPO_BALANCE_MB5L,
            codsapTrim,
            adminQuery
          );
          const pageLike = mapBalanceMb5lDetailToReportTablePage(raw, ps);
          setReportPage(extractReportRowsForTable(pageLike));
        } else {
          const params = buildReportQueryParams(profile, paramValues, pi, ps);
          const raw = await fetchReport(selectedView.requestPath, params);
          setReportPage(extractReportRowsForTable(raw));
        }
        setReportStatus("success");
      } catch (e) {
        const codsapErr =
          profile.id === "conciliacion" ? String(paramValues.codsap ?? "").trim() : "";
        setReportError(
          userFacingHttpMessage(e, {
            fallback: pick("reports.error.fetch", "No se pudo ejecutar el informe."),
            unauthorized: pick(
              codsapErr ? "reports.error.fetch_unauthorized_hecho_mb5l" : "reports.error.fetch_unauthorized",
              codsapErr
                ? "Debe iniciar sesión (JWT) para GET /api/admin/hechos-material/balance-mb5l/{código SAP}."
                : "No tiene permiso para ejecutar este informe."
            ),
            notFound: codsapErr
              ? pick(
                  "reports.error.fetch_mb5l_not_found",
                  "No hay fila MB5L para ese código SAP (detalle admin)."
                )
              : undefined,
          })
        );
        setReportPage(null);
        setReportStatus("error");
      }
    },
    [selectedView, profile, paramValues, pageIndex, pageSize, pick]
  );

  const handleConciliar = useCallback(async () => {
    if (!profile || profile.id !== "conciliacion") return;
    if (reportStatus !== "success") {
      setConciliarError(
        pick(
          "reports.conciliar.error_need_consulta",
          "Ejecute Consultar y espere a que el informe cargue correctamente antes de conciliar."
        )
      );
      setConciliarSuccess("");
      return;
    }
    const pNorm = normalizePeriodoYyMmForApi(paramValues.periodo);
    if (pNorm.length !== 6) {
      setConciliarError(
        pick("reports.conciliar.error_periodo", "Indique periodo yyyyMM (6 dígitos) para conciliar.")
      );
      setConciliarSuccess("");
      return;
    }
    const numCta = String(conciliarCuenta?.numeroCuenta ?? "").trim();
    const idCta = String(conciliarCuenta?.cuentaId ?? "").trim();
    if (!numCta && !idCta) {
      setConciliarCuentaDraft(conciliarCuenta);
      setConciliarCuentaDialogOpen(true);
      void loadCuentasContables();
      setConciliarError(
        pick(
          "reports.conciliar.error_cuenta",
          "Seleccione la cuenta contable (solo este dato adicional) y pulse Aceptar en el diálogo."
        )
      );
      setConciliarSuccess("");
      return;
    }
    const ok = window.confirm(
      pick(
        "reports.conciliar.confirm",
        "¿Generar complemento MB5L por periodo {p}? Puede insertar filas de balance (MB52 vs MB5L)."
      ).replace("{p}", pNorm)
    );
    if (!ok) return;
    setConciliarLoading(true);
    setConciliarError("");
    setConciliarSuccess("");
    try {
      const tipos = await getHechosMaterialCatalogoTipos();
      const candidato =
        tipos.find((t) => t.admiteComplementoPorPeriodo && t.tipoKey) ||
        tipos.find((t) => t.tipoKey === "balance-mb5l");
      if (!candidato?.tipoKey) {
        setConciliarError(
          pick("reports.conciliar.error_tipos", "No hay tipos de hecho en el catálogo del API.")
        );
        return;
      }
      if (!candidato.admiteComplementoPorPeriodo) {
        setConciliarError(
          pick(
            "reports.conciliar.error_no_batch",
            "El tipo «{t}» no admite complemento por periodo."
          ).replace("{t}", candidato.tipoKey)
        );
        return;
      }
      /** @type {{ periodo: string; cuentaId?: string; numeroCuenta?: string }} */
      const body = { periodo: pNorm };
      if (idCta) body.cuentaId = idCta;
      if (numCta) body.numeroCuenta = numCta;
      const res = await postComplementoPorPeriodo(candidato.tipoKey, body);
      setConciliarSuccess(
        pick(
          "reports.conciliar.success",
          "Conciliación: insertadas {n} fila(s). Sin delta: {s}. Faltante bodega: {f}."
        )
          .replace("{n}", String(res.filasInsertadas))
          .replace("{s}", String(res.materialesSinDelta))
          .replace("{f}", String(res.materialesFaltanteBodega))
      );
      await runReport({ pageIndex, pageSize });
    } catch (e) {
      setConciliarError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.conciliar.error_generic", "No se pudo ejecutar la conciliación."),
          unauthorized: pick(
            "reports.conciliar.error_unauthorized",
            "No tiene permiso para conciliar (requiere JWT con acceso admin)."
          ),
        })
      );
    } finally {
      setConciliarLoading(false);
    }
  }, [
    profile,
    paramValues.periodo,
    pick,
    reportStatus,
    runReport,
    pageIndex,
    pageSize,
    conciliarCuenta,
    loadCuentasContables,
  ]);

  const handleRecalcularConciliacion = useCallback(async () => {
    if (!profile || profile.id !== "conciliacion") return;
    const pNorm = normalizePeriodoYyMmForApi(paramValues.periodo);
    if (pNorm.length !== 6) {
      setRecalcConciliacionError(
        pick(
          "reports.recalcular_conciliacion.error_periodo",
          "Indique periodo yyyyMM (6 dígitos) para recalcular la conciliación."
        )
      );
      setRecalcConciliacionSuccess("");
      return;
    }
    setRecalcConciliacionLoading(true);
    setRecalcConciliacionError("");
    setRecalcConciliacionSuccess("");
    try {
      const { message } = await postRecalcularConciliacion(HECHOS_TIPO_BALANCE_MB5L, {
        periodo: pNorm,
      });
      setRecalcConciliacionSuccess(
        message ||
          pick(
            "reports.recalcular_conciliacion.success",
            "Conciliación recalculada para {p}."
          ).replace("{p}", pNorm)
      );
      await runReport({ pageIndex, pageSize });
    } catch (e) {
      setRecalcConciliacionError(
        userFacingHttpMessage(e, {
          fallback: pick(
            "reports.recalcular_conciliacion.error_generic",
            "No se pudo recalcular la conciliación."
          ),
          unauthorized: pick(
            "reports.recalcular_conciliacion.error_unauthorized",
            "No tiene permiso para recalcular (requiere JWT con acceso admin)."
          ),
        })
      );
    } finally {
      setRecalcConciliacionLoading(false);
    }
  }, [profile, paramValues.periodo, pick, runReport, pageIndex, pageSize]);

  const handleRecalcTrazFifo = useCallback(async () => {
    if (profile?.id !== "trazabilidad" && profile?.id !== "fifo") return;
    const mesAnio = periodoQToMesAnioContable(paramValues.periodoQ);
    const periodoFifo = periodoQToYyyyMmLastMonthOfQuarter(paramValues.periodoQ);
    if (!mesAnio || (profile.id === "fifo" && periodoFifo.length !== 6)) {
      setTrazFifoRecalcError(
        pick(
          "reports.traz_fifo.error_periodo_q",
          "Indique trimestre válido YYYY-QN (ej. 2026-Q2) para alinear el reproceso con el informe."
        )
      );
      setTrazFifoRecalcSuccess("");
      return;
    }
    setTrazFifoRecalcLoading(true);
    setTrazFifoRecalcError("");
    setTrazFifoRecalcSuccess("");
    try {
      const tipos = await getHechosMaterialCatalogoTipos();
      const tipoKey = pickHechoMaterialTipoKeyForReportRecalc(
        tipos,
        profile.id === "fifo" ? "fifo" : "trazabilidad"
      );
      const mid = optionalMaterialIdFromSearchText(paramValues.q);
      if (profile.id === "trazabilidad") {
        /** @type {{ mes: number; anio: number; materialId?: string; force?: boolean }} */
        const body = { mes: mesAnio.mes, anio: mesAnio.anio, force: false };
        if (mid) body.materialId = mid;
        const res = await postHechosMaterialRecalcularTrazabilidadPorPeriodo(tipoKey, body);
        setTrazFifoRecalcSuccess(
          pick(
            "reports.traz_fifo.recalc_success_traz",
            "Trazabilidad reprocesada: {f} filas de resumen, {c} cargas consideradas."
          )
            .replace("{f}", String(res.filasResumenTrazabilidad))
            .replace("{c}", String(res.cargasConsideradas))
        );
      } else {
        /** @type {{ periodo: string; materialId?: string; force?: boolean }} */
        const body = { periodo: periodoFifo, force: false };
        if (mid) body.materialId = mid;
        const res = await postHechosMaterialRecalcularFifoPorPeriodo(tipoKey, body);
        setTrazFifoRecalcSuccess(
          pick(
            "reports.traz_fifo.recalc_success_fifo",
            "FIFO reprocesado: {f} filas, {m} materiales (periodo contable {p})."
          )
            .replace("{f}", String(res.filasFifo))
            .replace("{m}", String(res.materialesProcesados))
            .replace("{p}", res.periodoContableYyyyMm || periodoFifo)
        );
      }
      await runReport({ pageIndex, pageSize });
    } catch (e) {
      setTrazFifoRecalcError(
        userFacingHttpMessage(e, {
          fallback: pick(
            "reports.traz_fifo.recalc_error_generic",
            "No se pudo ejecutar el reproceso admin (hechos-material)."
          ),
          unauthorized: pick(
            "reports.traz_fifo.recalc_error_unauthorized",
            "No tiene permiso para recalcular (requiere JWT con acceso admin)."
          ),
        })
      );
    } finally {
      setTrazFifoRecalcLoading(false);
    }
  }, [profile, paramValues.periodoQ, paramValues.q, pick, runReport, pageIndex, pageSize]);

  const parseMb52LoadId = () => {
    const n = Number(String(mb52LoadId).trim());
    if (!Number.isFinite(n) || n <= 0) return null;
    return n;
  };

  const handleMb52ConsultarPeriodo = async () => {
    const id = parseMb52LoadId();
    if (id == null) {
      setMb52ActionError(pick("reports.mb52.error_id", "Elija un archivo en «Archivos MB52» (debe quedar una carga activa)."));
      return;
    }
    setMb52ActionError("");
    setMb52ActionMessage("");
    setMb52PeriodoLoading(true);
    try {
      const info = await getMb52PeriodoContable(id);
      setMb52PeriodoInfo(info);
    } catch (e) {
      setMb52PeriodoInfo(null);
      setMb52ActionError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.mb52.error_get", "No se pudo obtener el periodo MB52."),
        })
      );
    } finally {
      setMb52PeriodoLoading(false);
    }
  };

  const handleMb52ActualizarPeriodo = async () => {
    const id = parseMb52LoadId();
    if (id == null) {
      setMb52ActionError(pick("reports.mb52.error_id", "Elija un archivo en «Archivos MB52» (debe quedar una carga activa)."));
      return;
    }
    const pc = mb52PeriodoNuevo.trim();
    const fc = mb52FechaContable.trim();
    if (!pc && !fc) {
      setMb52ActionError(
        pick("reports.mb52.error_body", "Indique periodo contable (yyyyMM) o fecha contable.")
      );
      return;
    }
    const rowPick = mb52Catalog.find((r) => r.cleanFileLoadId === id);
    const labelCarga = rowPick?.fileName?.trim() ? rowPick.fileName : String(id);
    const ok = window.confirm(
      pick(
        "reports.mb52.confirm_put",
        "¿Actualizar periodo contable MB52 para «{file}»? Afecta datos de conciliación."
      ).replace("{file}", labelCarga)
    );
    if (!ok) return;
    setMb52ActionError("");
    setMb52ActionMessage("");
    setMb52ActionLoading(true);
    try {
      /** @type {{ periodoContable?: string | null; fechaContable?: string | null }} */
      const body = {};
      if (pc) body.periodoContable = pc;
      if (fc) body.fechaContable = `${fc}T00:00:00.000Z`;
      const res = await putMb52PeriodoContable(id, body);
      if (res.periodoContable) setMb52PeriodoNuevoAndReportFilter(res.periodoContable);
      setMb52ActionMessage(
        pick("reports.mb52.success_put", "Actualizado: {n} fila(s). Periodo: {p}.")
          .replace("{n}", String(res.rowsUpdated))
          .replace("{p}", res.periodoContable || "—")
      );
      await runReport({ pageIndex, pageSize });
      const info = await getMb52PeriodoContable(id);
      setMb52PeriodoInfo(info);
      await loadMb52Catalog();
    } catch (e) {
      setMb52ActionError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.mb52.error_put", "No se pudo actualizar el periodo."),
        })
      );
    } finally {
      setMb52ActionLoading(false);
    }
  };

  const handleMb52QuitarPeriodo = async () => {
    const id = parseMb52LoadId();
    if (id == null) {
      setMb52ActionError(pick("reports.mb52.error_id", "Elija un archivo en «Archivos MB52» (debe quedar una carga activa)."));
      return;
    }
    if (!window.confirm(pick("reports.mb52.confirm_delete", "¿Quitar periodo contable MB52 de esta carga?"))) return;
    setMb52ActionError("");
    setMb52ActionMessage("");
    setMb52ActionLoading(true);
    try {
      const res = await deleteMb52PeriodoContable(id);
      setMb52ActionMessage(
        pick("reports.mb52.success_delete", "Limpiado: {n} fila(s).").replace("{n}", String(res.rowsUpdated))
      );
      await runReport({ pageIndex, pageSize });
      setMb52PeriodoInfo(null);
      await loadMb52Catalog();
    } catch (e) {
      setMb52ActionError(
        userFacingHttpMessage(e, {
          fallback: pick("reports.mb52.error_delete", "No se pudo limpiar el periodo."),
        })
      );
    } finally {
      setMb52ActionLoading(false);
    }
  };

  const columns = useMemo(() => {
    const items = reportPage?.items ?? [];
    if (!items.length) return [];
    const keys = collectCatalogColumnKeys(items);
    return filterReportColumnKeysForDisplay(keys);
  }, [reportPage]);

  const mb52CatalogRowsSorted = useMemo(
    () => sortMb52LoadCatalogNewestFirst(mb52Catalog),
    [mb52Catalog]
  );

  const mb52SelectedLoadId = useMemo(() => {
    const n = Number(String(mb52LoadId).trim());
    return Number.isFinite(n) && n > 0 ? n : null;
  }, [mb52LoadId]);

  const mb52SelectionSummary = useMemo(() => {
    const t = String(mb52LoadId).trim();
    if (!t) return "";
    const n = Number(t);
    if (!Number.isFinite(n) || n <= 0) return "";
    const row = mb52Catalog.find((r) => r.cleanFileLoadId === n);
    if (!row) {
      return pick(
        "reports.mb52.summary_not_in_catalog",
        "Carga activa (no aparece en el catálogo actual; vuelva a abrir «Archivos MB52»)."
      );
    }
    return `${row.fileName || "—"}${row.periodoContable ? ` · ${row.periodoContable}` : ""}`;
  }, [mb52Catalog, mb52LoadId, pick]);

  const displayedItems = useMemo(() => {
    const items = reportPage?.items ?? [];
    const q = quickFilterLocal.trim().toLowerCase();
    if (!q) return items;
    return items.filter((row) => {
      if (row == null || typeof row !== "object") return false;
      return Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(q));
    });
  }, [reportPage, quickFilterLocal]);

  const handleConsultar = () => {
    const ps = pageSize;
    setPageIndex(0);
    runReport({ pageIndex: 0, pageSize: ps });
  };

  const handlePageChange = (_, p) => {
    setPageIndex(p);
    runReport({ pageIndex: p, pageSize });
  };

  const handleRowsPerPageChange = (e) => {
    const next = parseInt(e.target.value, 10);
    setPageSize(next);
    setPageIndex(0);
    runReport({ pageIndex: 0, pageSize: next });
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            {viewsStatus === "loading" ? <LinearProgress /> : null}
            {viewsStatus === "error" ? (
              <MDBox mb={2}>
                <MDAlert color="error" dismissible>
                  <MDTypography variant="body2" color="white" fontWeight="regular">
                    {viewsError}
                  </MDTypography>
                </MDAlert>
              </MDBox>
            ) : null}
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  {pick("page.hero_title", "Informes y reportes")}
                </MDTypography>
                <Button
                  variant="outlined"
                  onClick={() => loadViews()}
                  disabled={viewsStatus === "loading"}
                  sx={heroOutlinedSx}
                >
                  {pick("reports.btn.reload_views", "Actualizar vistas")}
                </Button>
              </MDBox>

              <MDBox p={3}>
                <MDTypography variant="body2" color="text" mb={2}>
                  {pick(
                    "page.intro",
                    "Seleccione una vista del API de reportes, ajuste los parámetros y pulse Consultar. Use el filtro rápido para acotar filas en la página actual."
                  )}
                </MDTypography>

                <Box
                  sx={(theme) => ({
                    ...dataSurfaceSx(darkMode)(theme),
                    p: 2,
                    minWidth: 0,
                    position: "relative",
                  })}
                >
                  <Backdrop
                    open={reportStatus === "loading"}
                    sx={{
                      position: "absolute",
                      zIndex: 10,
                      borderRadius: "inherit",
                      backgroundColor: "rgba(0,0,0,0.55)",
                    }}
                  >
                    <Stack alignItems="center" spacing={2}>
                      <CircularProgress sx={{ color: "common.white" }} />
                      <MDTypography variant="button" color="white">
                        {pick("reports.loading", "Cargando informe…")}
                      </MDTypography>
                    </Stack>
                  </Backdrop>

                  <MDTypography variant="subtitle2" fontWeight="medium" mb={1}>
                    {pick("reports.section.seleccion", "Vista del informe")}
                  </MDTypography>

                  <Autocomplete
                    options={views}
                    filterOptions={filterReportViews}
                    getOptionLabel={(o) => (o?.nombre ? o.nombre : "")}
                    isOptionEqualToValue={(a, b) => Boolean(a?.key && b?.key && a.key === b.key)}
                    value={selectedView}
                    onChange={(_, v) => setSelectedView(v)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={pick("reports.field.view", "Vista")}
                        size="small"
                        placeholder={pick("reports.placeholder.view", "Elegir informe…")}
                      />
                    )}
                    sx={{ maxWidth: 560, mb: 1 }}
                  />

                  {selectedView?.descripcion ? (
                    <MDTypography variant="caption" color="text" display="block" mb={2}>
                      {selectedView.descripcion}
                    </MDTypography>
                  ) : selectedView?.requestPath ? (
                    <MDTypography variant="caption" color="text" display="block" mb={2}>
                      <strong>{pick("reports.label.endpoint", "Ruta")}:</strong> {selectedView.requestPath}
                    </MDTypography>
                  ) : null}

                  {selectedView && profile ? (
                    <>
                      <Stack direction="row" flexWrap="wrap" gap={2} alignItems="flex-end" mb={2}>
                        {profile.fields.map((f) => (
                          <TextField
                            key={f.name}
                            label={f.label}
                            type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                            size="small"
                            value={paramValues[f.name] ?? ""}
                            onChange={(e) =>
                              setParamValues((prev) => ({ ...prev, [f.name]: e.target.value }))
                            }
                            InputLabelProps={f.type === "date" ? { shrink: true } : undefined}
                            placeholder={f.placeholder}
                            inputProps={
                              f.min != null ? { min: f.min, max: f.max } : undefined
                            }
                            sx={{ minWidth: 160 }}
                          />
                        ))}
                        <MDButton
                          variant="gradient"
                          color="info"
                          disabled={
                            reportStatus === "loading" ||
                            conciliarLoading ||
                            recalcConciliacionLoading ||
                            trazFifoRecalcLoading
                          }
                          onClick={handleConsultar}
                          sx={{ textTransform: "none", fontWeight: 600 }}
                        >
                          {pick("reports.btn.consultar", "Consultar")}
                        </MDButton>
                        {(profile.id === "trazabilidad" || profile.id === "fifo") ? (
                          <Tooltip
                            title={pick(
                              "reports.traz_fifo.recalc_tooltip",
                              "Reproceso admin: POST hechos-material (tipo del catálogo) /recalcular-por-periodo según trimestre YYYY-QN. Si «Búsqueda» es un GUID de material, se envía como materialId opcional. Luego Consultar para refrescar."
                            )}
                          >
                            <span>
                              <IconButton
                                type="button"
                                color="secondary"
                                aria-label={pick(
                                  "reports.traz_fifo.recalc_aria",
                                  "Reprocesar en servidor"
                                )}
                                disabled={
                                  reportStatus === "loading" ||
                                  trazFifoRecalcLoading ||
                                  conciliarLoading ||
                                  recalcConciliacionLoading ||
                                  !periodoQToMesAnioContable(paramValues.periodoQ)
                                }
                                onClick={() => void handleRecalcTrazFifo()}
                                sx={(theme) => ({
                                  border: `1px solid ${theme.palette.secondary.main}`,
                                  borderRadius: theme.shape.borderRadius ?? 1,
                                  backgroundColor: alpha(theme.palette.secondary.main, 0.08),
                                  "&:hover": {
                                    backgroundColor: alpha(theme.palette.secondary.main, 0.16),
                                  },
                                  "&.Mui-disabled": {
                                    borderColor: alpha(theme.palette.secondary.main, 0.35),
                                  },
                                })}
                              >
                                {trazFifoRecalcLoading ? (
                                  <CircularProgress size={22} color="secondary" />
                                ) : (
                                  <RefreshRounded sx={{ fontSize: 22 }} />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        ) : null}
                        {profile.id === "conciliacion" ? (
                          <>
                            <MDButton
                              variant="gradient"
                              color="success"
                              disabled={
                                reportStatus === "loading" ||
                                conciliarLoading ||
                                recalcConciliacionLoading ||
                                trazFifoRecalcLoading ||
                                reportStatus !== "success"
                              }
                              onClick={() => void handleConciliar()}
                              sx={{ textTransform: "none", fontWeight: 600 }}
                            >
                              {pick("reports.btn.conciliar", "Conciliar")}
                            </MDButton>
                            <Tooltip
                              title={pick(
                                "reports.btn.recalcular_conciliacion_tooltip",
                                "Recalcular conciliación en servidor para el periodo yyyyMM indicado (POST admin)."
                              )}
                            >
                              <span>
                                <IconButton
                                  type="button"
                                  color="info"
                                  aria-label={pick(
                                    "reports.btn.recalcular_conciliacion_aria",
                                    "Recalcular conciliación"
                                  )}
                                  disabled={
                                    reportStatus === "loading" ||
                                    conciliarLoading ||
                                    recalcConciliacionLoading ||
                                    trazFifoRecalcLoading ||
                                    normalizePeriodoYyMmForApi(paramValues.periodo).length !== 6
                                  }
                                  onClick={() => void handleRecalcularConciliacion()}
                                  sx={(theme) => ({
                                    border: `1px solid ${theme.palette.info.main}`,
                                    borderRadius: theme.shape.borderRadius ?? 1,
                                    backgroundColor: alpha(theme.palette.info.main, 0.08),
                                    "&:hover": {
                                      backgroundColor: alpha(theme.palette.info.main, 0.16),
                                    },
                                    "&.Mui-disabled": {
                                      borderColor: alpha(theme.palette.info.main, 0.35),
                                    },
                                  })}
                                >
                                  {recalcConciliacionLoading ? (
                                    <CircularProgress size={22} color="info" />
                                  ) : (
                                    <RefreshRounded sx={{ fontSize: 22 }} />
                                  )}
                                </IconButton>
                              </span>
                            </Tooltip>
                          </>
                        ) : null}
                      </Stack>

                      {(profile.id === "trazabilidad" || profile.id === "fifo") &&
                      (trazFifoRecalcError || trazFifoRecalcSuccess) ? (
                        <MDBox mb={2}>
                          {trazFifoRecalcError ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="error"
                                dismissible
                                onDismiss={() => setTrazFifoRecalcError("")}
                              >
                                {trazFifoRecalcError}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                          {trazFifoRecalcSuccess ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="success"
                                dismissible
                                onDismiss={() => setTrazFifoRecalcSuccess("")}
                              >
                                {trazFifoRecalcSuccess}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                        </MDBox>
                      ) : null}

                      {profile.id === "conciliacion" &&
                      reportStatus !== "success" &&
                      reportStatus !== "loading" ? (
                        <MDTypography variant="caption" color="text" display="block" mb={1}>
                          {pick(
                            "reports.conciliar.hint_enable_after_consult",
                            "Conciliar se habilita cuando Consultar devuelva el informe sin error (el periodo ya va en esa consulta; aquí solo elija cuenta contable)."
                          )}
                        </MDTypography>
                      ) : null}

                      {profile.id === "conciliacion" ? (
                        <Stack
                          direction="row"
                          flexWrap="wrap"
                          gap={2}
                          alignItems="center"
                          justifyContent="space-between"
                          mb={2}
                        >
                          <MDBox sx={{ minWidth: 200, flex: "1 1 220px" }}>
                            <MDTypography variant="caption" color="text" display="block">
                              {pick("reports.conciliar.cuenta_label", "Cuenta contable (catálogo)")}
                            </MDTypography>
                            <MDTypography variant="body2" fontWeight="medium">
                              {conciliarCuenta
                                ? labelCuentaContable(conciliarCuenta)
                                : pick(
                                    "reports.conciliar.cuenta_none",
                                    "Ninguna seleccionada — use «Elegir cuenta…»."
                                  )}
                            </MDTypography>
                          </MDBox>
                          <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center">
                            <MDButton
                              variant="outlined"
                              color="info"
                              size="small"
                              onClick={() => {
                                setConciliarCuentaDraft(conciliarCuenta);
                                setConciliarCuentaDialogOpen(true);
                                void loadCuentasContables();
                              }}
                              sx={{ textTransform: "none", fontWeight: 600 }}
                            >
                              {pick("reports.conciliar.btn_elegir_cuenta", "Elegir cuenta…")}
                            </MDButton>
                            {conciliarCuenta ? (
                              <Button
                                size="small"
                                color="inherit"
                                onClick={() => {
                                  setConciliarCuenta(null);
                                  setConciliarError("");
                                }}
                              >
                                {pick("reports.conciliar.btn_quitar_cuenta", "Quitar")}
                              </Button>
                            ) : null}
                          </Stack>
                        </Stack>
                      ) : null}

                      {profile.id === "conciliacion" ? (
                        <Dialog
                          open={conciliarCuentaDialogOpen}
                          onClose={() => setConciliarCuentaDialogOpen(false)}
                          maxWidth="sm"
                          fullWidth
                          scroll="paper"
                        >
                          <DialogTitle>
                            {pick(
                              "reports.conciliar.dialog_cuenta_title",
                              "Seleccionar cuenta contable"
                            )}
                          </DialogTitle>
                          <DialogContent dividers>
                            {conciliarCuentasLoading ? <LinearProgress sx={{ mb: 2 }} /> : null}
                            {conciliarCuentasError ? (
                              <MDBox mb={2}>
                                <MDAlert color="warning" dismissible={false}>
                                  {conciliarCuentasError}
                                </MDAlert>
                              </MDBox>
                            ) : null}
                            <MDTypography variant="caption" color="text" display="block" mb={1.5}>
                              {pick(
                                "reports.conciliar.dialog_cuenta_intro",
                                "Datos de GET /api/catalogos/cuentas. Busque por número o descripción y pulse Aceptar."
                              )}
                            </MDTypography>
                            <Autocomplete
                              options={conciliarCuentasList}
                              loading={conciliarCuentasLoading}
                              value={conciliarCuentaDraft}
                              onChange={(_, value) => setConciliarCuentaDraft(value)}
                              getOptionLabel={(o) => labelCuentaContable(o) || o?.numeroCuenta || ""}
                              isOptionEqualToValue={(a, b) => {
                                if (!a || !b) return false;
                                if (a.cuentaId && b.cuentaId) return a.cuentaId === b.cuentaId;
                                return a.numeroCuenta === b.numeroCuenta;
                              }}
                              filterOptions={createFilterOptions({
                                stringify: (o) =>
                                  `${o.numeroCuenta} ${o.nombreCuenta} ${o.cuentaId}`,
                              })}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label={pick(
                                    "reports.conciliar.autocomplete_cuenta_label",
                                    "Cuenta"
                                  )}
                                  placeholder={pick(
                                    "reports.conciliar.autocomplete_cuenta_placeholder",
                                    "Escriba para filtrar…"
                                  )}
                                  margin="normal"
                                />
                              )}
                            />
                          </DialogContent>
                          <DialogActions>
                            <Button onClick={() => setConciliarCuentaDialogOpen(false)}>
                              {pick("reports.conciliar.dialog_cancel", "Cancelar")}
                            </Button>
                            <MDButton
                              variant="gradient"
                              color="info"
                              disabled={!conciliarCuentaDraft}
                              onClick={() => {
                                setConciliarCuenta(conciliarCuentaDraft);
                                setConciliarCuentaDialogOpen(false);
                                setConciliarError("");
                              }}
                              sx={{ textTransform: "none", fontWeight: 600 }}
                            >
                              {pick("reports.conciliar.dialog_accept", "Aceptar")}
                            </MDButton>
                          </DialogActions>
                        </Dialog>
                      ) : null}

                      {profile.id === "conciliacion" &&
                      (conciliarError ||
                        conciliarSuccess ||
                        recalcConciliacionError ||
                        recalcConciliacionSuccess) ? (
                        <MDBox mb={2}>
                          {conciliarError ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="error"
                                dismissible
                                onDismiss={() => setConciliarError("")}
                              >
                                {conciliarError}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                          {recalcConciliacionError ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="error"
                                dismissible
                                onDismiss={() => setRecalcConciliacionError("")}
                              >
                                {recalcConciliacionError}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                          {conciliarSuccess ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="success"
                                dismissible
                                onDismiss={() => setConciliarSuccess("")}
                              >
                                {conciliarSuccess}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                          {recalcConciliacionSuccess ? (
                            <MDBox mb={1}>
                              <MDAlert
                                color="success"
                                dismissible
                                onDismiss={() => setRecalcConciliacionSuccess("")}
                              >
                                {recalcConciliacionSuccess}
                              </MDAlert>
                            </MDBox>
                          ) : null}
                        </MDBox>
                      ) : null}

                      <TextField
                        label={pick("reports.field.quick_filter", "Filtro rápido en tabla")}
                        size="small"
                        fullWidth
                        value={quickFilterLocal}
                        onChange={(e) => setQuickFilterLocal(e.target.value)}
                        placeholder={pick(
                          "reports.placeholder.quick_filter",
                          "Texto o material; solo filtra las filas ya cargadas en esta página"
                        )}
                        sx={{ mb: 2, maxWidth: 560 }}
                      />

                      {profile.id === "conciliacion" ? (
                        <Box
                          sx={(theme) => ({
                            mt: 2,
                            pt: 2,
                            borderTop: `1px solid ${theme.palette.divider}`,
                          })}
                        >
                          <MDTypography variant="subtitle2" fontWeight="medium" mb={1}>
                            {pick(
                              "reports.mb52.section_title",
                              "Periodo contable MB52 (carga MB52 — 5.2.1)"
                            )}
                          </MDTypography>
                          <Stack direction="row" flexWrap="wrap" gap={1.5} alignItems="center" mb={0.5}>
                            <MDTypography variant="caption" color="text">
                              {pick("reports.mb52.main_period_label", "Periodo del informe (yyyyMM)")}:{" "}
                              <Box component="span" sx={{ fontWeight: 600 }}>
                                {String(paramValues.periodo ?? "").trim() || "—"}
                              </Box>
                            </MDTypography>
                            <MDButton
                              variant="outlined"
                              color="info"
                              size="small"
                              onClick={() => {
                                setMb52CatalogDialogOpen(true);
                                void loadMb52Catalog();
                              }}
                              sx={{ flexShrink: 0, textTransform: "none", fontWeight: 600 }}
                            >
                              {pick(
                                "reports.mb52.btn_open_catalog",
                                "Periodo MB52 y archivos…"
                              )}
                            </MDButton>
                          </Stack>

                          <Dialog
                            open={mb52CatalogDialogOpen}
                            onClose={() => setMb52CatalogDialogOpen(false)}
                            maxWidth="md"
                            fullWidth
                            scroll="paper"
                          >
                            <DialogTitle>
                              {pick(
                                "reports.mb52.dialog_title",
                                "Archivos MB52 y periodo contable (más reciente primero)"
                              )}
                            </DialogTitle>
                            <DialogContent dividers>
                              {mb52CatalogLoading ? <LinearProgress sx={{ mb: 2 }} /> : null}
                              {mb52CatalogError ? (
                                <MDBox mb={2}>
                                  <MDAlert color="warning" dismissible={false}>
                                    {mb52CatalogError}
                                  </MDAlert>
                                </MDBox>
                              ) : null}
                              <MDTypography variant="caption" color="text" display="block" mb={1}>
                                {pick(
                                  "reports.mb52.dialog_table_hint",
                                  "Pulse una fila para elegir la carga (sin mostrar el id)."
                                )}
                              </MDTypography>
                              <TableContainer sx={{ maxHeight: 280, mb: 2 }}>
                                <Table size="small" stickyHeader>
                                  <TableHead>
                                    <TableRow>
                                      <TableCell>
                                        {pick("reports.mb52.table_col_archivo", "Archivo")}
                                      </TableCell>
                                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                                        {pick("reports.mb52.table_col_periodo", "Periodo contable")}
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {mb52CatalogRowsSorted.length === 0 && !mb52CatalogLoading ? (
                                      <TableRow>
                                        <TableCell colSpan={2}>
                                          <MDTypography variant="caption" color="text">
                                            {pick(
                                              "reports.mb52.catalog_empty",
                                              "No hay filas en el catálogo."
                                            )}
                                          </MDTypography>
                                        </TableCell>
                                      </TableRow>
                                    ) : null}
                                    {mb52CatalogRowsSorted.map((row) => (
                                      <TableRow
                                        key={`${row.cleanFileLoadId}-${row.periodoContable ?? "null"}`}
                                        hover
                                        selected={
                                          mb52SelectedLoadId != null &&
                                          row.cleanFileLoadId === mb52SelectedLoadId
                                        }
                                        onClick={() => {
                                          if (mb52ActionLoading) return;
                                          setMb52LoadId(String(row.cleanFileLoadId));
                                          setMb52PeriodoNuevoAndReportFilter(row.periodoContable ?? "");
                                          setMb52ActionError("");
                                          setMb52ActionMessage("");
                                          setMb52PeriodoInfo(null);
                                        }}
                                        sx={{
                                          cursor: mb52ActionLoading ? "default" : "pointer",
                                        }}
                                      >
                                        <TableCell>
                                          <Tooltip title={row.fileName || ""}>
                                            <Box
                                              sx={{
                                                maxWidth: 360,
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "nowrap",
                                              }}
                                            >
                                              {row.fileName || "—"}
                                            </Box>
                                          </Tooltip>
                                        </TableCell>
                                        <TableCell>{row.periodoContable ?? "—"}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>

                              <Divider sx={{ my: 2 }} />

                              <MDTypography variant="button" color="text" display="block" mb={1.5}>
                                {mb52SelectionSummary ||
                                  pick("reports.mb52.no_selection", "Ningún archivo seleccionado.")}
                              </MDTypography>

                              <Stack direction="row" flexWrap="wrap" gap={2} alignItems="flex-end" mb={2}>
                                <TextField
                                  label={pick(
                                    "reports.mb52.field_periodo",
                                    "Periodo yyyyMM — filtro periodo del informe y PUT MB52"
                                  )}
                                  size="small"
                                  value={mb52PeriodoNuevo}
                                  onChange={(e) => setMb52PeriodoNuevoAndReportFilter(e.target.value)}
                                  placeholder="202604"
                                  sx={{ minWidth: 200 }}
                                />
                                <TextField
                                  label={pick(
                                    "reports.mb52.field_fecha",
                                    "Fecha contable (opcional, PUT)"
                                  )}
                                  size="small"
                                  type="date"
                                  value={mb52FechaContable}
                                  onChange={(e) => setMb52FechaContable(e.target.value)}
                                  InputLabelProps={{ shrink: true }}
                                  sx={{ minWidth: 160 }}
                                />
                              </Stack>

                              <Stack direction="row" flexWrap="wrap" gap={1} alignItems="center" mb={2}>
                                <Button
                                  variant="outlined"
                                  color="info"
                                  size="small"
                                  disabled={mb52PeriodoLoading || mb52ActionLoading}
                                  onClick={() => handleMb52ConsultarPeriodo()}
                                >
                                  {pick("reports.mb52.btn_consultar", "Consultar periodo MB52")}
                                </Button>
                                <MDButton
                                  variant="gradient"
                                  color="info"
                                  size="small"
                                  disabled={mb52PeriodoLoading || mb52ActionLoading}
                                  onClick={() => handleMb52ActualizarPeriodo()}
                                  sx={{ textTransform: "none", fontWeight: 600 }}
                                >
                                  {pick("reports.mb52.btn_actualizar", "Actualizar periodo")}
                                </MDButton>
                                <Button
                                  variant="outlined"
                                  color="error"
                                  size="small"
                                  disabled={mb52PeriodoLoading || mb52ActionLoading}
                                  onClick={() => handleMb52QuitarPeriodo()}
                                >
                                  {pick("reports.mb52.btn_limpiar", "Quitar periodo")}
                                </Button>
                              </Stack>

                              {mb52PeriodoLoading ? <LinearProgress sx={{ mb: 1 }} /> : null}
                              {mb52ActionError ? (
                                <MDBox mb={1}>
                                  <MDAlert color="error" dismissible={false}>
                                    {mb52ActionError}
                                  </MDAlert>
                                </MDBox>
                              ) : null}
                              {mb52ActionMessage ? (
                                <MDBox mb={1}>
                                  <MDAlert color="success" dismissible={false}>
                                    {mb52ActionMessage}
                                  </MDAlert>
                                </MDBox>
                              ) : null}

                              {mb52PeriodoInfo ? (
                                <Box
                                  sx={(theme) => ({
                                    p: 1.5,
                                    borderRadius: 1,
                                    bgcolor: darkMode ? theme.palette.grey[800] : theme.palette.grey[100],
                                    fontSize: theme.typography.pxToRem(12),
                                  })}
                                >
                                  <MDTypography variant="caption" display="block" fontWeight="bold">
                                    {pick("reports.mb52.estado_title", "Estado MB52")}
                                  </MDTypography>
                                  <MDTypography variant="caption" display="block" color="text">
                                    {pick("reports.mb52.estado_tx", "Transacción: {tx}")
                                      .replace("{tx}", mb52PeriodoInfo.detectedTransaction || "—")}
                                  </MDTypography>
                                  <MDTypography variant="caption" display="block" color="text">
                                    {pick("reports.mb52.estado_rows", "Filas: {n}")
                                      .replace("{n}", String(mb52PeriodoInfo.rowCount))}
                                  </MDTypography>
                                  <MDTypography variant="caption" display="block" color="text">
                                    {pick("reports.mb52.estado_repr", "Periodo representativo: {p}")
                                      .replace("{p}", mb52PeriodoInfo.periodoRepresentativo ?? "—")}
                                  </MDTypography>
                                  <MDTypography variant="caption" display="block" color="text">
                                    {pick("reports.mb52.estado_dist", "Periodos distintos: {v}")
                                      .replace(
                                        "{v}",
                                        (mb52PeriodoInfo.distinctPeriodosOrdenados || [])
                                          .map((x) => (x == null ? "null" : x))
                                          .join(", ") || "—"
                                      )}
                                  </MDTypography>
                                </Box>
                              ) : null}
                            </DialogContent>
                            <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                              <Button
                                variant="outlined"
                                color="inherit"
                                onClick={() => setMb52CatalogDialogOpen(false)}
                                sx={{ textTransform: "none", fontWeight: 600 }}
                              >
                                {pick("reports.mb52.dialog_close", "Cerrar")}
                              </Button>
                              <MDButton
                                variant="gradient"
                                color="info"
                                size="small"
                                disabled={mb52CatalogLoading}
                                onClick={() => void loadMb52Catalog()}
                                sx={{ textTransform: "none", fontWeight: 600 }}
                              >
                                {pick("reports.mb52.dialog_refresh", "Actualizar lista")}
                              </MDButton>
                            </DialogActions>
                          </Dialog>
                        </Box>
                      ) : null}
                    </>
                  ) : null}

                  {viewsStatus === "success" && views.length === 0 ? (
                    <MDTypography variant="body2" color="text">
                      {pick("reports.empty.no_views", "No hay vistas registradas en el API.")}
                    </MDTypography>
                  ) : null}

                  {reportStatus === "error" ? (
                    <MDBox mb={2}>
                      <MDAlert color="error" dismissible>
                        <MDTypography variant="body2" color="white">
                          {reportError}
                        </MDTypography>
                      </MDAlert>
                    </MDBox>
                  ) : null}

                  {reportStatus === "success" && reportPage && (
                    <>
                      {quickFilterLocal.trim() ? (
                        <MDTypography variant="caption" color="text" display="block" mb={1}>
                          {pick("reports.hint.local_filter", "Mostrando {n} fila(s) tras filtro local.")
                            .replace("{n}", String(displayedItems.length))}
                        </MDTypography>
                      ) : (
                        <MDTypography variant="caption" color="text" display="block" mb={1}>
                          {pick(
                            "reports.hint.page_total",
                            "Total en servidor: {total} · Página {page} de {pages}"
                          )
                            .replace("{total}", String(reportPage.totalCount))
                            .replace("{page}", String(reportPage.page))
                            .replace("{pages}", String(Math.max(1, reportPage.totalPages)))}
                        </MDTypography>
                      )}

                      {displayedItems.length === 0 ? (
                        <MDTypography variant="body2" color="text">
                          {pick("reports.empty.no_rows", "Sin filas para mostrar.")}
                        </MDTypography>
                      ) : (
                        <TableContainer
                          sx={{
                            width: "100%",
                            maxWidth: "100%",
                            overflowX: "auto",
                            borderRadius: 1,
                          }}
                        >
                          <Table size="small" sx={(theme) => reportTableSx(theme)}>
                            <TableHead
                              sx={(theme) => ({
                                "& .MuiTableCell-head": {
                                  position: "sticky",
                                  top: 0,
                                  zIndex: 3,
                                  backgroundColor: theme.palette.grey[200],
                                  boxShadow: `inset 0 -2px 0 ${theme.palette.divider}`,
                                },
                              })}
                            >
                              <TableRow>
                                {columns.map((col) => (
                                  <TableCell key={col}>
                                    <Tooltip
                                      title={`${formatReportColumnHeader(col)} · ${col}`}
                                      placement="top-start"
                                      enterDelay={400}
                                    >
                                      <Box component="span" sx={{ cursor: "default" }}>
                                        {formatReportColumnHeader(col)}
                                      </Box>
                                    </Tooltip>
                                  </TableCell>
                                ))}
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {displayedItems.map((row, ri) => (
                                <TableRow key={`row-${ri}`} hover>
                                  {columns.map((col) => (
                                    <ReportBodyCell
                                      key={col}
                                      colKey={col}
                                      raw={
                                        row && typeof row === "object" && col in row ? row[col] : undefined
                                      }
                                    />
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      )}

                      {profile.pagination ? (
                        <TablePagination
                          component="div"
                          sx={{ borderTop: 1, borderColor: "divider", mt: 1 }}
                          count={reportPage.totalCount}
                          page={pageIndex}
                          onPageChange={handlePageChange}
                          rowsPerPage={pageSize}
                          onRowsPerPageChange={handleRowsPerPageChange}
                          rowsPerPageOptions={[10, 25, 50, 100]}
                          labelRowsPerPage={pick("table.label_rows", "Filas")}
                          disabled={reportStatus === "loading"}
                        />
                      ) : null}
                    </>
                  )}
                </Box>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default DiagnosticoCarga;
