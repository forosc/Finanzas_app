import Card from "@mui/material/Card";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

function TelecomBarChart() {
  const data = {
    labels: ["Teléfonos", "Televisores", "Routers", "Modems", "Decodificadores"],
    datasets: [
      {
        label: "Stock actual",
        backgroundColor: "#1A73E8",
        data: [120, 45, 80, 30, 25],
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          color: "#344767",
          font: { size: 12 },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#7b809a", font: { size: 12 } },
        grid: { display: false },
      },
      y: {
        ticks: { color: "#7b809a", font: { size: 12 } },
        grid: { drawBorder: false },
      },
    },
  };

  return (
    <Card>
      <MDBox pt={2} px={2}>
        <MDTypography variant="h6" fontWeight="medium">
          Inventario de Equipos
        </MDTypography>
        <MDBox mb={1}>
          <MDTypography variant="button" color="text" fontWeight="regular">
            Datos actuales por tipo de dispositivo
          </MDTypography>
        </MDBox>
      </MDBox>
      <MDBox height="300px" px={2}>
        <Bar data={data} options={options} />
      </MDBox>
    </Card>
  );
}

export default TelecomBarChart;
