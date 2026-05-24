import { useCallback, useEffect, useState } from "react";

import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Backdrop from "@mui/material/Backdrop";
import CircularProgress from "@mui/material/CircularProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import LinearProgress from "@mui/material/LinearProgress";
import Chip from "@mui/material/Chip";
import Tooltip from "@mui/material/Tooltip";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import AltRouteRounded from "@mui/icons-material/AltRouteRounded";
import PublishedWithChangesRounded from "@mui/icons-material/PublishedWithChangesRounded";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";
import MDButton from "components/MDButton";
import DataLoadRutasDialog from "components/DataLoadRutasDialog";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import { getDataLoadRutas, postDataLoadRun } from "services/dataLoadService";
import { getDistributionDomains, postDistribucionPublic } from "services/distributionService";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { useMaterialUIController } from "context";

const filterDomains = createFilterOptions({
  stringify: (option) => `${option.domain} ${option.label}`,
});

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

function formatRunTimestamp(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("es", { dateStyle: "short", timeStyle: "medium" });
  } catch {
    return iso;
  }
}

/** @param {string} status */
function distributionStatusChipProps(status) {
  const s = (status || "").toLowerCase();
  if (/error|fail|fallo/.test(s)) return { color: "error" };
  if (/skip|omit|salt/.test(s)) return { color: "warning" };
  if (/ok|success|done|complet|process/.test(s)) return { color: "success" };
  return { color: "default" };
}

/** @param {import("@mui/material/styles").Theme} theme */
function distributionResultTableSx(theme) {
  const body = theme.typography.pxToRem(11);
  const head = theme.typography.pxToRem(10.25);
  return {
    tableLayout: "fixed",
    width: "100%",
    "& .MuiTableCell-head": {
      fontSize: head,
      fontWeight: 600,
      lineHeight: 1.25,
      py: 0.5,
      px: 0.75,
      letterSpacing: 0.01,
      color: theme.palette.text.secondary,
      borderBottomColor: theme.palette.divider,
    },
    "& .MuiTableCell-body": {
      fontSize: body,
      lineHeight: 1.35,
      py: 0.5,
      px: 0.75,
      verticalAlign: "top",
      borderBottomColor: theme.palette.divider,
    },
  };
}

function DistributionMessageCell({ text }) {
  const t = text || "";
  return (
    <Tooltip title={t.length > 80 ? t : ""} placement="top-start" enterDelay={400}>
      <Box
        component="span"
        sx={{
          display: "block",
          maxHeight: 72,
          overflowY: "auto",
          wordBreak: "break-word",
          pr: 0.25,
          scrollbarWidth: "thin",
        }}
      >
        {t || "—"}
      </Box>
    </Tooltip>
  );
}

