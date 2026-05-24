import React from "react";
import { Pie } from "react-chartjs-2";
import { Card, CardHeader, CardContent } from "@mui/material";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const EquipmentPieChart = () => {
  // Datos de ejemplo, puedes recibirlos por props o desde API
  const data = {
    labels: ["telefonos", "Televisores", "Routers", "Modems", "Decodificadores"],
    datasets: [
      {
        label: "Cantidad de Equipos",
        data: [40, 15, 10, 20, 5],
        backgroundColor: [
          "#4caf50", // verde
          "#2196f3", // azul
          "#ff9800", // naranja
          "#9c27b0", // morado
          "#f44336", // rojo
        ],
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "right",
      },
      tooltip: {
        enabled: true,
      },
    },
  };

  return (
    <Card>
      <CardHeader title="Distribución de Equipos" />
      <CardContent>
        <Pie data={data} options={options} />
      </CardContent>
    </Card>
  );
};

export default EquipmentPieChart;
