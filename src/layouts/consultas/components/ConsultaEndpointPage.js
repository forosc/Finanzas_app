import { useMemo, useState } from "react";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import LinearProgress from "@mui/material/LinearProgress";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDAlert from "components/MDAlert";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";
import { dataSurfaceSx } from "utils/dataSurfaceSx";
import { useMaterialUIController } from "context";

const chartPalette = [
  "#1e88e5",
  "#43a047",
  "#fb8c00",
  "#8e24aa",
  "#e53935",
  "#3949ab",
  "#00897b",
  "#f4511e",
  "#6d4c41",
  "#546e7a",
];

/** @param {string} key */
function normKey(key) {
  return key.toLowerCase().replace(/[_\s-]/g, "");
}

/** @param {Record<string, unknown>[]} rows */
function buildRentaChart(rows) {
  if (!rows.length) return null;
  const first = rows[0];
  const keys = Object.keys(first);
  const byNorm = Object.fromEntries(keys.map((k) => [normKey(k), k]));

  const keyPeriodo = byNorm.idperiodo;
  const keyClasif4 = byNorm.clasif4;
  const keyRenta = byNorm.renta;

  if (!keyPeriodo || !keyClasif4 || !keyRenta) return null;

  const periodSet = new Set();
  const classSet = new Set();
  const sumMap = new Map();

  rows.forEach((row) => {
    const periodo = row[keyPeriodo] == null ? "" : String(row[keyPeriodo]).trim();
    const clasif4 = row[keyClasif4] == null ? "(sin clasif4)" : String(row[keyClasif4]).trim() || "(sin clasif4)";
    const rentaNum = Number(row[keyRenta]);
    if (!periodo || !Number.isFinite(rentaNum)) return;

    periodSet.add(periodo);
    classSet.add(clasif4);
    const aggKey = `${periodo}::${clasif4}`;
    sumMap.set(aggKey, (sumMap.get(aggKey) ?? 0) + rentaNum);
  });

  const labels = Array.from(periodSet).sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
    return a.localeCompare(b);
  });
  const classes = Array.from(classSet).sort((a, b) => a.localeCompare(b));

  const datasets = classes.map((clasif4, index) => ({
    label: clasif4,
    backgroundColor: chartPalette[index % chartPalette.length],
    data: labels.map((periodo) => {
      const v = sumMap.get(`${periodo}::${clasif4}`);
      return Number.isFinite(v) ? Number(v) : 0;
    }),
  }));

  return {
    labels,
    datasets,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: true, position: "bottom" },
      },
      scales: {
        x: { stacked: true, title: { display: true, text: "idperiodo" } },
        y: { stacked: true, title: { display: true, text: "Suma renta" } },
      },
    },
  };
}

/**
 * @param {{
 * title: string;
 * endpointPath: string;
 * description: string;
 * fields: { name: string; label: string; type: "text" | "number"; placeholder?: string }[];
 * fetcher: (params: Record<string, unknown>) => Promise<{
 *   rows: Record<string, unknown>[];
 *   pagination: { page: number; pageSize: number; totalCount: number; totalPages: number };
 * }>;
 * }} props
 */
