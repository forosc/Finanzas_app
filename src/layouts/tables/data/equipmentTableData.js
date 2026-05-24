import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

export default function data() {
  return {
    columns: [
      { Header: "equipo", accessor: "equipo", width: "30%", align: "left" },
      { Header: "paquete", accessor: "paquete", align: "left" },
      { Header: "estado", accessor: "estado", align: "center" },
      { Header: "registrado", accessor: "registrado", align: "center" },
      { Header: "acción", accessor: "accion", align: "center" },
    ],
    rows: [
      {
        equipo: (
          <MDTypography variant="button" fontWeight="medium">
            Router Huawei HG8546M
          </MDTypography>
        ),
        paquete: (
          <MDTypography variant="caption" color="text">
            Internet 100Mbps
          </MDTypography>
        ),
        estado: (
          <MDBox ml={-1}>
            <MDBadge badgeContent="vigente" color="success" variant="gradient" size="sm" />
          </MDBox>
        ),
        registrado: (
          <MDTypography variant="caption" color="text">
            2023-01-10
          </MDTypography>
        ),
        accion: (
          <MDTypography component="a" href="#" variant="caption" color="text" fontWeight="medium">
            Ver
          </MDTypography>
        ),
      },
      {
        equipo: (
          <MDTypography variant="button" fontWeight="medium">
            Antena Ubiquiti NanoBeam M5
          </MDTypography>
        ),
        paquete: (
          <MDTypography variant="caption" color="text">
            Internet Rural 20Mbps
          </MDTypography>
        ),
        estado: (
          <MDBox ml={-1}>
            <MDBadge badgeContent="obsoleto" color="error" variant="gradient" size="sm" />
          </MDBox>
        ),
        registrado: (
          <MDTypography variant="caption" color="text">
            2021-07-25
          </MDTypography>
        ),
        accion: (
          <MDTypography component="a" href="#" variant="caption" color="text" fontWeight="medium">
            Ver
          </MDTypography>
        ),
      },
    ],
  };
}
