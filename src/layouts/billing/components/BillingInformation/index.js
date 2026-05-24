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

// Billing page components
import FileRecord from "layouts/billing/components/Bill";

function FileRecordsInformation() {
  return (
    <Card id="file-records-info">
      <MDBox pt={3} px={2}>
        <MDTypography variant="h6" fontWeight="medium">
          Información de Registros de Archivos
        </MDTypography>
      </MDBox>
      <MDBox pt={1} pb={2} px={2}>
        <MDBox component="ul" display="flex" flexDirection="column" p={0} m={0}>
          <FileRecord
            name="Router Config"
            company="Equipo ID: 001"
            email="Fecha de carga: 2025-05-01"
            vat="Archivo: router-config.xml (1.2 MB)"
          />
          <FileRecord
            name="Switch Logs"
            company="Equipo ID: 023"
            email="Fecha de carga: 2025-04-27"
            vat="Archivo: switch-logs.zip (450 KB)"
          />
          <FileRecord
            name="Antena Report"
            company="Equipo ID: 017"
            email="Fecha de carga: 2025-03-15"
            vat="Archivo: antena-report.pdf (850 KB)"
            noGutter
          />
        </MDBox>
      </MDBox>
    </Card>
  );
}

export default FileRecordsInformation;