function Tables() {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;
  const { pick } = useDisenoPagina("cargas");
  const [domainsStatus, setDomainsStatus] = useState("idle");
  const [domainsError, setDomainsError] = useState("");
  const [domainOptions, setDomainOptions] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [distMes, setDistMes] = useState(() => new Date().getMonth() + 1);
  const [distAnio, setDistAnio] = useState(() => new Date().getFullYear());
  const [distForce, setDistForce] = useState(true);
  const [distributeStatus, setDistributeStatus] = useState("idle");
  const [distributeError, setDistributeError] = useState("");
  const [distributeResult, setDistributeResult] = useState(null);

  const [dataLoadRutas, setDataLoadRutas] = useState([]);
  const [selectedRuta, setSelectedRuta] = useState(null);
  const [rutasDialogOpen, setRutasDialogOpen] = useState(false);
  const [runStatus, setRunStatus] = useState("idle");
  const [runError, setRunError] = useState("");
  const [lastRun, setLastRun] = useState(null);

  const loadDistributionDomains = useCallback(async () => {
    setDomainsStatus("loading");
    setDomainsError("");
    try {
      const data = await getDistributionDomains();
      setDomainOptions(data);
      setDomainsStatus("success");
    } catch (e) {
      setDomainsError(
        userFacingHttpMessage(e, {
          fallback: pick("distribution.error.domains", "No se pudo cargar la lista de dominios."),
          unauthorized: pick(
            "distribution.error.domains_unauthorized",
            "Debe iniciar sesión para ver los dominios de distribución."
          ),
        })
      );
      setDomainOptions([]);
      setDomainsStatus("error");
    }
  }, [pick]);

  const refreshDataLoadRutas = useCallback(async () => {
    try {
      const list = await getDataLoadRutas();
      setDataLoadRutas(list);
    } catch {
      setDataLoadRutas([]);
    }
  }, []);

  useEffect(() => {
    loadDistributionDomains();
  }, [loadDistributionDomains]);

  useEffect(() => {
    refreshDataLoadRutas();
  }, [refreshDataLoadRutas]);

  useEffect(() => {
    if (selectedRuta && !dataLoadRutas.some((r) => r.id === selectedRuta.id)) {
      setSelectedRuta(null);
    }
  }, [dataLoadRutas, selectedRuta]);

  const handleDistribuir = async () => {
    if (!selectedDomain?.domain) return;
    const msg = pick(
      "distribution.confirm.run",
      "¿Ejecutar distribución a público para el dominio seleccionado? Puede tardar varios minutos."
    );
    if (!window.confirm(msg)) return;
    setDistributeStatus("loading");
    setDistributeError("");
    setDistributeResult(null);
    try {
      const res = await postDistribucionPublic({
        mes: Number(distMes),
        anio: Number(distAnio),
        force: distForce,
        domain: selectedDomain.domain,
      });
      setDistributeResult(res);
      setDistributeStatus("success");
    } catch (e) {
      setDistributeError(
        userFacingHttpMessage(e, {
          fallback: pick("distribution.error.run", "No se pudo completar la distribución."),
        })
      );
      setDistributeResult(null);
      setDistributeStatus("error");
    }
  };

  const handleEjecutarCarga = async () => {
    if (!selectedRuta?.id) return;
    const msg = pick(
      "dataload.confirm.run",
      "¿Ejecutar la carga de archivos para la ruta seleccionada? Puede tardar varios minutos."
    );
    if (!window.confirm(msg)) return;
    setRunStatus("loading");
    setRunError("");
    try {
      const res = await postDataLoadRun(selectedRuta.id);
      setLastRun(res);
    } catch (e) {
      setRunError(
        userFacingHttpMessage(e, {
          fallback: pick("dataload.error.run", "No se pudo ejecutar la carga."),
        })
      );
      setLastRun(null);
    } finally {
      setRunStatus("idle");
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            {domainsStatus === "loading" ? <LinearProgress /> : null}
            {domainsStatus === "error" ? (
              <MDBox mb={2}>
                <MDAlert color="error" dismissible>
                  <MDTypography variant="body2" color="white">
                    {domainsError}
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
                flexWrap="wrap"
                justifyContent="space-between"
                alignItems="center"
                gap={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  {pick("page.hero_title", "Tablas de carga")}
                </MDTypography>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Button
                    variant="outlined"
                    startIcon={<AltRouteRounded />}
                    onClick={() => setRutasDialogOpen(true)}
                    sx={heroOutlinedSx}
                  >
                    {pick("dataload.btn.rutas", "Rutas de carga")}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PlayArrowRounded />}
                    onClick={handleEjecutarCarga}
                    disabled={!selectedRuta?.id || runStatus === "loading"}
                    sx={heroOutlinedSx}
                  >
                    {runStatus === "loading"
                      ? pick("dataload.btn.ejecutando", "Ejecutando…")
                      : pick("dataload.btn.ejecutar", "Ejecutar carga")}
                  </Button>
                </Stack>
              </MDBox>

              <MDBox p={3}>
                <MDTypography variant="body2" color="text" mb={2}>
                  {pick(
                    "page.intro",
                    "Elija un dominio de distribución, periodo y ejecute «Distribuir». Para cargas por ruta use «Ejecutar carga»."
                  )}
                </MDTypography>

                <MDBox mb={2} sx={{ maxWidth: 520 }}>
                  <MDTypography
                    component="label"
                    variant="button"
                    fontWeight="medium"
                    color="text"
                    htmlFor="cargas-ruta-ejecutar"
                    sx={{ display: "block", mb: 0.75 }}
                  >
                    {pick("dataload.field.ruta_ejecutar", "Ruta para ejecutar la carga")}
                  </MDTypography>
                  <Autocomplete
                    id="cargas-ruta-ejecutar"
                    options={dataLoadRutas}
                    getOptionLabel={(o) => {
                      if (o?.id == null) return "";
                      const carpeta = (o.sourceFolderRequested || "").trim();
                      const visible =
                        carpeta ||
                        pick("dataload.select.sin_carpeta", "Sin carpeta definida");
                      return `${o.id} — ${visible}`;
                    }}
                    value={selectedRuta}
                    onChange={(_, v) => setSelectedRuta(v)}
                    renderInput={(params) => (
                      <TextField {...params} size="small" placeholder={pick("dataload.placeholder.ruta", "Elegir ruta…")} />
                    )}
                  />
                </MDBox>

                <Box
                  sx={(theme) => ({
                    ...dataSurfaceSx(darkMode)(theme),
                    mt: 1,
                    p: 2,
                    minWidth: 0,
                    position: "relative",
                  })}
                >
                  <Backdrop
                    open={distributeStatus === "loading"}
                    sx={{
                      position: "absolute",
                      zIndex: 10,
                      borderRadius: "inherit",
                      backgroundColor: "rgba(0,0,0,0.55)",
                    }}
                  >
                    <Stack alignItems="center" spacing={2}>
                      <CircularProgress color="inherit" sx={{ color: "common.white" }} />
                      <MDTypography variant="button" color="white">
                        {pick("distribution.loading", "Ejecutando distribución…")}
                      </MDTypography>
                    </Stack>
                  </Backdrop>

                  <MDTypography variant="subtitle2" fontWeight="medium" mb={1}>
                    {pick("distribution.section.title", "Distribución a público")}
                  </MDTypography>

                  <Stack direction="row" flexWrap="wrap" gap={2} alignItems="flex-start" mb={2}>
                    <Autocomplete
                      options={domainOptions}
                      filterOptions={filterDomains}
                      getOptionLabel={(o) =>
                        o?.domain ? (o.label && o.label !== o.domain ? `${o.domain} — ${o.label}` : o.domain) : ""
                      }
                      isOptionEqualToValue={(a, b) =>
                        Boolean(a?.domain && b?.domain && a.domain === b.domain)
                      }
                      value={selectedDomain}
                      onChange={(_, v) => setSelectedDomain(v)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={pick("distribution.field.domain", "Dominio")}
                          size="small"
                          sx={{ minWidth: 260 }}
                        />
                      )}
                      sx={{ flex: "1 1 260px", maxWidth: 400 }}
                    />
                    <TextField
                      label={pick("distribution.field.mes", "Mes")}
                      type="number"
                      size="small"
                      value={distMes}
                      onChange={(e) => setDistMes(Number(e.target.value))}
                      inputProps={{ min: 0, max: 12 }}
                      sx={{ width: 100 }}
                    />
                    <TextField
                      label={pick("distribution.field.anio", "Año")}
                      type="number"
                      size="small"
                      value={distAnio}
                      onChange={(e) => setDistAnio(Number(e.target.value))}
                      inputProps={{ min: 0, max: 2100 }}
                      sx={{ width: 120 }}
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={distForce}
                          onChange={(e) => setDistForce(e.target.checked)}
                          size="small"
                        />
                      }
                      label={pick("distribution.field.force", "Forzar reproceso")}
                    />
                    <MDButton
                      variant="gradient"
                      color="info"
                      startIcon={<PublishedWithChangesRounded />}
                      disabled={!selectedDomain?.domain || distributeStatus === "loading"}
                      onClick={handleDistribuir}
                      sx={{ alignSelf: "center", textTransform: "none", fontWeight: 600 }}
                    >
                      {pick("distribution.btn.run", "Distribuir")}
                    </MDButton>
                  </Stack>

                  {domainsStatus === "success" && domainOptions.length === 0 ? (
                    <MDTypography variant="body2" color="text" mb={2}>
                      {pick("distribution.empty.no_domains", "No hay dominios disponibles.")}
                    </MDTypography>
                  ) : null}

                  {distributeStatus === "error" ? (
                    <MDBox mb={2}>
                      <MDAlert color="error" dismissible>
                        <MDTypography variant="body2" color="white">
                          {distributeError}
                        </MDTypography>
                      </MDAlert>
                    </MDBox>
                  ) : null}

                  {distributeStatus === "success" && distributeResult ? (
                    <>
                      <MDBox display="flex" flexWrap="wrap" gap={1} alignItems="center" mb={1}>
                        <MDTypography variant="caption" color="text">
                          {formatRunTimestamp(distributeResult.processedAtUtc)}
                        </MDTypography>
                        {distributeResult.domainsProcessed.map((d) => (
                          <Chip key={d} size="small" label={d} variant="outlined" color="info" />
                        ))}
                      </MDBox>
                      <MDTypography variant="caption" color="text" display="block" mb={2}>
                        {pick(
                          "distribution.result.resumen",
                          "Cargas: {tl} · Procesadas: {pr} · Omitidas: {sk} · Errores: {er} · Filas públicas: {pub} · Tablas: {tb}"
                        )
                          .replace("{tl}", String(distributeResult.totalLoads))
                          .replace("{pr}", String(distributeResult.processed))
                          .replace("{sk}", String(distributeResult.skipped))
                          .replace("{er}", String(distributeResult.errors))
                          .replace("{pub}", String(distributeResult.publicRows))
                          .replace("{tb}", String(distributeResult.tablesTouched))}
                      </MDTypography>

                      {distributeResult.items.length > 0 ? (
                        <>
                          <MDTypography variant="caption" fontWeight="bold" display="block" mb={0.75} color="text">
                            {pick("distribution.result.por_carga", "Detalle por carga")}
                          </MDTypography>
                          <TableContainer sx={{ mb: 3, width: "100%", maxWidth: "100%" }}>
                            <Table size="small" sx={(theme) => distributionResultTableSx(theme)}>
                              <TableHead>
                                <TableRow>
                                  <TableCell sx={{ width: "11%" }}>
                                    {pick("distribution.col.archivo", "Archivo")}
                                  </TableCell>
                                  <TableCell sx={{ width: "14%" }}>
                                    {pick("distribution.col.domain", "Dominio")}
                                  </TableCell>
                                  <TableCell sx={{ width: "14%" }}>
                                    {pick("distribution.col.tx", "Transacción")}
                                  </TableCell>
                                  <TableCell sx={{ width: "11%" }}>
                                    {pick("distribution.col.estado", "Estado")}
                                  </TableCell>
                                  <TableCell sx={{ width: "40%" }}>
                                    {pick("distribution.col.mensaje", "Mensaje")}
                                  </TableCell>
                                  <TableCell align="right" sx={{ width: "10%" }}>
                                    {pick("distribution.col.public_rows", "Público")}
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {distributeResult.items.map((row, i) => {
                                  const chip = distributionStatusChipProps(row.status);
                                  return (
                                    <TableRow key={`${row.domain}-${row.fileName}-${row.transaction}-${i}`}>
                                      <TableCell sx={{ wordBreak: "break-all" }}>{row.fileName}</TableCell>
                                      <TableCell sx={{ wordBreak: "break-word" }}>{row.domain}</TableCell>
                                      <TableCell sx={{ wordBreak: "break-word" }}>{row.transaction}</TableCell>
                                      <TableCell>
                                        <Chip
                                          size="small"
                                          label={row.status || "—"}
                                          variant="outlined"
                                          color={chip.color}
                                          sx={(theme) => ({
                                            height: 22,
                                            maxWidth: "100%",
                                            "& .MuiChip-label": {
                                              fontSize: theme.typography.pxToRem(10),
                                              px: 0.65,
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                            },
                                          })}
                                        />
                                      </TableCell>
                                      <TableCell sx={{ minWidth: 0 }}>
                                        <DistributionMessageCell text={row.message} />
                                      </TableCell>
                                      <TableCell align="right">{row.publicRows}</TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </>
                      ) : null}

                      {distributeResult.tableDetails.length > 0 ? (
                        <>
                          <MDTypography variant="caption" fontWeight="bold" display="block" mb={0.75} color="text">
                            {pick("distribution.result.tablas", "Tablas afectadas")}
                          </MDTypography>
                          <TableContainer sx={{ width: "100%", maxWidth: "100%" }}>
                            <Table size="small" sx={(theme) => distributionResultTableSx(theme)}>
                              <TableHead>
                                <TableRow>
                                  <TableCell sx={{ width: "14%" }}>
                                    {pick("distribution.col.domain", "Dominio")}
                                  </TableCell>
                                  <TableCell sx={{ width: "18%" }}>
                                    {pick("distribution.col.tabla", "Tabla")}
                                  </TableCell>
                                  <TableCell sx={{ width: "11%" }}>
                                    {pick("distribution.col.estado", "Estado")}
                                  </TableCell>
                                  <TableCell align="right" sx={{ width: "10%" }}>
                                    {pick("distribution.col.source_loads", "Cargas origen")}
                                  </TableCell>
                                  <TableCell align="right" sx={{ width: "10%" }}>
                                    {pick("distribution.col.result_count", "Resultado")}
                                  </TableCell>
                                  <TableCell sx={{ width: "37%" }}>
                                    {pick("distribution.col.mensaje", "Mensaje")}
                                  </TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {distributeResult.tableDetails.map((row, i) => {
                                  const chip = distributionStatusChipProps(row.status);
                                  return (
                                    <TableRow key={`${row.domain}-${row.tableName}-${i}`}>
                                      <TableCell sx={{ wordBreak: "break-word" }}>{row.domain}</TableCell>
                                      <TableCell sx={{ wordBreak: "break-word" }}>{row.tableName}</TableCell>
                                      <TableCell>
                                        <Chip
                                          size="small"
                                          label={row.status || "—"}
                                          variant="outlined"
                                          color={chip.color}
                                          sx={(theme) => ({
                                            height: 22,
                                            maxWidth: "100%",
                                            "& .MuiChip-label": {
                                              fontSize: theme.typography.pxToRem(10),
                                              px: 0.65,
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                            },
                                          })}
                                        />
                                      </TableCell>
                                      <TableCell align="right">{row.sourceLoads}</TableCell>
                                      <TableCell align="right">{row.resultCount}</TableCell>
                                      <TableCell sx={{ minWidth: 0 }}>
                                        <DistributionMessageCell text={row.message} />
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </>
                      ) : null}

                      {distributeResult.items.length === 0 &&
                      distributeResult.tableDetails.length === 0 ? (
                        <MDTypography variant="body2" color="text">
                          {pick("distribution.empty.no_grid", "La distribución finalizó sin filas de detalle.")}
                        </MDTypography>
                      ) : null}
                    </>
                  ) : null}
                </Box>

                <MDTypography variant="subtitle2" fontWeight="medium" mt={3} mb={1}>
                  {pick("dataload.section.ultima_ejecucion", "Última ejecución de carga")}
                </MDTypography>
                {runError ? (
                  <MDBox mb={2}>
                    <MDAlert color="error" dismissible={false}>
                      {runError}
                    </MDAlert>
                  </MDBox>
                ) : null}
                <Box
                  sx={(theme) => ({
                    ...dataSurfaceSx(darkMode)(theme),
                    p: 2,
                    minWidth: 0,
                  })}
                >
                  {!lastRun ? (
                    <MDTypography variant="body2" color="text">
                      {pick("dataload.empty.sin_ejecucion", "Aún no se ha ejecutado una carga en esta sesión.")}
                    </MDTypography>
                  ) : (
                    <>
                      <MDBox display="flex" flexWrap="wrap" gap={1} alignItems="center" mb={2}>
                        <Chip
                          size="small"
                          label={lastRun.success ? pick("dataload.run.ok", "Correcto") : pick("dataload.run.error", "Con errores")}
                          color={lastRun.success ? "success" : "error"}
                          variant="outlined"
                        />
                        <MDTypography variant="caption" color="text">
                          {formatRunTimestamp(lastRun.processedAtUtc)}
                        </MDTypography>
                      </MDBox>
                      <MDTypography variant="body2" mb={2}>
                        {lastRun.message}
                      </MDTypography>
                      <MDTypography variant="caption" color="text" display="block" mb={0.5}>
                        {pick("dataload.run.resumen", "Archivos: {fp} · Correctos: {ok} · Errores: {err} · Staging: {st} · Público: {pub}")
                          .replace("{fp}", String(lastRun.filesProcessed))
                          .replace("{ok}", String(lastRun.successCount))
                          .replace("{err}", String(lastRun.errorCount))
                          .replace("{st}", String(lastRun.stagingRows))
                          .replace("{pub}", String(lastRun.publicRows))}
                      </MDTypography>

                      {lastRun.files.length > 0 ? (
                        <>
                          <MDTypography variant="button" fontWeight="medium" display="block" mt={2} mb={1}>
                            {pick("dataload.run.por_archivo", "Por archivo")}
                          </MDTypography>
                          <TableContainer>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>{pick("dataload.file.archivo", "Archivo")}</TableCell>
                                  <TableCell>{pick("dataload.file.transaccion", "Transacción")}</TableCell>
                                  <TableCell>{pick("dataload.file.estado", "Estado")}</TableCell>
                                  <TableCell>{pick("dataload.file.mensaje", "Mensaje")}</TableCell>
                                  <TableCell align="right">{pick("dataload.file.staging", "Staging")}</TableCell>
                                  <TableCell align="right">{pick("dataload.file.publico", "Público")}</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {lastRun.files.map((f, i) => (
                                  <TableRow key={`${f.fileName}-${i}`}>
                                    <TableCell sx={{ wordBreak: "break-all" }}>{f.fileName}</TableCell>
                                    <TableCell>{f.transaction}</TableCell>
                                    <TableCell>
                                      <Chip
                                        size="small"
                                        label={f.success ? pick("dataload.value.ok", "OK") : pick("dataload.value.fail", "Fallo")}
                                        color={f.success ? "success" : "error"}
                                        variant="outlined"
                                      />
                                    </TableCell>
                                    <TableCell sx={{ wordBreak: "break-word", maxWidth: 280 }}>{f.message}</TableCell>
                                    <TableCell align="right">{f.stagingRows}</TableCell>
                                    <TableCell align="right">{f.publicRows}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </>
                      ) : null}

                      {lastRun.byTransaction.length > 0 ? (
                        <>
                          <MDTypography variant="button" fontWeight="medium" display="block" mt={2} mb={1}>
                            {pick("dataload.run.por_transaccion", "Por transacción")}
                          </MDTypography>
                          <TableContainer>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>{pick("dataload.tx.transaccion", "Transacción")}</TableCell>
                                  <TableCell align="right">{pick("dataload.tx.archivos", "Archivos")}</TableCell>
                                  <TableCell align="right">{pick("dataload.tx.ok", "Correctos")}</TableCell>
                                  <TableCell align="right">{pick("dataload.tx.err", "Errores")}</TableCell>
                                  <TableCell>{pick("dataload.tx.estado", "Estado")}</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {lastRun.byTransaction.map((t) => (
                                  <TableRow key={t.transaction}>
                                    <TableCell>{t.transaction}</TableCell>
                                    <TableCell align="right">{t.fileCount}</TableCell>
                                    <TableCell align="right">{t.successCount}</TableCell>
                                    <TableCell align="right">{t.errorCount}</TableCell>
                                    <TableCell>
                                      <Chip
                                        size="small"
                                        label={t.success ? pick("dataload.value.ok", "OK") : pick("dataload.value.fail", "Fallo")}
                                        color={t.success ? "success" : "warning"}
                                        variant="outlined"
                                      />
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </>
                      ) : null}
                    </>
                  )}
                </Box>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>

      <DataLoadRutasDialog
        open={rutasDialogOpen}
        onClose={() => setRutasDialogOpen(false)}
        pick={pick}
        onRutasChanged={refreshDataLoadRutas}
      />
      <Footer />
    </DashboardLayout>
  );
}

export default Tables;
