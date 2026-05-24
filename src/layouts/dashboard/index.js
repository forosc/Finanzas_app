/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import LinearProgress from "@mui/material/LinearProgress";
import TableView from "@mui/icons-material/TableView";
import Hub from "@mui/icons-material/Hub";
import Analytics from "@mui/icons-material/Analytics";
import ReportProblem from "@mui/icons-material/ReportProblem";
import TableChart from "@mui/icons-material/TableChart";
import Troubleshoot from "@mui/icons-material/Troubleshoot";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDAlert from "components/MDAlert";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import { getCargasTables } from "services/cargasService";
import { getLoadConfigurationDiagnostics } from "services/diagnosticoService";
import { getOperationsReport } from "services/reportsService";
import { useDisenoPagina } from "hooks/useDisenoPagina";
import { interpolateDisenoTemplate } from "utils/disenoPick";

function KpiCard({ title, value, caption, icon, iconBg, iconColor }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        borderRadius: 2,
        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
      }}
    >
      <CardContent sx={{ py: 2, px: 2, "&:last-child": { pb: 2 } }}>
        <MDBox display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          <MDBox flex={1} minWidth={0}>
            <MDTypography variant="button" color="text" fontWeight="medium" display="block" mb={0.5}>
              {title}
            </MDTypography>
            <MDTypography variant="h4" fontWeight="bold" color="dark" mb={0.5}>
              {value}
            </MDTypography>
            <MDTypography variant="caption" color="text">
              {caption}
            </MDTypography>
          </MDBox>
          <MDBox
            width={52}
            height={52}
            borderRadius="12px"
            display="flex"
            alignItems="center"
            justifyContent="center"
            flexShrink={0}
            sx={{ bgcolor: iconBg }}
          >
            <MDBox sx={{ color: iconColor, display: "flex", "& .MuiSvgIcon-root": { fontSize: 30 } }}>{icon}</MDBox>
          </MDBox>
        </MDBox>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { pick } = useDisenoPagina("dashboard");
  const [loadState, setLoadState] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [tables, setTables] = useState([]);
  const [diagnostics, setDiagnostics] = useState(null);
  const [operationsReport, setOperationsReport] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadState("loading");
      setLoadError("");
      const results = await Promise.allSettled([
        getCargasTables(),
        getLoadConfigurationDiagnostics(),
        getOperationsReport(),
      ]);
      if (cancelled) return;

      const [tRes, dRes, rRes] = results;
      if (tRes.status === "fulfilled") setTables(tRes.value);
      else setTables([]);
      if (dRes.status === "fulfilled") setDiagnostics(dRes.value);
      else setDiagnostics(null);
      if (rRes.status === "fulfilled") setOperationsReport(rRes.value);
      else setOperationsReport(null);

      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length === results.length) {
        setLoadError(
          pick(
            "alert.error_all",
            "No se pudo conectar con el servidor. Compruebe que el servicio esté disponible e inténtelo de nuevo."
          )
        );
        setLoadState("error");
      } else if (failed.length > 0) {
        setLoadError(
          pick(
            "alert.error_partial",
            "Algunos datos no se cargaron. Si continúa, inicie sesión o contacte al administrador."
          )
        );
        setLoadState("partial");
      } else {
        setLoadState("success");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const summary = useMemo(() => {
    const totalRows = tables.reduce((acc, item) => acc + (item.rowCount ?? 0), 0);
    const activeTransactions =
      diagnostics?.activeTransactionCodes?.length ??
      diagnostics?.ActiveTransactionCodes?.length ??
      0;
    const totalEvents = operationsReport?.totalEvents ?? operationsReport?.TotalEvents ?? 0;
    const totalErrors = operationsReport?.totalErrors ?? operationsReport?.TotalErrors ?? 0;

    return {
      totalRows,
      activeTransactions,
      totalEvents,
      totalErrors,
    };
  }, [tables, diagnostics, operationsReport]);

  const dash = (v) => (loadState === "loading" ? "—" : v);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        {loadState === "loading" ? <LinearProgress sx={{ mb: 2 }} /> : null}
        {(loadState === "error" || loadState === "partial") && loadError ? (
          <MDBox mb={2}>
            <MDAlert color={loadState === "error" ? "error" : "warning"} dismissible>
              <MDTypography variant="body2" color="white">
                {loadError}
              </MDTypography>
            </MDAlert>
          </MDBox>
        ) : null}

        <MDTypography variant="h4" fontWeight="bold" color="dark" mb={0.5}>
          {pick("page.title", "Dashboard")}
        </MDTypography>
        <MDTypography variant="body2" color="text" mb={3}>
          {pick(
            "page.intro",
            "Resumen operativo del inventario y las cargas. Use los accesos rápidos para ir a las secciones principales."
          )}
        </MDTypography>

        <Grid container spacing={2} mb={3}>
          <Grid item xs={12}>
            <MDTypography variant="subtitle1" fontWeight="bold" color="dark" mb={1}>
              {pick("section.quicklinks_title", "Accesos rápidos")}
            </MDTypography>
            <MDBox display="flex" flexWrap="wrap" gap={1}>
              <MDButton
                component={Link}
                to="/tables"
                variant="gradient"
                color="info"
                size="small"
                startIcon={<TableChart sx={{ fontSize: 20 }} />}
              >
                {pick("link.cargas", "Cargas")}
              </MDButton>
              <MDButton
                component={Link}
                to="/diagnostico-carga"
                variant="gradient"
                color="info"
                size="small"
                startIcon={<Troubleshoot sx={{ fontSize: 20 }} />}
              >
                {pick("link.diagnostico", "Diagnóstico carga")}
              </MDButton>
            </MDBox>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title={pick("kpi.rows.title", "Registros carga")}
              value={dash(summary.totalRows)}
              caption={interpolateDisenoTemplate(
                pick("kpi.rows.caption", "{count} tablas activas"),
                { count: tables.length }
              )}
              icon={<TableView />}
              iconBg="rgba(25, 118, 210, 0.12)"
              iconColor="info.main"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title={pick("kpi.sap.title", "Transacciones SAP")}
              value={dash(summary.activeTransactions)}
              caption={pick("kpi.sap.caption", "Configuración de carga")}
              icon={<Hub />}
              iconBg="rgba(123, 128, 154, 0.2)"
              iconColor="secondary.main"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title={pick("kpi.events.title", "Eventos operativos")}
              value={dash(summary.totalEvents)}
              caption={pick("kpi.events.caption", "Actividad reciente")}
              icon={<Analytics />}
              iconBg="rgba(76, 175, 80, 0.15)"
              iconColor="success.main"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title={pick("kpi.errors.title", "Errores operativos")}
              value={dash(summary.totalErrors)}
              caption={pick("kpi.errors.caption", "Incidencias registradas")}
              icon={<ReportProblem />}
              iconBg="rgba(244, 67, 54, 0.12)"
              iconColor="error.main"
            />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
