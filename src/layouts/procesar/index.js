import { useMemo, useState } from "react";

import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import TextField from "@mui/material/TextField";
import LinearProgress from "@mui/material/LinearProgress";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDAlert from "components/MDAlert";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import { postOrquestador } from "services/orquestadorService";
import { userFacingHttpMessage } from "utils/userFacingHttpMessage";

function Procesar() {
  const [tipo, setTipo] = useState(1);
  const [periodo, setPeriodo] = useState(() => {
    const now = new Date();
    return now.getFullYear() * 100 + (now.getMonth() + 1);
  });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const isValid = useMemo(() => {
    const t = Number(tipo);
    const p = Number(periodo);
    return Number.isInteger(t) && t > 0 && Number.isInteger(p) && String(p).length === 6;
  }, [tipo, periodo]);

  const onSubmit = async () => {
    if (!isValid) return;
    setState("loading");
    setError("");
    setResult(null);
    try {
      const data = await postOrquestador({ tipo: Number(tipo), periodo: Number(periodo) });
      setResult(data);
      setState("success");
    } catch (e) {
      setError(
        userFacingHttpMessage(e, {
          fallback: "No se pudo ejecutar el orquestador.",
          unauthorized: "Debe iniciar sesion para ejecutar el proceso.",
        })
      );
      setState("error");
    }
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
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  Procesar
                </MDTypography>
                <MDTypography variant="body2" color="white" opacity={0.9}>
                  Ejecuta el endpoint del orquestador con tipo y periodo contable.
                </MDTypography>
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

                <Grid container spacing={2} alignItems="flex-end">
                  <Grid item xs={12} md={3}>
                    <MDTypography component="label" htmlFor="orq-tipo" variant="button" fontWeight="medium">
                      Tipo
                    </MDTypography>
                    <TextField
                      id="orq-tipo"
                      type="number"
                      fullWidth
                      margin="dense"
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <MDTypography component="label" htmlFor="orq-periodo" variant="button" fontWeight="medium">
                      Periodo (YYYYMM)
                    </MDTypography>
                    <TextField
                      id="orq-periodo"
                      type="number"
                      fullWidth
                      margin="dense"
                      value={periodo}
                      onChange={(e) => setPeriodo(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <MDButton variant="gradient" color="info" onClick={onSubmit} disabled={!isValid || state === "loading"}>
                      {state === "loading" ? "Procesando..." : "Procesar"}
                    </MDButton>
                  </Grid>
                </Grid>

                {state === "success" && result ? (
                  <MDBox mt={3}>
                    <MDTypography variant="h6" fontWeight="medium" mb={1}>
                      Resultado
                    </MDTypography>
                    <Grid container spacing={2} mb={2}>
                      <Grid item xs={12} md={3}>
                        <MDTypography variant="button" color="text" display="block">
                          Tipo
                        </MDTypography>
                        <MDTypography variant="h6">{result.tipo}</MDTypography>
                      </Grid>
                      <Grid item xs={12} md={9}>
                        <MDTypography variant="button" color="text" display="block">
                          Transaccion
                        </MDTypography>
                        <MDTypography variant="h6">{result.nombreTransaccion || "-"}</MDTypography>
                      </Grid>
                    </Grid>
                    <MDBox
                      component="pre"
                      p={2}
                      borderRadius="lg"
                      sx={{
                        overflowX: "auto",
                        bgcolor: "grey.100",
                        border: (theme) => `1px solid ${theme.palette.divider}`,
                        fontSize: 12,
                        margin: 0,
                      }}
                    >
                      {JSON.stringify(result.resultado, null, 2)}
                    </MDBox>
                  </MDBox>
                ) : null}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Procesar;
