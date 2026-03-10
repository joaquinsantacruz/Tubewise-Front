import React from "react";

interface SparklineChartProps {
  data: number[];
  stroke?: string;
}

const SparklineChart: React.FC<SparklineChartProps> = ({
  data = [],
  stroke = "#ef4444",
}) => {
  const width = 100;
  const height = 50;

  if (data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const isFlat = max === min;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = isFlat
      ? height / 1.1 // si todos los valores son iguales → línea al medio
      : height - ((d - min) / (max - min)) * height;
    return { x, y };
  });

  const curvePath = points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const prev = arr[i - 1];
    const midX = (prev.x + point.x) / 2;
    return acc + ` C ${midX},${prev.y} ${midX},${point.y} ${point.x},${point.y}`;
  }, "");

  const areaPath = `
    ${curvePath}
    L ${width},${height}
    L 0,${height}
    Z
  `;

  const circleIndex = data.length - 3;
  const circle = points[circleIndex];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
      <defs>
        <linearGradient id="gradient-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.7" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Área rellena */}
      {!isFlat && <path d={areaPath} fill="url(#gradient-fill)" />}

      {/* Curva */}
      <path
        d={curvePath}
        fill="none"
        stroke={stroke}
        strokeWidth="1"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Punto final */}
      <circle
        cx={circle.x}
        cy={circle.y}
        r="2"
        fill="#fff"
        stroke="#fca5a5"
        strokeWidth="1"
      />
    </svg>
  );
};

export default SparklineChart;
