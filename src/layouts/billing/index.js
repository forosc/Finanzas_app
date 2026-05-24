/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
*/

import { useCallback, useEffect, useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Button from "@mui/material/Button";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

import { getCargasDataPage, getCargasTables } from "services/cargasService";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { interpolateDisenoTemplate } from "utils/disenoPick";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { useMaterialUIController } from "context";

const DISENO_PAGE_KEY = "historial";

const DEFAULT_PAGE_TITLE = "Historial — documentos cargados";
const DEFAULT_PAGE_INTRO =
  "Aquí se listan los documentos y archivos cargados al sistema, en orden reciente. Use «Actualizar» para refrescar la vista.";

function pickCleanFileLoadsTableKey(tables) {
  if (!Array.isArray(tables)) return "";
  const lower = (s) => String(s || "").toLowerCase();
  const hit = tables.find((t) => {
    const k = lower(t.key);
    return k === "clean-file-loads" || k.includes("cleanfileload") || k.includes("clean-file");
  });
  return hit?.key ? String(hit.key) : "";
}

function collectKeys(rows) {
  const keys = new Set();
  rows.forEach((row) => {
    if (row && typeof row === "object" && !Array.isArray(row)) {
      Object.keys(row).forEach((k) => keys.add(k));
    }
  });
  return Array.from(keys);
}

function cellPreview(value) {
  if (value == null) return "";
  if (typeof value === "object") return JSON.stringify(value).slice(0, 120);
  return String(value);
}

/** Prioriza columnas típicas de `CleanFileLoads` si existen. */
function orderColumns(keys) {
  const preferred = [
    "id",
    "Id",
    "fileName",
    "FileName",
    "detectedTransaction",
    "DetectedTransaction",
    "lineCount",
    "LineCount",
    "loadedAtUtc",
    "LoadedAtUtc",
    "sourcePath",
    "SourcePath",
  ];
  const rest = keys.filter((k) => !preferred.includes(k));
  const head = preferred.filter((k) => keys.includes(k));
  return [...head, ...rest];
}

function Billing() {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;
  const { pick } = useDisenoPagina(DISENO_PAGE_KEY);
  const [tableKey, setTableKey] = useState("");
  const [metaStatus, setMetaStatus] = useState("idle");
  const [metaError, setMetaError] = useState("");

  const [pageData, setPageData] = useState(null);
  const [pageStatus, setPageStatus] = useState("idle");
  const [pageError, setPageError] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(15);

  const resolveTable = useCallback(async () => {
    setMetaStatus("loading");
    setMetaError("");
    try {
      const tables = await getCargasTables();
      const key = pickCleanFileLoadsTableKey(tables) || "clean-file-loads";
      setTableKey(key);
      setMetaStatus("success");
    } catch (e) {
      setMetaError(
        userFacingHttpMessage(e, {
          fallback: "No se pudo preparar la vista del historial.",
          unauthorized: "Debe iniciar sesión para ver el historial de cargas.",
          notFound: "No hay datos disponibles para esta vista en este momento.",
        })
      );
      setTableKey("clean-file-loads");
      setMetaStatus("error");
    }
  }, []);

  useEffect(() => {
    resolveTable();
  }, [resolveTable]);

  const loadPage = useCallback(async () => {
    if (!tableKey) return;
    setPageStatus("loading");
    setPageError("");
    try {
      const mapped = await getCargasDataPage(tableKey, pageIndex + 1, pageSize, null);
      setPageData(mapped);
      setPageStatus("success");
    } catch (e) {
      setPageError(
        userFacingHttpMessage(e, {
          fallback: "No se pudo cargar el historial.",
          unauthorized: "Debe iniciar sesión para ver el historial de cargas.",
          notFound: "No hay datos disponibles para esta vista en este momento.",
        })
      );
      setPageData(null);
      setPageStatus("error");
    }
  }, [tableKey, pageIndex, pageSize]);

  useEffect(() => {
    if (metaStatus === "success" && tableKey) loadPage();
  }, [metaStatus, tableKey, loadPage]);

  const columns = useMemo(() => {
    if (!pageData?.data?.length) return [];
    return orderColumns(collectKeys(pageData.data));
  }, [pageData]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox mb={2} />
      <Card>
        <CardContent sx={{ py: 3, px: 3 }}>
          <MDBox display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={2} mb={2}>
            <div>
              <MDTypography variant="h5" fontWeight="medium" gutterBottom>
                {pick("page.title", DEFAULT_PAGE_TITLE)}
              </MDTypography>
              <MDTypography variant="body2" color="text" sx={{ whiteSpace: "pre-line" }}>
                {pick("page.intro", DEFAULT_PAGE_INTRO)}
              </MDTypography>
            </div>
            <Button variant="outlined" color="info" size="small" onClick={() => loadPage()} disabled={pageStatus === "loading"}>
              {pick("btn.actualizar", "Actualizar")}
            </Button>
          </MDBox>

          {metaStatus === "loading" || (pageStatus === "loading" && !pageData) ? (
            <LinearProgress sx={{ mb: 2 }} />
          ) : null}
          {metaError ? (
            <MDAlert color="warning" dismissible={false}>
              {metaError}
            </MDAlert>
          ) : null}
          {pageError ? (
            <MDBox mt={2}>
              <MDAlert color="error" dismissible={false}>
                {pageError}
              </MDAlert>
            </MDBox>
          ) : null}

          {pageStatus === "success" && pageData ? (
            <Box
              sx={(theme) => ({
                ...dataSurfaceSx(darkMode)(theme),
                mt: 2,
                p: 2,
                minWidth: 0,
              })}
            >
              <MDTypography variant="caption" color="text" display="block" mb={1}>
                {interpolateDisenoTemplate(
                  pick(
                    "table.summary_template",
                    "Total aproximado: {total} · Página {page} de {pages}"
                  ),
                  {
                    total: pageData.totalCount,
                    page: pageData.page,
                    pages: Math.max(1, Math.ceil(pageData.totalCount / pageData.pageSize) || 1),
                  }
                )}
              </MDTypography>
              <TableContainer sx={{ width: "100%", maxWidth: "100%", maxHeight: 560 }}>
                <Table size="small" stickyHeader sx={{ width: "100%", tableLayout: "fixed" }}>
                  <TableHead>
                    <TableRow>
                      {columns.map((col) => (
                        <TableCell key={col}>{col}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pageData.data.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={Math.max(columns.length, 1)}>
                          <MDTypography variant="body2" color="text">
                            {pick("table.empty", "No hay registros de carga en esta página.")}
                          </MDTypography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      pageData.data.map((row, idx) => (
                        <TableRow key={idx}>
                          {columns.map((col) => (
                            <TableCell key={col} sx={{ maxWidth: 240, wordBreak: "break-word" }}>
                              {cellPreview(row[col])}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                sx={{ width: "100%", maxWidth: "100%" }}
                component="div"
                rowsPerPageOptions={[10, 15, 25, 50]}
                count={pageData.totalCount}
                rowsPerPage={pageSize}
                page={pageIndex}
                onPageChange={(_, p) => setPageIndex(p)}
                onRowsPerPageChange={(e) => {
                  setPageSize(parseInt(e.target.value, 10));
                  setPageIndex(0);
                }}
                labelRowsPerPage={pick("table.label_rows", "Filas")}
              />
            </Box>
          ) : null}
        </CardContent>
      </Card>
      <MDBox mt={3} />
      <Footer />
    </DashboardLayout>
  );
}

export default Billing;
