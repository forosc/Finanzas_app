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
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Billing page components
import Transaction from "layouts/billing/components/Transaction";

function FileUploadRecords() {
  return (
    <Card sx={{ height: "100%" }}>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" pt={3} px={2}>
        <MDTypography variant="h6" fontWeight="medium" textTransform="capitalize">
          Registros de Carga de Archivos
        </MDTypography>
        <MDBox display="flex" alignItems="flex-start">
          <MDBox color="text" mr={0.5} lineHeight={0}>
            <Icon color="inherit" fontSize="small">
              date_range
            </Icon>
          </MDBox>
          <MDTypography variant="button" color="text" fontWeight="regular">
            01 - 07 Junio 2025
          </MDTypography>
        </MDBox>
      </MDBox>

      <MDBox pt={3} pb={2} px={2}>
        <MDBox mb={2}>
          <MDTypography variant="caption" color="text" fontWeight="bold" textTransform="uppercase">
            Más recientes
          </MDTypography>
        </MDBox>
        <MDBox
          component="ul"
          display="flex"
          flexDirection="column"
          p={0}
          m={0}
          sx={{ listStyle: "none" }}
        >
          <Transaction
            color="success"
            icon="upload_file"
            name="Router Config Backup"
            description="07 Junio 2025, 10:15 AM"
            value="Tamaño: 1.5 MB"
          />
          <Transaction
            color="success"
            icon="upload_file"
            name="Switch Logs Archive"
            description="06 Junio 2025, 02:30 PM"
            value="Tamaño: 900 KB"
          />
        </MDBox>

        <MDBox mt={1} mb={2}>
          <MDTypography variant="caption" color="text" fontWeight="bold" textTransform="uppercase">
            Anteriores
          </MDTypography>
        </MDBox>

        <MDBox
          component="ul"
          display="flex"
          flexDirection="column"
          p={0}
          m={0}
          sx={{ listStyle: "none" }}
        >
          <Transaction
            color="success"
            icon="upload_file"
            name="Antena Report"
            description="05 Junio 2025, 09:00 AM"
            value="Tamaño: 850 KB"
          />
          <Transaction
            color="dark"
            icon="priority_high"
            name="Cable Test Results"
            description="04 Junio 2025, 05:45 PM"
            value="Pendiente de revisión"
          />
          <Transaction
            color="success"
            icon="upload_file"
            name="Firewall Rules Export"
            description="03 Junio 2025, 11:20 AM"
            value="Tamaño: 2.1 MB"
          />
        </MDBox>
      </MDBox>
    </Card>
  );
}

export default FileUploadRecords;
