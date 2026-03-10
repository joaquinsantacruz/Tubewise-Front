import React from "react";
import SparklineChart from "../atoms/Charts/SparklineChart";
import UpChart from "@/assets/chart/pol-green.svg";

interface MetricCardProps {
  title: string;
  date: string;
  value: string | number;
  percentage: string;
  data: number[];
}

const MetricCard: React.FC<MetricCardProps> = ({ title, date, value, percentage, data }) => {
  return (
    <div className="bg-white rounded-3xl p-5 inter w-full">
      <div className="flex justify-between items-start">
        <h3 className="text-[14px] font-semibold text-gray-800">{title}</h3>
        <div className="bg-green-100/80 text-green-700 text-xs font-medium px-2 py-1 rounded-md flex items-center">
          <div className="mr-2">
            <img src={UpChart} alt="up" />
          </div>
          {percentage}%
        </div>
      </div>

      <div className="flex justify-between gap-x-5 items-end">
        <div>
          <p className="mt-4 text-xs text-gray-400">{date}</p>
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
