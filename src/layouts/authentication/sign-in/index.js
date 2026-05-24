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

import { useState } from "react";
import { Link } from "react-router-dom";

import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";
import Grid from "@mui/material/Grid";
import MuiLink from "@mui/material/Link";
import LinearProgress from "@mui/material/LinearProgress";

import FacebookIcon from "@mui/icons-material/Facebook";
import GitHubIcon from "@mui/icons-material/GitHub";
import GoogleIcon from "@mui/icons-material/Google";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
import MDAlert from "components/MDAlert";
import BasicLayout from "layouts/authentication/components/BasicLayout";

import media from "config/media";

/** Modo prueba: sin llamada al API. `VITE_ENABLE_LOGIN` reservado para cuando exista login real. */
const ENABLE_REAL_LOGIN = import.meta.env.VITE_ENABLE_LOGIN === "true";

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function Basic() {
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formState, setFormState] = useState("idle");

  const handleSetRememberMe = () => setRememberMe(!rememberMe);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (ENABLE_REAL_LOGIN) return;

    setFormState("submitting");
    await sleep(800);
    if (password === "fail") {
      setFormState("demoError");
      return;
    }
    setFormState("demoSuccess");
  };

  return (
    <BasicLayout image={media.auth.signInBg}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          coloredShadow="info"
          mx={2}
          mt={-3}
          p={2}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            Sign in
          </MDTypography>
          <MDTypography variant="caption" color="white" display="block" mt={1} opacity={0.9}>
            Modo prueba — sin backend (no se envían credenciales). Contraseña &quot;fail&quot; simula error.
          </MDTypography>
          <Grid container spacing={3} justifyContent="center" sx={{ mt: 1, mb: 2 }}>
            <Grid item xs={2}>
              <MDTypography component={MuiLink} href="#" variant="body1" color="white">
                <FacebookIcon color="inherit" />
              </MDTypography>
            </Grid>
            <Grid item xs={2}>
              <MDTypography component={MuiLink} href="#" variant="body1" color="white">
                <GitHubIcon color="inherit" />
              </MDTypography>
            </Grid>
            <Grid item xs={2}>
              <MDTypography component={MuiLink} href="#" variant="body1" color="white">
                <GoogleIcon color="inherit" />
              </MDTypography>
            </Grid>
          </Grid>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          {formState === "submitting" ? <LinearProgress sx={{ mb: 2 }} /> : null}
          {formState === "demoSuccess" ? (
            <MDBox mb={2}>
              <MDAlert color="success" dismissible>
                <MDTypography variant="body2" color="white">
                  Demo: no se envió credencial al servidor. Listo para conectar `POST /api/login/login` cuando
                  actives el login.
                </MDTypography>
              </MDAlert>
            </MDBox>
          ) : null}
          {formState === "demoError" ? (
            <MDBox mb={2}>
              <MDAlert color="error" dismissible>
                <MDTypography variant="body2" color="white">
                  Demo: error simulado (contraseña &quot;fail&quot;).
                </MDTypography>
              </MDAlert>
            </MDBox>
          ) : null}
          <MDBox component="form" role="form" onSubmit={handleSubmit}>
            <MDBox mb={2}>
              <MDInput
                type="email"
                label="Email"
                fullWidth
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                disabled={formState === "submitting"}
              />
            </MDBox>
            <MDBox mb={2}>
              <MDInput
                type="password"
                label="Password"
                fullWidth
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                disabled={formState === "submitting"}
              />
            </MDBox>
            <MDBox display="flex" alignItems="center" ml={-1}>
              <Switch checked={rememberMe} onChange={handleSetRememberMe} disabled={formState === "submitting"} />
              <MDTypography
                variant="button"
                fontWeight="regular"
                color="text"
                onClick={handleSetRememberMe}
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >
                &nbsp;&nbsp;Remember me
              </MDTypography>
            </MDBox>
            <MDBox mt={4} mb={1}>
              <MDButton
                type="submit"
                variant="gradient"
                color="info"
                fullWidth
                disabled={formState === "submitting" || ENABLE_REAL_LOGIN}
              >
                {formState === "submitting" ? "Entrando…" : "sign in"}
              </MDButton>
            </MDBox>
            <MDBox mt={3} mb={1} textAlign="center">
              <MDTypography variant="button" color="text">
                Don&apos;t have an account?{" "}
                <MDTypography
                  component={Link}
                  to="/authentication/sign-up"
                  variant="button"
                  color="info"
                  fontWeight="medium"
                  textGradient
                >
                  Sign up
                </MDTypography>
              </MDTypography>
            </MDBox>
          </MDBox>
        </MDBox>
      </Card>
    </BasicLayout>
  );
}

export default Basic;
