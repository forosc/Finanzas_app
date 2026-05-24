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

// @mui material components
import Card from "@mui/material/Card";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Billing page components (en este caso, el componente Invoice lo reutilizaremos para mostrar cada registro)
import Invoice from "layouts/billing/components/Invoice";

function FileRecords() {
  return (
    <Card sx={{ height: "100%" }}>
      <MDBox pt={2} px={2} display="flex" justifyContent="space-between" alignItems="center">
        <MDTypography variant="h6" fontWeight="medium">
          Registros de Archivos
        </MDTypography>
        <MDButton variant="outlined" color="info" size="small">
          Ver todos
        </MDButton>
      </MDBox>
      <MDBox p={2}>
        <MDBox component="ul" display="flex" flexDirection="column" p={0} m={0}>
          <Invoice date="2025-05-01" id="Equipo-001" price="Archivo: router-config.xml (1.2 MB)" />
          <Invoice date="2025-04-27" id="Equipo-023" price="Archivo: switch-logs.zip (450 KB)" />
          <Invoice date="2025-03-15" id="Equipo-017" price="Archivo: antena-report.pdf (850 KB)" />
          <Invoice date="2025-02-20" id="Equipo-009" price="Archivo: modem-update.bin (2.3 MB)" />
          <Invoice
            date="2025-01-10"
            id="Equipo-045"
            price="Archivo: backup-config.tar.gz (3.8 MB)"
            noGutter
          />
        </MDBox>
      </MDBox>
    </Card>
  );
}

export default FileRecords;
