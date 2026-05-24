import React from "react";
import { Bar } from "react-chartjs-2";
import { Card, CardHeader, CardContent } from "@mui/material";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const EquipmentBarChart = () => {
  const labels = ["telefonos", "Televisores", "Routers", "Modems", "Decodificadores"];

  const data = {
    labels,
    datasets: [
      {
        label: "Equipos Totales",
        data: [50, 20, 15, 30, 10],
        backgroundColor: "#4caf50",
      },
      {
        label: "Equipos Obsoletos",
        data: [10, 5, 3, 7, 2],
        backgroundColor: "#f44336",
      },
      {
        label: "Equipos Vigentes",
        data: [40, 15, 12, 23, 8],
        backgroundColor: "#2196f3",
      },
    ],
  };

  const options = {
    maintainAspectRatio: false, // Importante para que ocupe todo el contenedor
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Cantidad de Equipos",
        },
      },
      x: {
        title: {
          display: true,
          text: "Tipo de Equipo",
        },
      },
    },
  };

  return (
    <Card
      sx={{
        height: "100%", // que el Card ocupe 100% alto del padre
        width: "100%", // que ocupe 100% ancho del padre
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardHeader title="Estado de Equipos por Categoría" />
      <CardContent
        sx={{
          flexGrow: 1, // que CardContent crezca y tome el espacio restante
          position: "relative",
          height: 0, // muy importante para que el flexGrow controle el alto
          minHeight: 0,
          width: "100%",
        }}
      >
        <Bar data={data} options={options} />
      </CardContent>
    </Card>
  );
};

export default EquipmentBarChart;
