import { useState } from 'react';

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
}

interface Point {
  x: number;
  y: number;
}

export default function CircularChart() {
  const [data] = useState<ChartDataItem[]>([
    { name: 'Not Started', value: 5, color: '#4B4B4B' },
    { name: 'In Progress', value: 3, color: '#D1D5DB' },
    { name: 'Completed', value: 12, color: '#FF3B30' },
    { name: 'Overdue', value: 7, color: '#AEAEB2' },
  ]);

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 40;
  const strokeWidth = 12;
  const center = 50;
  const size = 120;
  const cx = center;
  const cy = center;

  let angle = -90;
  const arcs = data.map((item) => {
    const angleSize = (item.value / total) * 360;
    const arc = {
      ...item,
      startAngle: angle,
      endAngle: angle + angleSize,
      midAngle: angle + angleSize / 2,
    };
    angle += angleSize;
    return arc;
  });

  const polarToCartesian = (cx: number, cy: number, r: number, angle: number): Point => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number): string => {
    const start = polarToCartesian(x, y, r, startAngle);
    const end = polarToCartesian(x, y, r, endAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return [
      'M', start.x, start.y,
      'A', r, r, 0, largeArc, 1, end.x, end.y,
    ].join(' ');
  };

  return (
    <div className="flex flex-col 2xl:flex-row items-center pt-0 max-xl:pb-6 justify-center gap-1 w-full">
      {/* Chart */}
      <div>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full max-w-[200px] max-lg:max-w-[150px] h-auto"
        >
          {arcs.map((arc, i) => (
            <path
              key={i}
              d={describeArc(cx, cy, radius, arc.startAngle, arc.endAngle)}
              fill="none"
              stroke={arc.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          ))}

          <text
            x={cx}
            y={cy - 4}
            fontSize="13"
            textAnchor="middle"
            dominantBaseline="middle"
            fontWeight="bold"
            fill="#121212"
          >
            {total}
          </text>
          <text
            x={cx}
            y={cy + 13}
            fontSize="8"
            textAnchor="middle"
            fill="#6B7280"
          >
            Videos
          </text>

          {arcs.map((arc, i) => {
            const pos = polarToCartesian(cx, cy, radius + 13, arc.midAngle);
            return (
              <text
                key={`label-${i}`}
                x={pos.x}
                y={pos.y}
                fontSize="8"
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#000"
              >
                {arc.value}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Leyenda */}
      <div className="flex max-2xl:flex-row flex-wrap max-lg:pb-0 max-xl:items-center justify-center flex-col gap-2 text-sm">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span
              className="inline-block w-4 h-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-gray-800 xl:text-xs text-[9px]">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