function ConsultaEndpointPage({ title, endpointPath, description, fields, fetcher }) {
  const [controller] = useMaterialUIController();
  const { darkMode } = controller;

  const [form, setForm] = useState({});
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const [rows, setRows] = useState([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 25, totalCount: 0, totalPages: 0 });

  const columns = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0]);
  }, [rows]);

  const rentaChart = useMemo(() => buildRentaChart(rows), [rows]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const params = useMemo(() => {
    const out = {};
    fields.forEach((field) => {
      const raw = form[field.name];
      if (raw == null || raw === "") return;
      if (field.type === "number") {
        const n = Number(raw);
        if (!Number.isFinite(n)) return;
        out[field.name] = n;
        return;
      }
      const txt = String(raw).trim();
      if (!txt) return;
      out[field.name] = txt;
    });
    return out;
  }, [fields, form]);

  const fetchPage = async (pageToLoad) => {
    setState("loading");
    setError("");
    try {
      const data = await fetcher({ ...params, page: pageToLoad });
      setRows(data.rows);
      setPagination(data.pagination);
      setPageIndex(pageToLoad - 1);
      setState("success");
    } catch (e) {
      setRows([]);
      setPagination({ page: pageToLoad, pageSize, totalCount: 0, totalPages: 0 });
      setError(
        userFacingHttpMessage(e, {
          fallback: "No se pudo consultar la informacion para este endpoint.",
          unauthorized: "Debe iniciar sesion para consultar datos.",
        })
      );
      setState("error");
    }
  };

  const onBuscar = () => {
    setPageIndex(0);
    fetchPage(1);
  };

  const handlePageChange = (_, newPageIndex) => {
    fetchPage(newPageIndex + 1);
  };

  const handleRowsPerPageChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setPageIndex(0);
    fetchPage(1);
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={2.5}
                px={2}
                variant="gradient"
                bgColor="dark"
                borderRadius="lg"
                coloredShadow="dark"
              >
                <MDTypography variant="h5" color="white" fontWeight="medium">
                  {title}
                </MDTypography>
                <MDTypography variant="body2" color="white" opacity={0.85}>
                  {description}
                </MDTypography>
                <MDBox mt={1}>
                  <Chip size="small" label={endpointPath} color="info" variant="outlined" />
                </MDBox>
              </MDBox>

              <MDBox p={3}>
                {state === "loading" ? <LinearProgress sx={{ mb: 2 }} /> : null}
                {state === "error" && error ? (
                  <MDBox mb={2}>
                    <MDAlert color="error" dismissible>
                      <MDTypography variant="body2" color="white">
                        {error}
                      </MDTypography>
                    </MDAlert>
                  </MDBox>
                ) : null}

                <MDBox sx={dataSurfaceSx(darkMode)} p={2} mb={2}>
                  <Grid container spacing={2} alignItems="flex-end">
                    {fields.map((field) => (
                      <Grid item xs={12} md={4} key={field.name}>
                        <MDTypography component="label" htmlFor={`field-${field.name}`} variant="button" fontWeight="medium">
                          {field.label}
                        </MDTypography>
                        <TextField
                          id={`field-${field.name}`}
                          type={field.type}
                          fullWidth
                          margin="dense"
                          placeholder={field.placeholder ?? ""}
                          value={form[field.name] ?? ""}
                          onChange={(e) => setField(field.name, e.target.value)}
                        />
                      </Grid>
                    ))}
                    <Grid item xs={12} md={3}>
                      <MDButton variant="gradient" color="info" onClick={onBuscar} disabled={state === "loading"}>
                        {state === "loading" ? "Consultando..." : "Consultar"}
                      </MDButton>
                    </Grid>
                  </Grid>
                </MDBox>

                <MDBox sx={dataSurfaceSx(darkMode)} p={1.5}>
                  <MDBox px={0.5} pb={1} display="flex" justifyContent="space-between" alignItems="center">
                    <MDTypography variant="button" color="text">
                      Total: {pagination.totalCount} | Página {pageIndex + 1} de {Math.max(1, pagination.totalPages)}
                    </MDTypography>
                  </MDBox>
                  {rentaChart ? (
                    <MDBox mb={2} p={1}>
                      <MDTypography variant="button" color="text" display="block" mb={1}>
                        Grafico: idperiodo (eje X) / clasif4 (leyenda) / suma renta
                      </MDTypography>
                      <MDBox sx={{ height: 360 }}>
                        <Bar data={{ labels: rentaChart.labels, datasets: rentaChart.datasets }} options={rentaChart.options} />
                      </MDBox>
                    </MDBox>
                  ) : null}
                  <TableContainer sx={{ maxHeight: 560 }}>
                    <Table stickyHeader size="small">
                      <TableHead>
                        <TableRow>
                          {columns.map((col) => (
                            <TableCell key={col} sx={{ whiteSpace: "nowrap" }}>
                              {col}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {rows.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={Math.max(columns.length, 1)}>
                              No hay resultados para los filtros aplicados.
                            </TableCell>
                          </TableRow>
                        ) : (
                          rows.map((row, idx) => (
                            <TableRow key={idx} hover>
                              {columns.map((col) => {
                                const value = row[col];
                                return (
                                  <TableCell key={`${idx}-${col}`}>
                                    {value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value)}
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <TablePagination
                    component="div"
                    count={pagination.totalCount}
                    page={pageIndex}
                    onPageChange={handlePageChange}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    labelRowsPerPage="Filas:"
                    disabled={state === "loading"}
                  />
                </MDBox>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default ConsultaEndpointPage;
