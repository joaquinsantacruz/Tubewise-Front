import React from "react";
import SparklineChart from "../atoms/Charts/SparklineChart";
import green from "@/assets/chart/pol-green.svg";
import red from "@/assets/chart/chart-red.svg";
import dayjs from "dayjs";

interface MetricCardProps {
  title: string;
  date: string;
  value: string | number;
  percentage: string;
  data: number[];
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  date,
  value,
  percentage,
  data,
}) => {
  const formattedDate = date ? dayjs(date).format("MMM D") : "No Date";

  const first = data[0] ?? 0;
  const last = data[data.length - 1] ?? 0;
  const hasIncreased = last >= first;

  const colorClass = hasIncreased
    ? "bg-green-100/80 text-green-700"
    : "bg-red-100/80 text-red-700";

  const Icon = hasIncreased ? green : red;

  return (
    <div className="bg-white rounded-3xl p-5 inter w-full">
      <div className="flex justify-between items-start">
        <h3 className="text-[14px] font-semibold text-gray-800">{title}</h3>

        <div
          className={`${colorClass} text-xs font-medium px-2 py-1 rounded-md flex items-center`}
        >
          <div className="mr-1 w-3 h-3">
            <img src={Icon} alt="pol" />
          </div>
          {percentage}%
        </div>
      </div>

      <div className="flex justify-between gap-x-5 items-end">
        <div>
          <p className="mt-4 text-xs text-gray-400">
            {formattedDate} (last 28 days)
          </p>
          <p className="text-3xl max-[1390px]:text-xl inter-semibold text-black">
            {value}
          </p>
        </div>

        <div className="h-[100px] mt-3">
          <SparklineChart data={data} />
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
