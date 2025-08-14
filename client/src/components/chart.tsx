import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Doughnut, Bar } from "react-chartjs-2";

// Register Chart.js elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface ChartProps {
  type: "doughnut" | "bar";
  data: any;
  options?: any;
}

const Chart: React.FC<ChartProps> = ({ type, data, options }) => {
  const chartOptions = {
    ...options,
    responsive: true,
    maintainAspectRatio: false,
  };

  if (type === "doughnut") {
    return (
      <div style={{ position: 'relative', height: '320px' }}>
        <Doughnut data={data} options={chartOptions} />
      </div>
    );
  }
  if (type === "bar") {
    return (
      <div style={{ position: 'relative', height: '320px' }}>
        <Bar data={data} options={chartOptions} />
      </div>
    );
  }
  return null;
};

export default Chart;