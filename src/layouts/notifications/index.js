/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useCallback, useEffect, useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import LinearProgress from "@mui/material/LinearProgress";
import Button from "@mui/material/Button";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import MarkEmailReadRounded from "@mui/icons-material/MarkEmailReadRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import RefreshRounded from "@mui/icons-material/RefreshRounded";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import { collectCatalogColumnKeys, filterCatalogKeysForDisplay } from "mappers/catalogosMappers";
import {
  deleteNotificacion,
  getNotificationsCaptured,
  getNotificationsCatalog,
  getNotificaciones,
  putNotificacion,
} from "services/notificationsService";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { useMaterialUIController } from "context";

function chipColor(sev) {
  const s = String(sev || "").toUpperCase();
  if (s === "ERROR") return "error";
  if (s === "WARNING") return "warning";
  if (s === "SUCCESS") return "success";
  return "info";
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function cellPreview(value) {
  if (value == null) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function Notifications() {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;
  const { pick } = useDisenoPagina("notificaciones");
  const [list, setList] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(15);
  const [totalCount, setTotalCount] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const [estadoFilter, setEstadoFilter] = useState("");
  const [severidadFilter, setSeveridadFilter] = useState("");
  const [tipoEventoFilter, setTipoEventoFilter] = useState("");
  const [qFilter, setQFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const [catalog, setCatalog] = useState({
    tipoEventos: [],
    severidades: [],
    estados: [],
  });
  const [catalogStatus, setCatalogStatus] = useState("loading");
  const [catalogError, setCatalogError] = useState("");

  const [mainTab, setMainTab] = useState(0);
  const [capPage, setCapPage] = useState(0);
  const [capPageSize, setCapPageSize] = useState(25);
  const [capList, setCapList] = useState([]);
  const [capTotal, setCapTotal] = useState(0);
  const [capStatus, setCapStatus] = useState("idle");
  const [capError, setCapError] = useState("");

  const loadCatalog = useCallback(async () => {
    setCatalogStatus("loading");
    setCatalogError("");
    try {
      const c = await getNotificationsCatalog();
      setCatalog(c);
      setCatalogStatus("success");
    } catch (e) {
      setCatalog({ tipoEventos: [], severidades: [], estados: [] });
      setCatalogStatus("error");
      setCatalogError(
        userFacingHttpMessage(e, {
          fallback: pick("error.catalog", "No se pudo cargar el catálogo de filtros."),
          unauthorized: pick(
            "error.catalog_unauthorized",
            "Debe iniciar sesión para cargar el catálogo de notificaciones."
          ),
        })
      );
    }
  }, [pick]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const catalogFingerprint = useMemo(() => {
    if (catalogStatus !== "success") return "";
    return `${catalog.estados.join("\u0001")}\u0002${catalog.severidades.join("\u0001")}\u0002${catalog.tipoEventos.join("\u0001")}`;
  }, [catalogStatus, catalog.estados, catalog.severidades, catalog.tipoEventos]);

  useEffect(() => {
    if (catalogStatus !== "success") return;
    const { estados, severidades, tipoEventos } = catalog;
    setEstadoFilter((prev) => {
      if (prev && estados.includes(prev)) return prev;
      if (estados.includes("ACTIVA")) return "ACTIVA";
      return estados[0] ?? "";
    });
    setSeveridadFilter((prev) => (prev && severidades.includes(prev) ? prev : ""));
    setTipoEventoFilter((prev) => (prev && tipoEventos.includes(prev) ? prev : ""));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `catalog` va acorde a catalogFingerprint en este render
  }, [catalogStatus, catalogFingerprint]);

  useEffect(() => {
    if (catalogStatus !== "error") return;
    setEstadoFilter("");
    setSeveridadFilter("");
    setTipoEventoFilter("");
  }, [catalogStatus]);

  const load = useCallback(async () => {
    setStatus("loading");
    setError("");
    try {
      const params = {
        page: page + 1,
        pageSize,
      };
      if (estadoFilter) params.estado = estadoFilter;
      if (severidadFilter) params.severidad = severidadFilter;
      if (tipoEventoFilter) params.tipoEvento = tipoEventoFilter;
      if (qFilter.trim()) params.q = qFilter.trim();
      if (fromDate) params.fromUtc = `${fromDate}T00:00:00.000Z`;
      if (toDate) params.toUtc = `${toDate}T23:59:59.999Z`;
      if (onlyUnread) params.leida = false;

      const res = await getNotificaciones(params);
      setList(res.items);
      setTotalCount(res.totalCount);
      setStatus("success");
    } catch (e) {
      setError(
        userFacingHttpMessage(e, {
          fallback: pick("error.load", "No se pudo cargar las notificaciones."),
          unauthorized: pick("error.unauthorized", "Debe iniciar sesión para ver las notificaciones."),
        })
      );
      setList([]);
      setTotalCount(0);
      setStatus("error");
    }
  }, [page, pageSize, estadoFilter, severidadFilter, tipoEventoFilter, qFilter, fromDate, toDate, onlyUnread]);

  useEffect(() => {
    if (mainTab !== 0) return;
    if (catalogStatus === "loading") return;
    load();
  }, [mainTab, catalogStatus, load]);

  const loadCaptured = useCallback(async () => {
    setCapStatus("loading");
    setCapError("");
    try {
      const res = await getNotificationsCaptured({
        page: capPage + 1,
        pageSize: capPageSize,
      });
      setCapList(res.items);
      setCapTotal(res.totalCount);
      setCapStatus("success");
    } catch (e) {
      setCapError(
        userFacingHttpMessage(e, {
          fallback: pick("error.captured_load", "No se pudieron cargar las capturas."),
          unauthorized: pick(
            "error.captured_unauthorized",
            "Debe iniciar sesión para ver las capturas."
          ),
        })
      );
      setCapList([]);
      setCapTotal(0);
      setCapStatus("error");
    }
  }, [capPage, capPageSize, pick]);

  useEffect(() => {
    if (mainTab !== 1) return;
    loadCaptured();
  }, [mainTab, loadCaptured]);

  const capturedColumns = useMemo(() => {
    if (!capList.length) return [];
    return filterCatalogKeysForDisplay(collectCatalogColumnKeys(capList));
  }, [capList]);

  const filtersFromCatalogReady = catalogStatus === "success";

  const handleMarkRead = async (id) => {
    try {
      await putNotificacion(id, { leida: true });
      await load();
    } catch {
      setError(pick("error.mark_read", "No se pudo marcar como leída."));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(pick("confirm.delete", "¿Eliminar esta notificación de forma permanente?"))) return;
    try {
      await deleteNotificacion(id);
      await load();
    } catch {
      setError(pick("error.delete", "No se pudo eliminar la notificación."));
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox mt={2} mb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12} sx={{ width: "100%", maxWidth: "100%", flexBasis: "100%" }}>
            <Card sx={{ width: "100%", maxWidth: "100%", alignItems: "stretch" }}>
              <MDBox p={2}>
                <MDTypography variant="h5" gutterBottom>
                  {pick("page.title", "Notificaciones del sistema")}
                </MDTypography>
              </MDBox>

              <MDBox sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}>
                <Tabs
                  value={mainTab}
                  onChange={(_, v) => setMainTab(v)}
                  variant="scrollable"
                  scrollButtons="auto"
                >
                  <Tab label={pick("tab.bandeja", "Bandeja")} />
                  <Tab label={pick("tab.captured", "Capturas del middleware")} />
                </Tabs>
              </MDBox>

              {mainTab === 0 ? (
              <>
              <MDBox
                sx={(theme) => ({
                  ...dataSurfaceSx(darkMode)(theme),
                  mx: 2,
                  mb: 2,
                  p: 2,
                  boxSizing: "border-box",
                  minWidth: 0,
                })}
              >
                {catalogStatus === "loading" ? (
                  <LinearProgress sx={{ mb: 2 }} />
                ) : null}
                {catalogStatus === "error" && catalogError ? (
                  <MDBox mb={2}>
                    <MDAlert color="warning" dismissible={false}>
                      {catalogError}
                    </MDAlert>
                  </MDBox>
                ) : null}

                <Grid container spacing={2} alignItems="flex-end">
                  <Grid item xs={12} sm={6} md="auto">
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-estado"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.estado_label", "Estado")}
                    </MDTypography>
                    <TextField
                      id="notif-estado"
                      name="estado"
                      select
                      variant="outlined"
                      hiddenLabel
                      disabled={!filtersFromCatalogReady}
                      value={estadoFilter}
                      onChange={(e) => {
                        setEstadoFilter(e.target.value);
                        setPage(0);
                      }}
                      sx={{ minWidth: { xs: "100%", sm: 200 } }}
                      helperText={
                        catalogStatus === "loading"
                          ? pick("filter.catalog_loading", "Cargando opciones desde el servidor…")
                          : catalogStatus === "error"
                            ? pick("filter.catalog_error_hint", "Sin catálogo: filtros deshabilitados.")
                            : ""
                      }
                      FormHelperTextProps={{ sx: { mt: 0.5, mx: 0 } }}
                      inputProps={{ "aria-label": pick("filter.estado_label", "Estado") }}
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (v) =>
                          v === "" ? (
                            <MDTypography component="span" variant="body2" color="text" sx={{ opacity: 0.65 }}>
                              {pick("filter.estado_todos", "Todos")}
                            </MDTypography>
                          ) : (
                            v
                          ),
                      }}
                    >
                      <MenuItem value="">
                        <em>{pick("filter.estado_todos", "Todos")}</em>
                      </MenuItem>
                      {catalog.estados.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md="auto">
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-tipo-evento"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.tipo_evento_label", "Tipo de evento")}
                    </MDTypography>
                    <TextField
                      id="notif-tipo-evento"
                      name="tipoEvento"
                      select
                      variant="outlined"
                      hiddenLabel
                      disabled={!filtersFromCatalogReady}
                      value={tipoEventoFilter}
                      onChange={(e) => {
                        setTipoEventoFilter(e.target.value);
                        setPage(0);
                      }}
                      sx={{ minWidth: { xs: "100%", sm: 220 } }}
                      inputProps={{ "aria-label": pick("filter.tipo_evento_label", "Tipo de evento") }}
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (v) =>
                          v === "" ? (
                            <MDTypography component="span" variant="body2" color="text" sx={{ opacity: 0.65 }}>
                              {pick("filter.tipo_evento_todos", "Todos")}
                            </MDTypography>
                          ) : (
                            v
                          ),
                      }}
                    >
                      <MenuItem value="">
                        <em>{pick("filter.tipo_evento_todos", "Todos")}</em>
                      </MenuItem>
                      {catalog.tipoEventos.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} sm={6} md="auto">
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-severidad"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.severidad_label", "Severidad")}
                    </MDTypography>
                    <TextField
                      id="notif-severidad"
                      name="severidad"
                      select
                      variant="outlined"
                      hiddenLabel
                      disabled={!filtersFromCatalogReady}
                      value={severidadFilter}
                      onChange={(e) => {
                        setSeveridadFilter(e.target.value);
                        setPage(0);
                      }}
                      sx={{ minWidth: { xs: "100%", sm: 200 } }}
                      inputProps={{ "aria-label": pick("filter.severidad_label", "Severidad") }}
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (v) =>
                          v === "" ? (
                            <MDTypography component="span" variant="body2" color="text" sx={{ opacity: 0.65 }}>
                              {pick("filter.severidad_todas", "Todas")}
                            </MDTypography>
                          ) : (
                            v
                          ),
                      }}
                    >
                      <MenuItem value="">
                        <em>{pick("filter.severidad_todas", "Todas")}</em>
                      </MenuItem>
                      {catalog.severidades.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-q"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.q_label", "Buscar (título / mensaje / recurso)")}
                    </MDTypography>
                    <TextField
                      id="notif-q"
                      name="q"
                      variant="outlined"
                      hiddenLabel
                      fullWidth
                      value={qFilter}
                      onChange={(e) => {
                        setQFilter(e.target.value);
                        setPage(0);
                      }}
                      placeholder={pick("filter.q_placeholder", "Texto libre…")}
                      inputProps={{ "aria-label": pick("filter.q_label", "Buscar") }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md="auto">
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-from"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.from_label", "Desde (fecha)")}
                    </MDTypography>
                    <TextField
                      id="notif-from"
                      type="date"
                      variant="outlined"
                      hiddenLabel
                      value={fromDate}
                      onChange={(e) => {
                        setFromDate(e.target.value);
                        setPage(0);
                      }}
                      InputLabelProps={{ shrink: true }}
                      sx={{ minWidth: { xs: "100%", sm: 160 } }}
                      inputProps={{ "aria-label": pick("filter.from_label", "Desde") }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md="auto">
                    <MDTypography
                      component="label"
                      variant="button"
                      fontWeight="medium"
                      color="text"
                      htmlFor="notif-to"
                      sx={{ display: "block", mb: 0.75 }}
                    >
                      {pick("filter.to_label", "Hasta (fecha)")}
                    </MDTypography>
                    <TextField
                      id="notif-to"
                      type="date"
                      variant="outlined"
                      hiddenLabel
                      value={toDate}
                      onChange={(e) => {
                        setToDate(e.target.value);
                        setPage(0);
                      }}
                      InputLabelProps={{ shrink: true }}
                      sx={{ minWidth: { xs: "100%", sm: 160 } }}
                      inputProps={{ "aria-label": pick("filter.to_label", "Hasta") }}
                    />
                  </Grid>
                  <Grid item xs={12} md="auto" sx={{ display: "flex", alignItems: "center", pt: { xs: 0, md: 0.5 } }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={onlyUnread}
                          onChange={(e) => {
                            setOnlyUnread(e.target.checked);
                            setPage(0);
                          }}
                        />
                      }
                      label={pick("filter.solo_no_leidas", "Solo no leídas")}
                    />
                  </Grid>
                  <Grid item xs={12} md="auto">
                    <Button
                      variant="outlined"
                      color="info"
                      startIcon={<RefreshRounded />}
                      onClick={() => loadCatalog()}
                      disabled={status === "loading" || catalogStatus === "loading"}
                    >
                      {pick("btn.actualizar", "Actualizar")}
                    </Button>
                  </Grid>
                </Grid>
              </MDBox>

              {status === "loading" ? (
                <Box sx={{ width: "100%", px: 2 }}>
                  <LinearProgress sx={{ width: "100%" }} />
                </Box>
              ) : null}
              {error ? (
                <MDBox px={2} pb={2} sx={{ width: "100%", maxWidth: "100%", boxSizing: "border-box" }}>
                  <MDAlert color="warning" dismissible={false}>
                    {error}
                  </MDAlert>
                </MDBox>
              ) : null}

              <Box
                sx={(theme) => ({
                  ...dataSurfaceSx(darkMode)(theme),
                  width: "calc(100% - 32px)",
                  maxWidth: "100%",
                  minWidth: 0,
                  alignSelf: "stretch",
                  display: "block",
                  boxSizing: "border-box",
                  mx: 2,
                  mb: 2,
                  p: 0,
                })}
              >
                <TableContainer
                  sx={{
                    width: "100%",
                    maxWidth: "100%",
                    minWidth: 0,
                    maxHeight: 560,
                    display: "block",
                    overflowX: "auto",
                  }}
                >
                  <Table
                    size="small"
                    stickyHeader
                    sx={{
                      width: "100%",
                      minWidth: { xs: 720, sm: 880 },
                      tableLayout: "fixed",
                    }}
                  >
                    <colgroup>
                      <col style={{ width: "10%" }} />
                      <col style={{ width: "12%" }} />
                      <col style={{ width: "11%" }} />
                      <col style={{ width: "17%" }} />
                      <col style={{ width: "30%" }} />
                      <col style={{ width: "10%" }} />
                      <col style={{ width: "10%" }} />
                    </colgroup>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ width: "10%", whiteSpace: "nowrap" }}>
                        {pick("table.col_fecha", "Fecha")}
                      </TableCell>
                      <TableCell sx={{ width: "12%", whiteSpace: "nowrap" }}>
                        {pick("table.col_severidad", "Severidad")}
                      </TableCell>
                      <TableCell sx={{ width: "11%", whiteSpace: "nowrap" }}>
                        {pick("table.col_estado", "Estado")}
                      </TableCell>
                      <TableCell sx={{ width: "17%", whiteSpace: "nowrap" }}>
                        {pick("table.col_titulo", "Título")}
                      </TableCell>
                      <TableCell sx={{ width: "30%", whiteSpace: "nowrap" }}>
                        {pick("table.col_mensaje", "Mensaje")}
                      </TableCell>
                      <TableCell sx={{ width: "10%", whiteSpace: "nowrap" }}>
                        {pick("table.col_leida", "Leída")}
                      </TableCell>
                      <TableCell align="right" sx={{ width: "10%", whiteSpace: "nowrap" }}>
                        {pick("table.col_acciones", "Acciones")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {status === "success" && list.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <MDTypography variant="body2" color="text">
                            {pick("empty.filtered", "No hay notificaciones con los filtros actuales.")}
                          </MDTypography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      list.map((n) => (
                        <TableRow key={n.id} hover>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>{formatDate(n.fechaEvento)}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Chip size="small" label={n.severidad} color={chipColor(n.severidad)} variant="outlined" />
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Chip size="small" label={n.estado} />
                          </TableCell>
                          <TableCell sx={{ minWidth: 0, fontWeight: 500, wordBreak: "break-word" }}>
                            {n.titulo}
                          </TableCell>
                          <TableCell sx={{ minWidth: 0, wordBreak: "break-word" }}>{n.mensaje}</TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            {n.leida ? pick("value.si", "Sí") : pick("value.no", "No")}
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                            <Tooltip title={pick("tooltip.mark_read", "Marcar leída")}>
                              <span>
                                <IconButton
                                  size="small"
                                  color="info"
                                  disabled={n.leida}
                                  onClick={() => handleMarkRead(n.id)}
                                  aria-label={pick("tooltip.mark_read", "Marcar leída")}
                                >
                                  <MarkEmailReadRounded fontSize="small" />
                                </IconButton>
                              </span>
                            </Tooltip>
                            <Tooltip title={pick("tooltip.delete", "Eliminar")}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(n.id)}
                                aria-label={pick("tooltip.delete", "Eliminar")}
                              >
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                sx={{
                  width: "100%",
                  maxWidth: "100%",
                  minWidth: 0,
                  "& .MuiTablePagination-toolbar": {
                    flexWrap: "wrap",
                    gap: 1,
                    justifyContent: { xs: "center", sm: "flex-end" },
                  },
                }}
                component="div"
                rowsPerPageOptions={[10, 15, 25, 50]}
                count={totalCount}
                rowsPerPage={pageSize}
                page={page}
                onPageChange={(_, p) => setPage(p)}
                onRowsPerPageChange={(e) => {
                  setPageSize(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage={pick("table.label_rows", "Filas")}
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`}
              />
              </Box>
              </>
              ) : (
              <MDBox
                sx={(theme) => ({
                  ...dataSurfaceSx(darkMode)(theme),
                  mx: 2,
                  mb: 2,
                  p: 2,
                  minWidth: 0,
                })}
              >
                <MDTypography variant="body2" color="text" mb={2}>
                  {pick(
                    "captured.intro",
                    "Registros del middleware de captura (rutas mutables de carga, jobs, distribución, administración). La forma de cada fila depende del API; use Swagger para el contrato exacto."
                  )}
                </MDTypography>
                <Button
                  variant="outlined"
                  color="info"
                  startIcon={<RefreshRounded />}
                  onClick={() => loadCaptured()}
                  disabled={capStatus === "loading"}
                  sx={{ mb: 2 }}
                >
                  {pick("captured.btn.refresh", "Actualizar capturas")}
                </Button>
                {capStatus === "loading" ? <LinearProgress sx={{ mb: 2 }} /> : null}
                {capError ? (
                  <MDBox mb={2}>
                    <MDAlert color="warning" dismissible={false}>
                      {capError}
                    </MDAlert>
                  </MDBox>
                ) : null}
                {capStatus === "success" && capList.length === 0 ? (
                  <MDTypography variant="body2" color="text">
                    {pick("captured.empty", "No hay capturas que mostrar.")}
                  </MDTypography>
                ) : null}
                {capList.length > 0 ? (
                  <>
                    <TableContainer sx={{ width: "100%", overflowX: "auto", maxHeight: 560 }}>
                      <Table size="small" stickyHeader sx={{ minWidth: 640 }}>
                        <TableHead>
                          <TableRow>
                            {capturedColumns.map((col) => (
                              <TableCell key={col} sx={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                                {col}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {capList.map((row, ri) => (
                            <TableRow key={`cap-${ri}`} hover>
                              {capturedColumns.map((col) => (
                                <TableCell key={col} sx={{ maxWidth: 280, verticalAlign: "top" }}>
                                  <MDTypography variant="caption" color="text" sx={{ wordBreak: "break-word" }}>
                                    {cellPreview(
                                      row && typeof row === "object" && col in row ? row[col] : undefined
                                    )}
                                  </MDTypography>
                                </TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <TablePagination
                      sx={{
                        borderTop: 1,
                        borderColor: "divider",
                        "& .MuiTablePagination-toolbar": {
                          flexWrap: "wrap",
                          gap: 1,
                          justifyContent: { xs: "center", sm: "flex-end" },
                        },
                      }}
                      component="div"
                      rowsPerPageOptions={[10, 25, 50]}
                      count={capTotal}
                      rowsPerPage={capPageSize}
                      page={capPage}
                      onPageChange={(_, p) => setCapPage(p)}
                      onRowsPerPageChange={(e) => {
                        setCapPageSize(parseInt(e.target.value, 10));
                        setCapPage(0);
                      }}
                      labelRowsPerPage={pick("table.label_rows", "Filas")}
                    />
                  </>
                ) : null}
              </MDBox>
              )}
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Notifications;
